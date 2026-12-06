# Arquitectura · El Faro Digital

> Estado: **DECIDIDA** (6-dic-2026). Decisión del grupo: **no centrar el proyecto en AWS**. Producción de la landing en **Vercel**, con build y deploy controlados 100 % desde GitHub Actions.
> Si la arquitectura entregada en la Evaluación 1 es distinta a la sección 1, se ajusta esa sección y se mantiene la sección 4 (diferencias justificadas).

## 0. Datos de la empresa que mandan el diseño

| Dato | Valor | Consecuencia de diseño |
|---|---|---|
| Rubro | Diario en línea | La mayoría del tráfico es **lectura** de contenido, muy cacheable |
| Tráfico | ~1M visitas/mes | Volumen medio; el problema no es el promedio sino los picos |
| Patrón | **Picos impredecibles por noticias** | CDN que absorba el pico + escalado automático del origen |
| Presupuesto | **1.000 / mes** (se asume USD) | Servicios administrados, sin servidores que mantener |

**Principio rector:** todo lo que se pueda servir desde el borde (CDN) se sirve desde el borde. El origen solo atiende lo que no se puede cachear.

---

## 1. Arquitectura objetivo (visión completa, nivel Evaluación 1)

Descrita por componentes, independiente del proveedor:

```mermaid
flowchart LR
    U[Lectores<br/>~1M visitas/mes] -->|HTTPS| CDN[CDN / Edge<br/>caché global + HTTPS]
    CDN -->|landing, JS/CSS,<br/>imágenes| EST[(Almacenamiento<br/>de estáticos y media)]
    CDN -->|páginas dinámicas<br/>y API, con caché| APP[Contenedores CMS / API<br/>autoescalables]
    APP --> CACHE[(Caché en memoria<br/>portada y más leídas)]
    APP --> DB[(Base de datos<br/>administrada)]
    MON[Monitoreo, alertas<br/>y control de costo] -.-> APP
    MON -.-> CDN
    GH[GitHub Actions<br/>CI/CD] -->|imagen Docker| REG[(Registro de imágenes)]
    REG --> APP
    GH -->|build estático| EST
```

| Capa | Rol frente a los picos |
|---|---|
| CDN / Edge | Cachea portada y notas: en un pico, casi todo se responde desde el borde sin tocar el origen |
| Estáticos | Landing, assets e imágenes; escalan solos |
| Contenedores CMS/API | El CMS del diario corre en **contenedores Docker** (el mismo tipo de imagen que se construye en CI), con autoscaling |
| Caché en memoria | Baja la carga de la BD en los picos |
| Base de datos administrada | Notas, autores, secciones, con alta disponibilidad |
| Monitoreo y costo | Alertas de errores/latencia y de presupuesto |
| CI/CD | Todo cambio pasa por PR, checks y deploy automático |

---

## 2. Lo que se implementa en la Evaluación 2 (la "rebanada" de la landing)

Se implementa la **capa CDN / Edge + estáticos**, que es donde vive la landing. Proveedor: **Vercel** (CDN global, HTTPS automático, capa gratuita Hobby).

```mermaid
flowchart LR
    DEV[Integrante<br/>feature/*] -->|PR| GH[GitHub<br/>main protegida]
    GH -->|pull_request| CI[CI: npm ci → eslint → vitest ≥3<br/>→ npm audit high → docker build → trivy]
    CI -->|checks verdes + 1 aprobación| MERGE[Merge a main]
    MERGE -->|push main| CD[CD: vercel pull → vercel build<br/>con versión SHA → vercel deploy --prebuilt --prod<br/>→ curl -f + verifica SHA]
    CD --> VERCEL[Vercel CDN<br/>HTTPS *.vercel.app]
    VERCEL --> USER[Usuario / profesor]
```

| Elemento | Decisión |
|---|---|
| Hosting | **Vercel** (plan Hobby, gratis). URL `https://<proyecto>.vercel.app` con HTTPS automático |
| Quién despliega | **Solo GitHub Actions** (`vercel pull` → `vercel build` → `vercel deploy --prebuilt --prod`). El build corre en el runner de GitHub y a Vercel se sube solo el resultado |
| Integración Git de Vercel | **No se conecta** el repo a Vercel (el proyecto se crea con `vercel link` por CLI). Así no hay deploys duplicados ni automáticos por fuera del pipeline, y el CD que se muestra en la demo es el de GitHub Actions |
| Secretos | `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` **solo en GitHub Secrets**. La carpeta `.vercel/` va en `.gitignore` |
| Versión visible | `VITE_APP_VERSION` = SHA corto del commit (`GITHUB_SHA`), inyectado en el build |
| Verificación | `curl -f` a la URL de producción **y** comprobar que el HTML contiene el SHA recién desplegado |
| Docker | Se construye (y se escanea con Trivy) en cada PR. Es el entorno reproducible local (`docker compose up`) y el artefacto que en la arquitectura completa correría en la capa de contenedores |
| Costo | **$0** (Vercel Hobby + GitHub Actions gratis). Sin recursos que borrar después |

---

## 3. Por qué Vercel (y no AWS ni Render)

| | **Vercel (elegida)** | AWS S3 + CloudFront | Render (Docker) |
|---|---|---|---|
| Tiempo de setup | ~15 min | ~1 h (bucket, CDN, IAM, OIDC, budget) | ~20 min |
| Velocidad del deploy (demo de 10 min) | Muy rápida: sube estáticos ya construidos | Rápida | Lenta: construye la imagen en cada deploy y el plan gratis duerme el servicio |
| Cumple la idea CDN + estáticos de la arquitectura | Sí | Sí | Parcial (un contenedor, sin CDN delante) |
| Riesgo de costo | Ninguno | Requiere alerta de presupuesto y borrar recursos | Ninguno |
| Foco del grupo | CI/CD y Docker (40 + 15 pts) | Mucho tiempo en IAM | Esperas largas en la demo |

**Justificación para C6 (en una frase):** la arquitectura pone una CDN delante de los estáticos para absorber los picos; Vercel *es* esa capa CDN/Edge, administrada, gratis y lista en minutos, lo que permite concentrar los 3 días disponibles en lo que evalúa la pauta (CI/CD, Docker y la demo).

---

## 4. Diferencias con la arquitectura objetivo (respuesta para C6)

| En la arquitectura completa | En la Eval 2 | Por qué |
|---|---|---|
| CDN + almacenamiento de estáticos | **Vercel** cumple ambos roles | Alcance y tiempo: es exactamente la capa donde vive una landing |
| Dominio propio | URL `*.vercel.app` | Costo; no aporta a la pauta |
| Contenedores CMS/API autoescalables | No se despliegan; el contenedor se construye, escanea y valida en CI y corre local | La landing es estática: servirla desde un contenedor sería más lento y caro para el mismo resultado. El Dockerfile demuestra que el artefacto está listo para esa capa |
| Caché en memoria y BD | No aplica | La landing no tiene datos dinámicos |
| Monitoreo y alertas | Verificación post-deploy con `curl -f` | Alcance de la evaluación |

## 5. Qué mejoraríamos (cierre de la demo)

1. Dominio propio con HTTPS.
2. Publicar la imagen Docker en un registro (ej. GitHub Container Registry) y desplegarla en una plataforma de contenedores para el CMS real.
3. Deploys de preview por cada PR.
4. Monitoreo de disponibilidad y alertas.
5. Firewall de aplicaciones / rate limiting en el borde ante bots y picos maliciosos.
6. Pruebas end-to-end (ej. Playwright) contra el preview antes del merge.

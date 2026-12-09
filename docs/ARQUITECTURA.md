# Arquitectura · El Faro Digital

> Fuente de la arquitectura de la Evaluación 1: presentación del 12-nov-2026. Decisión de la Evaluación 2: desplegar la landing en Vercel (costo, tiempo y alcance).

## 0. Datos de la empresa que mandan el diseño

| Dato | Valor | Consecuencia de diseño |
|---|---|---|
| Rubro | Diario en línea | La mayoría del tráfico es **lectura** de contenido, muy cacheable |
| Tráfico | 1.000.000 visitas/mes | Volumen medio; el problema no es el promedio sino los picos |
| Patrón | **Picos impredecibles por noticias** | CDN que absorba el pico + escalado automático del origen |
| Presupuesto | **USD 1.000/mes** | Servicios administrados, sin servidores que mantener |

Requisitos y supuestos fijados en la Evaluación 1:

| Requisito / supuesto | Valor |
|---|---|
| Disponibilidad (SLA) | 99,9 % |
| RTO (tiempo máximo de recuperación) | 30 min |
| RPO (pérdida máxima de datos) | 1 h |
| Pico de diseño | ×5 durante 7 días |
| Visitas | 1.000.000 al mes |
| Solicitudes por visita | 50 |
| Transferencia por visita | 2 MB |
| Tasa de aciertos de caché | 80 % (rango 70–90 %) |
| Capa gratuita | No se considera |

**Principio rector:** todo lo que se pueda servir desde el borde (CDN) se sirve desde el borde. El origen solo atiende lo que no se puede cachear.

---

## 1. Arquitectura propuesta en la Evaluación 1 (AWS)

Título de la propuesta: **"El Faro Digital en AWS: serverless + CDN, CMS en contenedor"**. Región **sa-east-1 (São Paulo)** con **2 zonas de disponibilidad (AZ)**; el bucket S3 se replica en otra región (CRR).

```mermaid
flowchart LR
    subgraph LECTURA["Flujo de lectura"]
        LEC["Lector"] --> R53["Route 53"]
        R53 --> CF["CloudFront<br/>plan Business, caché ~80 %"]
        WAF["WAF + Shield Standard"] -.- CF
        CF -->|"sitio + imágenes"| S3[("S3<br/>sitio, imágenes y HTML")]
        LEC -->|"búsqueda, comentarios,<br/>suscripción"| APIGW["API Gateway"]
        APIGW --> LAPI["Lambda API"]
        LAPI --> SES["SES<br/>newsletter"]
    end

    subgraph PUBLICACION["Flujo de publicación"]
        PER["Periodista"] -->|"login"| COG["Cognito"]
        COG --> ALB["ALB"]
        ALB --> ECS["CMS en ECS Fargate<br/>2 tareas × 1 vCPU / 2 GiB<br/>1 por AZ, subredes privadas<br/>Auto Scaling si CPU sobre 70 %"]
        DDBS["DynamoDB Streams"] --> LREN["Lambda render"]
    end

    LAPI --> DDB[("DynamoDB<br/>on-demand + PITR")]
    ECS --> DDB
    ECS --> S3
    DDB --> DDBS
    LREN -->|"genera el HTML"| S3
    LREN -->|"invalida la caché"| CF
    S3 -.->|"CRR"| S3R[("S3 réplica<br/>otra región")]

    subgraph TRANS["Transversales"]
        T1["KMS · Secrets Manager · IAM (mínimo privilegio, MFA)"]
        T2["CloudWatch · CloudTrail"]
        T3["AWS Budgets · Cost Anomaly Detection"]
    end
```

> En la presentación, búsqueda, comentarios y suscripción "van por API Gateway"; no se detalla si API Gateway queda detrás de CloudFront, por eso el diagrama conecta esas solicitudes directo desde el lector.

| Capa | Qué hace / rol frente a los picos |
|---|---|
| Route 53 | DNS: dirige al lector hacia CloudFront |
| CloudFront (plan Business) + WAF + Shield Standard | Responde desde el borde ~80 % del tráfico (supuesto de caché 70–90 %), así el pico ×5 casi no llega al origen. WAF y Shield Standard protegen esa entrada |
| S3 (+ réplica CRR en otra región) | Guarda el sitio, las imágenes y el HTML generado. La réplica respalda el origen; el failover es **manual (runbook)**, cubierto por el RTO de 30 min |
| API Gateway + Lambda API | Búsqueda, comentarios y suscripción, en serverless. Costo de Lambda en la presentación: USD 3,73 (mes normal) y USD 7,28 (mes con peak) |
| DynamoDB (on-demand, con PITR) | Datos de la API y del CMS. Modo on-demand; PITR (recuperación a un punto en el tiempo) |
| SES | Envío del newsletter |
| Cognito + ALB + CMS en ECS Fargate | Flujo de publicación: el periodista inicia sesión con Cognito y entra al CMS por el ALB. 2 tareas (1 vCPU y 2 GiB cada una), 1 por zona, en subredes privadas, con Auto Scaling si la CPU supera 70 %. El lector no pasa por el CMS |
| DynamoDB Streams + Lambda render | Cuando el CMS guarda en DynamoDB, el stream dispara Lambda render, que genera el HTML en S3 e invalida la caché de CloudFront |
| Red | VPC endpoints sin NAT Gateway (S3, DynamoDB, ECR, CloudWatch Logs, Secrets Manager) |
| Transversales | KMS, Secrets Manager, IAM (mínimo privilegio, MFA), CloudWatch, CloudTrail, AWS Budgets y Cost Anomaly Detection |

**Cifras de costo que aparecen en la presentación:** CloudFront Business USD 200; Fargate (2 tareas) USD 123,81; Lambda USD 3,73 (mes normal) y USD 7,28 (mes con peak). Las demás partidas y los totales no se reproducen en este documento.

---

## 2. Lo que se implementa en la Evaluación 2 (la "rebanada" de la landing)

Se implementa la **capa CDN / Edge + estáticos**, que es donde vive la landing. Proveedor: **Vercel** (CDN global, HTTPS automático, capa gratuita Hobby). Vercel reemplaza la capa CloudFront + S3 de la Evaluación 1.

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
| Docker | Se construye (y se escanea con Trivy) en cada PR. Es el entorno reproducible local (`docker compose up`) y el mismo tipo de artefacto que en la Evaluación 1 corre en la capa de contenedores (CMS en ECS Fargate) |
| Costo | **$0** (Vercel Hobby + GitHub Actions gratis). Sin recursos que borrar después |

---

## 3. Por qué Vercel (y no lo propuesto en la Evaluación 1 ni Render)

| | **Vercel (elegida)** | Lo propuesto en la Evaluación 1 (S3 + CloudFront) | Render (Docker) |
|---|---|---|---|
| Tiempo de setup | ~15 min | ~1 h (bucket, CDN, IAM, OIDC, budget) | ~20 min |
| Velocidad del deploy (demo de 10 min) | Muy rápida: sube estáticos ya construidos | Rápida | Lenta: construye la imagen en cada deploy y el plan gratis duerme el servicio |
| Cumple la idea CDN + estáticos de la arquitectura | Sí | Sí | Parcial (un contenedor, sin CDN delante) |
| Riesgo de costo | Ninguno | Requiere alerta de presupuesto y borrar recursos | Ninguno |
| Foco del grupo | CI/CD y Docker (40 + 15 pts) | Mucho tiempo en IAM | Esperas largas en la demo |

**Justificación para C6 (en una frase):** la arquitectura de la Evaluación 1 pone CloudFront delante de S3 para absorber los picos; Vercel cumple ese mismo rol de CDN/Edge + estáticos como servicio administrado, gratis y listo en minutos, lo que permite concentrar los 3 días disponibles en lo que evalúa la pauta (CI/CD, Docker y la demo).

---

## 4. Diferencias con la arquitectura de la Evaluación 1 (respuesta para C6)

| En la Evaluación 1 (AWS) | En la Evaluación 2 | Por qué |
|---|---|---|
| CloudFront (plan Business) + S3 (con réplica CRR) | **Vercel** cumple ambos roles: CDN + hosting de estáticos con HTTPS automático | **Costo:** plan Hobby gratis, frente a los USD 200 de CloudFront Business. **Tiempo:** listo en ~15 min. **Alcance:** es exactamente la capa donde vive una landing |
| Route 53 / dominio propio | URL `*.vercel.app` | **Costo:** un dominio propio no aporta a la pauta. **Alcance:** la URL de Vercel ya trae HTTPS |
| WAF + Shield Standard | No aplica a la landing | **Alcance:** la landing es estática, sin API ni formularios que proteger. Queda como mejora (sección 5) |
| Lambda render (disparada por DynamoDB Streams) | No aplica | **Alcance:** la landing no se genera desde un CMS; Vite la construye en el pipeline de GitHub Actions |
| API Gateway + Lambda API, DynamoDB, SES | No aplican | **Alcance:** landing estática sin datos dinámicos (sin búsqueda, comentarios ni newsletter) |
| Cognito + ALB + CMS en ECS Fargate | No se despliegan. La imagen Docker se construye, se escanea con Trivy y se levanta en CI (`curl` al contenedor) | **Costo:** evita las tareas Fargate (USD 123,81 en la presentación). **Alcance:** no hay CMS en esta evaluación; servir una landing estática desde un contenedor sería más lento y caro. El Dockerfile multi-stage demuestra que el artefacto está listo para una capa de contenedores |
| CloudWatch, CloudTrail, AWS Budgets, Cost Anomaly Detection | Verificación posterior al deploy con `curl -f` (y que el HTML tenga el SHA desplegado); costo $0 | **Costo:** sin gasto no hace falta alerta de presupuesto. **Tiempo / alcance:** la pauta pide verificar el deploy, no monitoreo continuo |

## 5. Qué mejoraríamos (cierre de la demo)

1. Dominio propio con HTTPS.
2. Publicar la imagen Docker en un registro (ej. GitHub Container Registry) y desplegarla en una plataforma de contenedores para el CMS real.
3. Deploys de preview por cada PR.
4. Monitoreo de disponibilidad y alertas.
5. Firewall de aplicaciones / rate limiting en el borde ante bots y picos maliciosos.
6. Pruebas end-to-end (ej. Playwright) contra el preview antes del merge.

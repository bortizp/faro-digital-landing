# El Faro Digital · Landing en producción

[![CI](https://github.com/bortizp/faro-digital-landing/actions/workflows/ci.yml/badge.svg)](https://github.com/bortizp/faro-digital-landing/actions/workflows/ci.yml)
[![CD](https://github.com/bortizp/faro-digital-landing/actions/workflows/cd.yml/badge.svg)](https://github.com/bortizp/faro-digital-landing/actions/workflows/cd.yml)

Landing de **El Faro Digital**, llevada a producción con Docker y un pipeline CI/CD en GitHub Actions. Cada cambio pasa por pull request, checks automáticos y aprobación antes de desplegarse solo en Vercel. Proyecto de la Evaluación 2 de INFO8002 (UTEM).

## URL de producción

https://faro-digital-landing.vercel.app

## La empresa

**El Faro Digital** es un diario en línea con unas **1 M de visitas al mes**, con **picos impredecibles** de tráfico cuando ocurren noticias. Presupuesto mensual de referencia: **1.000** (se asume USD).

La landing presenta la propuesta de valor y cuatro servicios: cobertura en tiempo real, alertas de última hora, boletín por correo, y archivo y reportajes. El contacto es un enlace de correo, sin formulario (así no hay nada que pueda fallar en la demo).

## Cómo ejecutar

**Requisitos:** Docker con Compose, o Node.js 22 o superior (`engines` de `package.json`) y npm.

Con Docker (un solo comando):

```bash
docker compose up --build
# abrir http://localhost:8080
```

Con npm:

```bash
npm ci
npm run dev        # desarrollo
npm run build      # build de producción
npm run preview    # sirve el build localmente
```

## Scripts disponibles

| Script | Qué hace |
| --- | --- |
| `npm run dev` | Servidor de desarrollo (Vite) |
| `npm run build` | Build estático en `dist/` |
| `npm run preview` | Previsualiza el build |
| `npm run lint` | ESLint (`--max-warnings=0`: un warning también falla) |
| `npm test` | Pruebas con Vitest |
| `npm run test:watch` | Vitest en modo observación |
| `npm run audit` | `npm audit --audit-level=high` |

## Pipeline CI/CD

```mermaid
flowchart LR
  A["develop / feature/*"] --> B[Pull request a main]
  B --> C{CI}
  C --> C1[Lint ESLint]
  C --> C2[Tests Vitest]
  C --> C3[Auditoría npm audit]
  C --> C4[Docker build + Trivy]
  C1 & C2 & C3 & C4 --> D[Aprobación de otro integrante]
  D --> E[Merge a main]
  E --> F[CD: vercel pull, build, deploy --prod]
  F --> G["Verificación curl -fsS + SHA"]
  G --> H[Producción con HTTPS]
```

### CI (`.github/workflows/ci.yml`)

Se ejecuta en cada pull request a `main` y `develop` (y a mano con `workflow_dispatch`). Los 4 jobs corren en paralelo y son checks requeridos en `main`: uno en rojo bloquea el merge. Las actions están fijadas por SHA.

| Job | Qué hace | Qué lo hace fallar |
| --- | --- | --- |
| Lint (ESLint) | `npm run lint` | Cualquier error o warning de ESLint: reglas recomendadas más `no-unused-vars`, `no-var`, `prefer-const` y `eqeqeq` |
| Tests (Vitest) | `npm test` | Una prueba que no pasa |
| Auditoría (npm audit) | `npm audit --audit-level=high` | Dependencia con vulnerabilidad alta o crítica |
| Docker build + Trivy | Construye la imagen con la versión del commit, la arranca, hace `curl -f` al contenedor, comprueba que el HTML trae esa versión y escanea con Trivy (HIGH/CRITICAL) | Build roto, contenedor que no responde, HTML sin la versión o vulnerabilidad HIGH/CRITICAL que ya tenga parche (`ignore-unfixed`) |

### CD (`.github/workflows/cd.yml`)

Se ejecuta en cada push a `main` (es decir, al hacer merge):

1. `vercel pull`
2. `vercel build` con `VITE_APP_VERSION` = SHA corto del commit
3. `vercel deploy --prebuilt --prod`
4. Verificación con `curl -fsS` a la URL de producción, comprobando que el HTML contiene el SHA

La verificación reintenta hasta 18 veces (cada 5 s) mientras el despliegue se propaga. Falla si `PROD_URL` está vacía, si la URL no responde o si la página no muestra la versión nueva. El workflow también puede lanzarse a mano (`workflow_dispatch`) y deja un resumen con la URL y la versión.

El despliegue usa un entorno `production` de GitHub, la CLI de Vercel con versión fija y un solo despliegue a la vez (`concurrency`), para que dos merges seguidos no se pisen.

[`vercel.json`](vercel.json) desactiva el despliegue automático de Vercel desde Git (`deploymentEnabled: false`): **solo GitHub Actions publica**, mediante el workflow de CD. También define las cabeceras de seguridad (`nosniff`, `X-Frame-Options`, `Referrer-Policy`) y la caché: los archivos de `/assets/` son inmutables un año y el HTML siempre se revalida.

## Flujo de ramas y protección de `main`

- Se trabaja en `develop` y `feature/*`; nunca se hace push directo a `main`.
- `main` está protegida por un ruleset: PR obligatorio, 1 aprobación de otro integrante y los 4 checks de CI en verde.
- Guía completa del equipo: [docs/GUIA_EQUIPO_GIT.md](docs/GUIA_EQUIPO_GIT.md).

## Contenedor Docker

| Buena práctica | Cómo se cumple |
| --- | --- |
| Multi-stage | Dos etapas: `build` (`node:22-alpine`, compila con Vite) y `runtime` (`nginxinc/nginx-unprivileged:alpine`, solo nginx + estáticos). Node, `node_modules` y el código fuente no llegan a la imagen final |
| Usuario no root | `USER 101` (`nginx`), escuchando en el puerto 8080 (un usuario no root no puede abrir puertos menores a 1024) |
| `.dockerignore` | Deja fuera lo que no hace falta para compilar: `node_modules`, `.git`, `.env*`, pruebas, documentación, etc. |
| Imagen liviana | 76,6 MB: la base `nginx-unprivileged:alpine` pesa 62,2 MB, la capa de parches de seguridad (`apk upgrade`, agregada para que Trivy pase) suma unos 14 MB y los estáticos unos 10 KB. Sin Node, `node_modules` ni código fuente. Medido con Podman 6.2.1 (mismo método que el [informe del esqueleto](docs/informes/2026-12-06_esqueleto-base.md)); `docker image ls` con Docker 29 reporta 114 MB porque contabiliza el tamaño de otra forma |
| Un solo comando | `docker compose up --build` |

Además incluye un `HEALTHCHECK` (cada 30 s pide la página con `wget`; tras 3 fallos el contenedor queda `unhealthy`). El orden de las instrucciones aprovecha la caché de capas: primero se copian los manifiestos y se corre `npm ci`, y la versión (`ARG VITE_APP_VERSION`) se declara después para que cambiarla no invalide la caché de dependencias.

## Versión visible

El CD calcula los 7 primeros caracteres del SHA del commit y los pasa al build como `VITE_APP_VERSION`; Vite los inyecta y se ven en el pie de página (`Versión: <sha>`). En Docker la versión entra con `--build-arg VITE_APP_VERSION=...` (por defecto vale `dev`). Tras cada despliegue, el CD comprueba que el HTML de producción contiene ese SHA. Para probarlo en local:

```bash
VITE_APP_VERSION=abc1234 npm run build && grep abc1234 dist/index.html
```

## Secretos y variables

Solo se listan nombres, nunca valores. Viven en *Settings → Secrets and variables → Actions* del repositorio.

| Tipo | Nombre | Uso |
| --- | --- | --- |
| Secret | `VERCEL_TOKEN` | Autenticación del CLI de Vercel |
| Secret | `VERCEL_ORG_ID` | Organización de Vercel |
| Secret | `VERCEL_PROJECT_ID` | Proyecto de Vercel |
| Variable | `PROD_URL` | URL de producción para la verificación |

## Arquitectura y relación con la Evaluación 1

Resumen de [docs/ARQUITECTURA.md](docs/ARQUITECTURA.md). Fuente de la arquitectura de la Evaluación 1: presentación del 12-nov-2026, **"El Faro Digital en AWS: serverless + CDN, CMS en contenedor"**. El diseño parte de que El Faro Digital tiene tráfico de lectura, muy cacheable, con **picos impredecibles por noticias**, y un presupuesto de **USD 1.000/mes**. Requisitos de la Evaluación 1: SLA 99,9 %, RTO 30 min, RPO 1 h y un pico ×5 durante 7 días; supuestos: 1.000.000 visitas/mes, 50 solicitudes y 2 MB por visita, caché del 80 % (70–90 %) y sin capa gratuita. Principio rector: todo lo que se pueda servir desde el borde (CDN) se sirve desde el borde, y el origen solo atiende lo que no se puede cachear.

Arquitectura propuesta en la Evaluación 1 (AWS, región sa-east-1 con 2 zonas de disponibilidad, réplica de S3 en otra región):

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

En la Evaluación 2 se implementa la **capa CDN / Edge + estáticos**, que es donde vive la landing, con Vercel y despliegue solo desde GitHub Actions. Vercel reemplaza la capa CloudFront + S3 de la Evaluación 1.

| En la Evaluación 1 (AWS) | En la Evaluación 2 | Por qué |
| --- | --- | --- |
| CloudFront (plan Business) + S3 (con réplica CRR) | **Vercel** cumple ambos roles: CDN + hosting de estáticos con HTTPS automático | **Costo:** plan Hobby gratis, frente a los USD 200 de CloudFront Business. **Tiempo:** listo en ~15 min. **Alcance:** es exactamente la capa donde vive una landing |
| Route 53 / dominio propio | URL `*.vercel.app` | **Costo:** un dominio propio no aporta a la pauta. **Alcance:** la URL de Vercel ya trae HTTPS |
| WAF + Shield Standard | No aplica a la landing | **Alcance:** la landing es estática, sin API ni formularios que proteger. Queda como mejora (sección 5) |
| Lambda render (disparada por DynamoDB Streams) | No aplica | **Alcance:** la landing no se genera desde un CMS; Vite la construye en el pipeline de GitHub Actions |
| API Gateway + Lambda API, DynamoDB, SES | No aplican | **Alcance:** landing estática sin datos dinámicos (sin búsqueda, comentarios ni newsletter) |
| Cognito + ALB + CMS en ECS Fargate | No se despliegan. La imagen Docker se construye, se escanea con Trivy y se levanta en CI (`curl` al contenedor) | **Costo:** evita las tareas Fargate (USD 123,81 en la presentación). **Alcance:** no hay CMS en esta evaluación; servir una landing estática desde un contenedor sería más lento y caro. El Dockerfile multi-stage demuestra que el artefacto está listo para una capa de contenedores |
| CloudWatch, CloudTrail, AWS Budgets, Cost Anomaly Detection | Verificación posterior al deploy con `curl -f` (y que el HTML tenga el SHA desplegado); costo $0 | **Costo:** sin gasto no hace falta alerta de presupuesto. **Tiempo / alcance:** la pauta pide verificar el deploy, no monitoreo continuo |

**Por qué Vercel (y no lo propuesto en la Evaluación 1 ni Render):** la arquitectura de la Evaluación 1 pone CloudFront delante de S3 para absorber los picos, y Vercel cumple ese mismo rol, administrado, gratuito y listo en unos 15 minutos (lo propuesto en la Evaluación 1, S3 + CloudFront, habría tomado cerca de una hora entre bucket, CDN, IAM y alerta de presupuesto; Render construye la imagen en cada despliegue y su plan gratuito duerme el servicio, lo que alarga la demo). Así el equipo concentra el tiempo en lo que evalúa la pauta: CI/CD, Docker y la demostración. El repositorio no se conecta a la integración Git de Vercel, para que no haya despliegues duplicados fuera del pipeline.

## Costo

Actual: **$0** (Vercel Hobby + GitHub Actions en repositorio público). Cualquier estimación de costo al escalar debe validarse con la calculadora oficial del proveedor.

## Qué mejoraríamos

1. Dominio propio con HTTPS.
2. Publicar la imagen Docker en un registro (por ejemplo, GitHub Container Registry) y desplegarla en una plataforma de contenedores para el CMS real.
3. Despliegues de previsualización por cada pull request.
4. Monitoreo de disponibilidad y alertas.
5. Firewall de aplicaciones y limitación de tasa (rate limiting) en el borde ante bots y picos maliciosos.
6. Pruebas de extremo a extremo (por ejemplo, Playwright) contra la previsualización antes del merge.

## Uso de IA

Se usó **Claude**: el chat como planificador e investigador, y **Claude Code** como implementador. El trabajo fue supervisado por el equipo; cada integrante revisó su parte y puede explicarla. Los informes están en [docs/informes/](docs/informes/).

Claude Code también apoyó la revisión de los pull requests: verificó cada PR contra su ficha y aplicó correcciones puntuales, siempre a cargo de un integrante humano, que es quien aprueba y hace el merge. Cada informe deja esas correcciones registradas en su sección «Intervención del revisor», con sus commits.

## Equipo

Grupo 10 · INFO8002 · UTEM. Repositorio: https://github.com/bortizp/faro-digital-landing

| Integrante | Rol | Nombre |
| --- | --- | --- |
| 1 | Integración y repositorio | Bastian Ortiz ([@bortizp](https://github.com/bortizp)) |
| 2 | CI | Juan Brevis ([@Juanchi4758](https://github.com/Juanchi4758)) |
| 3 | CD | Lukas Caballero ([@lcaballero-max](https://github.com/lcaballero-max)) |
| 4 | Landing | Daniel Gana ([@elpapudel04](https://github.com/elpapudel04)) |
| 5 | Documentación | Damián Méndez ([@DamianMendez-ux](https://github.com/DamianMendez-ux)) |

## Estructura del repositorio

```text
.
├── .github/workflows/   # ci.yml y cd.yml
├── docs/                # arquitectura, guía de equipo, tareas, demo e informes
├── public/              # favicon
├── src/                 # código y estilos de la landing
├── tests/               # pruebas (Vitest + jsdom)
├── index.html           # landing
├── vercel.json          # cabeceras y caché
├── Dockerfile
├── docker-compose.yml
├── eslint.config.js
├── vite.config.js
└── package.json
```

La guía para el cambio de la demo está en [docs/DEMO_CAMBIO_DUMMY.md](docs/DEMO_CAMBIO_DUMMY.md).

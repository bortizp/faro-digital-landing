# Contexto completo · Evaluación 2 · INFO8002 Computación en la Nube

> Fuente: `Docu/Enunciado y pauta · Evaluación 2-1.pdf`, `Docu/Contexto_Evaluacion_2_Faro_Digital(1).md`, `Docu/Empresa.png`.
> Este documento es la referencia permanente del proyecto. Si algo acá contradice al enunciado, manda el enunciado.

---

## 1. Ficha rápida

| Ítem | Valor |
|---|---|
| Asignatura | INFO8002 · Computación en la Nube (UTEM) |
| Profesor | Héctor Cifuentes M. |
| Nombre de la evaluación | "De la arquitectura a producción" |
| Ponderación | **35 % de la nota final** |
| Modalidad | Grupal, mismo grupo y misma empresa de la Evaluación 1 (5 integrantes) |
| Grupo | **Grupo 10** |
| Empresa | **El Faro Digital** — diario en línea |
| Escala | 1,0 a 7,0, exigencia 60 % (60 pts = 4,0) |
| **Entrega de enlaces** | **Miércoles 9-dic-2026, 23:59** (repo + URL de producción en la plataforma del curso) |
| **Demo en vivo** | **Jueves 10-dic-2026**: 10 min de demo + 5 min de preguntas |
| Congelamiento | Desde el miércoles 23:59 **no se aceptan cambios en `main`** hasta la demo |

### La empresa (de la Evaluación 1)

| Campo | Dato |
|---|---|
| Nombre | El Faro Digital |
| Rubro | Diario en línea |
| Carga | ~1 millón de visitas al mes, con picos por noticias |
| Desafío | Contenido masivo y picos impredecibles |
| Presupuesto mensual | **1.000** (confirmado por el grupo; se asume USD) |

**Implicancia técnica:** el problema de fondo de la empresa es **escalar ante picos impredecibles con costo acotado**. Eso justifica una landing estática servida desde CDN / plataforma con edge caching. Este argumento es clave para el criterio C6.

---

## 2. Qué hay que construir (7 requisitos)

1. **Landing de la empresa**: nombre, propuesta de valor, servicios y contacto. Tecnología libre (HTML estático, React, Next.js, Astro, etc.). **Debe mostrar la versión desplegada (tag o commit) en el footer.**
2. **Repositorio en GitHub**: uno por grupo, con README que incluya cómo ejecutar, diagrama del pipeline y URL de producción. **El profesor debe tener acceso de lectura.**
3. **Contenedor Docker**: Dockerfile **multi-stage**, **usuario no root**, **`.dockerignore`**, **imagen liviana**. Levanta local con **un solo comando** (`docker run` o `docker compose up`).
4. **Flujo de ramas**: `main` protegida → sin push directo, merge solo por PR, **≥1 aprobación de otro integrante**, **checks en verde obligatorios**. Trabajo en `develop` o `feature/*`.
5. **CI (GitHub Actions) en cada PR**: linter, **≥3 pruebas automatizadas**, auditoría de dependencias, build de la imagen Docker.
6. **CD**: merge a `main` ⇒ deploy automático a producción, **URL pública con HTTPS**. Credenciales **solo en GitHub Secrets**.
7. **Trabajo de todos**: cada integrante con commits o PR propios en el historial.

**Plataforma de despliegue libre** (Vercel, AWS S3+CloudFront / App Runner / ECS, Render, Fly.io, Cloud Run, etc.). Si difiere de la arquitectura de la Eval 1, hay que **justificar por qué** (costo, tiempo, alcance).

---

## 3. Pipeline mínimo exigido

| Momento | Etapa | Qué hace | Herramienta ejemplo (Node) |
|---|---|---|---|
| Pull request | Instalación | Dependencias reproducibles | `npm ci` |
| Pull request | Linter | Falla si hay errores | `eslint` |
| Pull request | Pruebas | ≥3 pruebas automatizadas | `vitest` / `jest` |
| Pull request | Auditoría | Falla con vulnerabilidades altas/críticas | `npm audit --audit-level=high` |
| Pull request | Build Docker | Comprueba que el Dockerfile funciona | `docker build` |
| Pull request | Escaneo (opcional, suma puntos de "buena práctica") | Vulnerabilidades en la imagen | `trivy image` |
| Merge en main | Despliegue | Publica la nueva versión | vercel / aws / render |
| Merge en main | Verificación | Comprueba que la URL responde | `curl -f` |

- **Un check en rojo debe bloquear el merge** (se configura con branch protection → required status checks).
- Recomendado: **pipeline completo < 5 minutos** (tiene que caber en la demo).
- Con otro lenguaje se usan equivalentes (ej. Python: `ruff`, `pytest`, `pip-audit`).

---

## 4. Demo en vivo (jueves 10-dic) — 10 minutos, al minuto 11 se corta

Se despliega un **feature dummy** (banner, sección nueva o texto de versión) frente al curso.

**Flujo:** commit en rama de desarrollo → PR hacia `main` → CI en verde → aprobación de otro integrante → merge → deploy → cambio visible en la URL pública con la **nueva versión en el footer**.

| Bloque | Contenido | Min |
|---|---|---|
| Contexto | Empresa, URL de producción, diagrama del pipeline | 1 |
| Repositorio | Protección de `main`, estructura del proyecto, Dockerfile | 1,5 |
| Cambio y PR | Commit del feature dummy y apertura del PR | 1,5 |
| CI en vivo | Linter, pruebas, auditoría y build explicados mientras corren | 2 |
| Aprobación y merge | Revisión y aprobación por otro integrante, merge | 1 |
| Despliegue | Workflow de deploy y cambio visible en producción | 2 |
| Cierre | **Costo de la solución y qué mejorarían** | 1 |

- Expone **todo el grupo**. Ausencia injustificada = 1,0 en la parte individual.
- Plan B: si la plataforma falla por causas externas, se muestra el log de una ejecución anterior exitosa → C5 queda como **máximo Bueno**.
- El feature dummy tiene que estar **listo en una rama antes de la demo** (pero sin mergear).

---

## 5. Pauta (100 pts = 85 grupales + 15 individuales)

| Criterio | Pts | Para Excelente (100 %) | Qué baja a Bueno (75 %) |
|---|---|---|---|
| **C1** Repositorio y flujo de ramas | 10 | `main` protegida con PR obligatorio, aprobación y checks requeridos; rama de desarrollo; README completo; commits de todos | Falta un elemento del README o un integrante sin commits |
| **C2** Contenedor Docker | 15 | Multi-stage, no root, `.dockerignore`, imagen liviana, levanta con un comando | Falta **una** buena práctica |
| **C3** Integración continua | 20 | Linter + ≥3 tests + auditoría + build en cada PR; check rojo bloquea merge | Todas las etapas pero una no bloquea el merge |
| **C4** Despliegue continuo | 20 | Deploy automático al merge, HTTPS, versión visible, secretos en GitHub Secrets, verificación posterior | Falta versión visible o la verificación |
| **C5** Demo en vivo | 15 | PR → CI verde → aprobación → merge → deploy visible dentro de 10 min | Tropiezo menor o plan B por falla externa |
| **C6** Coherencia con Eval 1 | 5 | Explica relación con la arquitectura propuesta **y justifica diferencias** | Relación explicada sin justificar diferencias |
| **C7** Defensa individual | 15 | Domina pipeline, Dockerfile y su aporte; responde cualquier pregunta | Responde bien su parte; dudas menores en otras |

Niveles: Excelente 100 % · Bueno 75 % · Suficiente 50 % · Insuficiente 0–25 %.

**Conversión:** `Nota = 1 + 3·P/60` si P < 60 · `Nota = 4 + 3·(P−60)/40` si P ≥ 60.
Referencias: 60 → 4,0 · 70 → 4,8 · 75 → 5,1 · 80 → 5,5 · 90 → 6,3 · 100 → 7,0.
Nota individual = puntos grupales (C1–C6) + puntos propios (C7).

### Lectura estratégica de la pauta

- **C3 + C4 = 40 pts** (el 40 % de la nota). Es pura configuración verificable: no se puede regalar.
- **Un secreto publicado en el repo = pierdes el nivel completo de C4** (hasta 15–20 pts menos). Es el error más caro posible.
- C2 es binario por buena práctica: cada práctica que falte baja un nivel. Hay que cumplir las 5 (multi-stage, no root, `.dockerignore`, liviana, un comando).
- C1 se cae por cosas tontas: un integrante sin commits o README incompleto.
- C5 depende de que el pipeline sea **rápido y confiable**. Ensayar la demo con cronómetro.
- C7 es individual: **cada uno tiene que poder explicar el pipeline y el Dockerfile línea por línea**, aunque lo haya escrito otro (o la IA).

---

## 6. Reglas y penalizaciones

| Regla | Consecuencia |
|---|---|
| Atraso en entrega de enlaces | −0,5 de nota por día; desde el 3er día nota 1,0 |
| Demo pasa de 10 min | Se corta al minuto 11 |
| Ausencia injustificada | 1,0 en la parte individual |
| Token / clave / contraseña en el repo | Pierde el nivel completo de C4 |
| Cambios en `main` después del mié 23:59 | No se aceptan hasta la demo |
| AWS | Usar capa gratuita, **alerta de presupuesto obligatoria** y **borrar recursos después** (no aplica: el grupo usa Vercel) |
| Uso de IA | Permitido **si se declara en el README**; todos deben poder explicar pipeline y Dockerfile |
| Copia / plagio | Reglamento UTEM |

---

## 7. Checklist de entregables

- [ ] Enlace al repo (profesor con acceso de lectura) + URL de producción subidos a la plataforma del curso **antes del mié 9-dic 23:59**.
- [ ] Landing con nombre, propuesta de valor, servicios, contacto y **versión (tag/commit) en el footer**.
- [ ] `Dockerfile` multi-stage, usuario no root, imagen liviana.
- [ ] `.dockerignore`.
- [ ] Levanta con un solo comando (`docker compose up` o `docker run`).
- [ ] Workflow de **CI** (en PR): `npm ci` → lint → ≥3 tests → audit → docker build (→ trivy opcional).
- [ ] Workflow de **CD** (en merge a main): deploy → verificación con `curl -f`.
- [ ] URL pública con **HTTPS**.
- [ ] Secretos solo en **GitHub Secrets**; `.env` en `.gitignore`.
- [ ] `main` protegida: sin push directo, PR obligatorio, ≥1 aprobación, status checks requeridos.
- [ ] Rama `develop` y/o `feature/*`.
- [ ] Commits/PR de **los 5 integrantes**.
- [ ] README: cómo ejecutar, **diagrama del pipeline**, URL de producción, **declaración de uso de IA**, relación con Eval 1.
- [ ] Feature dummy preparado en una rama para la demo.
- [x] ~~Si se usa AWS: alerta de presupuesto + plan de borrado~~ (no aplica: Vercel).

---

## 8. Conclusiones / decisiones que el proyecto tiene que dejar respondidas

Estas son las preguntas que el profe va a hacer (C6, cierre de la demo y C7). Hay que llegar con respuesta escrita en el README o en `docs/`:

1. **Relación con la arquitectura de la Eval 1 (C6):** ¿qué propusimos en la Eval 1 para El Faro Digital y qué parte de eso implementa esta landing? ¿Qué cambió y por qué (costo, tiempo, alcance)?
2. **Justificación de la plataforma de despliegue:** por qué elegimos X frente a las alternativas, conectado al problema de la empresa (picos impredecibles → CDN/escalado automático, costo cero o casi cero).
3. **Costo de la solución (cierre de la demo):** costo actual (capa gratuita) y estimación de costo si se escalara a la carga real de la empresa (~1M visitas/mes).
4. **Qué mejorarían:** ej. escaneo de imagen con Trivy, entornos de preview por PR, OIDC en vez de llaves de larga duración, monitoreo/uptime, CDN con caché agresiva, IaC (Terraform), despliegue de la imagen Docker en vez de solo estáticos, etc.
5. **Rol del Docker en la solución:** si producción no corre el contenedor (ej. Vercel sirve estáticos), explicar que Docker garantiza el entorno reproducible local y la validación en CI, y qué haría falta para correrlo en producción.
6. **Seguridad del pipeline:** cómo se manejan los secretos, qué hace `npm audit`, por qué usuario no root, qué bloquea un merge.

---

## 9. Pendientes por confirmar con el grupo

- [ ] Nombres y usuarios de GitHub de los 5 integrantes.
- [ ] Usuario de GitHub del profesor (para darle acceso de lectura).
- [x] **Arquitectura propuesta en la Evaluación 1**: verificada contra la presentación del 12-nov-2026 (AWS: serverless + CDN, CMS en contenedor) y reflejada en `docs/ARQUITECTURA.md` y el README.
- [x] "1.000" = presupuesto mensual (confirmado).
- [x] Stack de la landing confirmado (ver `CLAUDE.md`).
- [x] Plataforma: **Vercel** desplegado desde GitHub Actions (decisión del grupo: no centrarse en AWS). Ver `docs/ARQUITECTURA.md`.
- [ ] Cuenta de Vercel (Hobby) del grupo creada y `vercel link` hecho por un integrante.
- [ ] Quién hace qué (reparto de tareas para que todos tengan commits y puedan defender su aporte).

---

## 10. Línea de tiempo (realista, quedan ~3 días)

| Día | Meta |
|---|---|
| Dom 6-dic | Contexto, repo creado, CLAUDE.md, decisiones de stack/plataforma |
| Lun 7-dic | Landing base + Dockerfile + CI funcionando; protección de `main` configurada |
| Mar 8-dic | CD con HTTPS + versión en footer + verificación `curl -f`; README completo; todos con commits |
| Mié 9-dic | Ensayo de demo cronometrado, feature dummy listo en rama, **entrega de enlaces antes de 23:59** |
| Jue 10-dic | Demo |

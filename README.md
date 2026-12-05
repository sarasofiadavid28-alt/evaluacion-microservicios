# Backend de gestión de personal · microservicios, OAuth 2.0 y reportes PDF

Evaluación individual · SENA · Tecnólogo en Análisis y Desarrollo de Software · Node.js
Backend de una aplicación de gestión de personal consumible desde React Native. Tres microservicios REST independientes, cada uno en su propia rama y desplegado por separado.

## 1. Arquitectura

```mermaid
flowchart LR
  C["Cliente<br/>App React Native / Postman"] -->|HTTPS + JWT| A["1. Autenticación<br/>rama srv-autenticacion · :3001"]
  C -->|HTTPS + JWT| G["2. Gestión de personal<br/>rama srv-gestion · :3000"]
  C -->|HTTPS + JWT| R["3. Reportes<br/>rama srv-reportes · :3002"]
  R -->|HTTPS + token reenviado| G
  A --> DB1[("Supabase PostgreSQL<br/>esquema authentication")]
  G --> DB2[("Supabase PostgreSQL<br/>esquema personal_management")]
  A -.->|OAuth 2.0| P["Google · Facebook"]
  A -.->|HTTPS| E["EmailJS"]
```

El servicio de autenticación **firma** el JWT (HS256); los otros dos lo **verifican por sí mismos** con el mismo `JWT_SECRET` y responden `401` si falta, es falso o expiró. Ningún servicio consulta las tablas de otro: reportes obtiene los datos por HTTPS desde gestión (`GET /api/usuarios/completo`).

| Microservicio | Rama | Servicio en Render | Dirección pública | Puerto local | Datos |
|---|---|---|---|---|---|
| Autenticación | `srv-autenticacion` | Render · `srv-autenticacion` | https://srv-autenticacion-11sl.onrender.com | 3001 | esquema `authentication` |
| Gestión de personal | `srv-gestion` | Render · `srv-gestion-sena` | https://srv-gestion-sena.onrender.com | 3000 | esquema `personal_management` |
| Reportes | `srv-reportes` | Render · `srv-reportes` | https://srv-reportes-3j7q.onrender.com | 3002 | sin base propia |

El nombre del servicio en Render puede diferir del de la rama; lo que se despliega siempre es la rama indicada en la columna **Rama**.

La rama `main` (esta) contiene el README, los scripts SQL, la colección de Postman y las evidencias. **No se despliega** y las ramas de servicio no se fusionan entre sí ni en `main`.

Capas de cada servicio: `routes → middleware → controllers → services → repositories/models`. Los controladores no tienen SQL y los modelos no conocen `req` ni `res`.

## 2. Instalación local

Requisitos: Node.js 20.12 o superior y un proyecto de Supabase (o PostgreSQL local).

1. **Base de datos:** en el *SQL Editor* de Supabase ejecuta `parametrization/script_postgresql.sql` (crea los esquemas `authentication` y `personal_management`, y datos ficticios de ejemplo).
2. **Cada servicio** (cambia de rama con `git checkout srv-...`):
   ```bash
   cp .env.example .env     # completa los valores
   npm install
   npm start
   ```
3. Usa el **mismo `JWT_SECRET`** en los tres. Comprueba cada servicio con `GET /` (responde que está activo).
4. Para probar sin correo real: `EMAIL_MODO_PRUEBA=true` en autenticación escribe el código en la consola en vez de enviarlo (solo desarrollo).
5. Cuenta de prueba ya verificada: `npm run cuenta-prueba -- correo@ejemplo.com 'ClaveSegura123'` (en `srv-autenticacion`).

## 3. Variables de entorno

Nunca se suben al repositorio (`.env` está en `.gitignore`); en la nube se configuran en el panel de la plataforma. Cada rama trae su `.env.example`.

**srv-autenticacion**

| Variable | Descripción |
|---|---|
| `PORT` | Puerto (la plataforma lo define) |
| `DATABASE_URL` | Cadena del *pooler* de Supabase (con SSL) |
| `JWT_SECRET`, `JWT_EXPIRES_IN` | Secreto compartido y duración del token (ej. `1h`) |
| `CORS_ORIGIN` | Orígenes permitidos separados por coma (`*` en desarrollo) |
| `PUBLIC_URL` | Dirección pública del propio servicio (sin `/` final); arma las URL de retorno OAuth |
| `APP_REDIRECT_URL` | A dónde regresa OAuth con `?codigo=`. Entrega: `<PUBLIC_URL>/api/auth/oauth/resultado`. En clase: el enlace profundo de la app (`miapp://auth`) |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Credenciales OAuth de Google |
| `FACEBOOK_APP_ID`, `FACEBOOK_APP_SECRET` | Credenciales de la app de Facebook |
| `EMAILJS_SERVICE_ID`, `EMAILJS_TEMPLATE_ID`, `EMAILJS_PUBLIC_KEY`, `EMAILJS_PRIVATE_KEY` | Configuración de EmailJS |

**srv-gestion**: `PORT`, `DATABASE_URL`, `JWT_SECRET`, `CORS_ORIGIN`.
**srv-reportes**: `PORT`, `GESTION_URL` (dirección pública de gestión), `GESTION_TIMEOUT_MS`, `JWT_SECRET`, `CORS_ORIGIN`.

## 4. Despliegue

### Supabase (base de datos)
1. Crea un proyecto y ejecuta `parametrization/script_postgresql.sql`. Las tablas quedan en los esquemas propios, **no** en `public`.
2. En *Connect* copia la cadena del **Session pooler** (host `…pooler.supabase.com`, usuario `postgres.[ref]`). La conexión directa usa solo IPv6.
3. Render: modo *session* (puerto 5432). Vercel: modo *transaction* (puerto 6543); el código ya usa `prepare: false`.

### Render (un *Web Service* por microservicio)
1. *New → Web Service* y conecta el repositorio.
2. En **Branch** elige `srv-autenticacion`, `srv-gestion` o `srv-reportes` según el servicio.
3. *Build Command:* `npm install` · *Start Command:* `npm start`.
4. Carga las variables de entorno (sección 3) con **tus propias credenciales**.
5. Despliega primero gestión y autenticación; con la dirección pública de gestión configura `GESTION_URL` en reportes. Define `PUBLIC_URL` de autenticación con su propia dirección.

El plan gratuito de Render suspende el servicio tras 15 minutos sin tráfico y tarda cerca de un minuto en despertar; por eso reportes espera hasta 40 s por intento y reintenta una vez. **Antes de la revisión abre `GET /` de cada servicio.**

### Vercel (alternativa)
Un proyecto por microservicio; en *Settings → Environments → Production → Branch Tracking* elige la rama del servicio y usa el dominio de producción. El código no escucha puerto cuando existe la variable `VERCEL`.

## 5. Configuración de proveedores externos

### Google (OAuth 2.0)
1. [Google Cloud Console](https://console.cloud.google.com/) → proyecto nuevo → *APIs y servicios → Pantalla de consentimiento de OAuth* (tipo Externo, en pruebas) y agrega tu correo en **usuarios de prueba**.
2. *Credenciales → Crear credenciales → ID de cliente de OAuth → Aplicación web*.
3. **URI de redireccionamiento autorizado:** `https://<dirección-de-autenticación>/api/auth/google/callback` (y `http://localhost:3001/api/auth/google/callback` para local).
4. Copia el ID y el secreto a `GOOGLE_CLIENT_ID` y `GOOGLE_CLIENT_SECRET`. Scopes pedidos: `openid email profile`.

### Facebook (OAuth 2.0)
1. [Meta for Developers](https://developers.facebook.com/) → *Crear app* → agrega el producto **Inicio de sesión con Facebook**.
2. *Inicio de sesión con Facebook → Configuración →* **URI de redireccionamiento de OAuth válidos:** `https://<dirección-de-autenticación>/api/auth/facebook/callback`.
3. *Configuración → Básica:* copia **ID de la app** y **Clave secreta** a `FACEBOOK_APP_ID` y `FACEBOOK_APP_SECRET`.
4. En modo desarrollo solo ingresan cuentas con rol en la app (agrega las que vayas a usar). Scopes pedidos: `email public_profile`. Si la cuenta no entrega correo, el servicio responde con un error claro.

### EmailJS (correo de verificación)
1. En [EmailJS](https://www.emailjs.com/) conecta un servicio de correo (por ejemplo Gmail) en *Email Services* → `EMAILJS_SERVICE_ID`.
2. *Email Templates → Create:* en **To Email** pon `{{to_email}}`; en el asunto/cuerpo usa `{{to_name}}`, `{{codigo}}`, `{{minutos}}` y `{{app_name}}`. Ejemplo: *"Hola {{to_name}}, tu código de verificación es {{codigo}} y vence en {{minutos}} minutos."* → `EMAILJS_TEMPLATE_ID`.
3. *Account → General:* **Public Key** (`EMAILJS_PUBLIC_KEY`) y **Private Key** (`EMAILJS_PRIVATE_KEY`).
4. *Account → Security:* activa **Allow EmailJS API for non-browser applications** (viene desactivado).
5. El plan gratuito permite 200 envíos al mes y 1 por segundo. El envío se hace **siempre desde el backend** (`@emailjs/nodejs`); la app nunca lo envía.

## 6. Endpoints

Formato de error uniforme en los tres servicios: `{ "error": "mensaje", "detalles": [{ "campo": "...", "mensaje": "..." }] }`. Sesión por encabezado `Authorization: Bearer <token>`. Todas las respuestas son JSON (excepto el PDF y las redirecciones OAuth).

### Autenticación (`/api/auth`)

| Método y ruta | Entrada | Respuesta |
|---|---|---|
| `POST /registro` | `correo`, `password`, `nombre` | `201` y envío del código. `409` si el correo existe. `400` si hay datos inválidos |
| `POST /verificar` | `correo`, `codigo` (6 dígitos) | `200`. `400` si es inválido, usado, vencido o superó 5 intentos |
| `POST /reenviar-verificacion` | `correo` | `200` (igual exista o no el correo). El reenvío anula el código anterior |
| `POST /login` | `correo`, `password` | `200` con el token. `401` (mismo mensaje para correo inexistente o clave errada). `403` si no está verificada |
| `GET /google` · `GET /google/callback` | — | Redirección a Google y regreso a `APP_REDIRECT_URL?codigo=…` (o `?error=…`) |
| `GET /facebook` · `GET /facebook/callback` | — | Ídem con Facebook |
| `POST /oauth/token` | `codigo` | `200` con el token. `401` si es inválido, ya usado o vencido (5 min) |
| `GET /oauth/resultado` | `codigo` | Página que muestra el código recibido (para probar sin la app) |
| `GET /perfil` | Token | `200` con los datos de la cuenta, sin información sensible |

Respuesta de `login` y `oauth/token`: `{ "token": "…", "tipo": "Bearer", "expiraEn": "ISO-8601", "cuenta": { "id", "correo", "nombre" } }`. El JWT (HS256) lleva `sub` (id de la cuenta), `correo` y `exp`, y **nunca viaja en una URL**.

### Gestión de personal (`/api`, todas exigen token)

| Recurso | Endpoints |
|---|---|
| Personas | `GET /usuarios` · `GET /usuarios/completo` (con teléfonos y perfiles; lo usa reportes) · `GET /usuarios/:id` (con sus teléfonos y perfiles) · `POST /usuarios` · `PUT /usuarios/:id` · `DELETE /usuarios/:id` (borrado lógico) |
| Teléfonos | `GET /telefonos` · `GET /telefonos/usuario/:usuarioId` · `POST /telefonos` · `PUT /telefonos/:id` · `DELETE /telefonos/:id` |
| Redes sociales | `GET /redes-sociales` · `POST /redes-sociales` · `PUT /redes-sociales/:id` · `DELETE /redes-sociales/:id` |
| Perfiles sociales | `GET /perfiles-sociales` · `GET /perfiles-sociales/usuario/:usuarioId` · `POST /perfiles-sociales` · `PUT` y `DELETE /perfiles-sociales/:redSocialId/:usuarioId` |

Cuerpos: persona `{nombre, apellido, fechaNacimiento (AAAA-MM-DD), ciudad}`; teléfono `{numero, tipo (Celular|Fijo|Trabajo|Otro), activo, usuarioId}`; red `{nombre}`; perfil `{redSocialId, usuarioId, urlPerfil}`.
Reglas: la edad se calcula en el servidor y `estado` nunca se toma del cliente; una persona no repite red social (`409`); no se borra una red con perfiles (`409`); un teléfono o perfil de una persona inexistente responde `400`.

### Reportes (`/api`, exige token)

| Método y ruta | Respuesta |
|---|---|
| `GET /reportes/personas` | `200` PDF (`Content-Type: application/pdf`, `Content-Disposition: attachment; filename="reporte_personas_AAAA-MM-DD.pdf"`). `401` sin token. `502/503` (JSON) si gestión no responde |

Los tres servicios responden `GET /` con un mensaje que confirma que están activos.

### Códigos HTTP

`200/201` correcto · `400` datos inválidos o referencia inexistente · `401` sin sesión o credenciales incorrectas · `403` cuenta sin verificar · `404` no existe · `409` duplicado o con datos relacionados · `500` error interno · `502/503` un servicio del que se depende no responde.

## 7. Patrones de diseño

| Patrón | Servicio y archivo | Problema que resuelve | Justificación |
|---|---|---|---|
| **Strategy** | autenticación · `src/strategies/EstrategiaCorreo.js`, `EstrategiaGoogle.js`, `EstrategiaFacebook.js` | Tres métodos de ingreso con lógica distinta | Cada método es intercambiable y el servicio no usa `if/else` por proveedor; agregar uno nuevo no toca el código existente |
| **Factory Method** | autenticación · `src/strategies/EstrategiaFactory.js`; reportes · `src/services/GeneradorFactory.js` | Elegir qué objeto crear según el método de ingreso o el formato del reporte | El cliente pide un nombre y recibe la estrategia/generador correcto |
| **Adapter** | autenticación · `src/adapters/PerfilAdapters.js`, `src/services/CorreoService.js` | Google y Facebook devuelven perfiles con campos distintos; EmailJS tiene su propia API | Todo el sistema trabaja con un único formato `{proveedor, uid, correo, nombre, correoVerificado}` y con `enviarCodigo()` |
| **Observer** | autenticación · `src/utils/Publicador.js`, `src/eventos/suscriptores.js` | El registro no debe conocer el envío de correo | El evento `cuenta.registrada` (y `verificacion.reenviada`) dispara el correo; si falla, la cuenta queda creada y se informa el error |
| **Facade** | reportes · `src/services/ReporteFacade.js` | Generar el reporte exige consultar, ordenar y dibujar | `generarReporte()` esconde los tres pasos al controlador |
| **Decorator** | reportes · `src/clients/ClienteGestion.js` (`ConReintentos`, `ConRegistroDeTiempos`) | Las llamadas entre servicios fallan o tardan (Render se suspende) | Reintentos y medición de tiempos se añaden sin modificar el cliente HTTP |
| **Repository** | autenticación y gestión · `src/repositories/*` | El SQL no debe mezclarse con la lógica | Todo el SQL parametrizado vive en un solo lugar y los servicios no conocen la base |
| **Singleton** | autenticación y gestión · `src/config/db.js` | Evitar abrir una conexión por petición | Un único *pool* compartido por todo el servicio |
| **Chain of Responsibility** | autenticación y gestión · `src/utils/reglas.js` (`cadena()`) | Validar varios campos y reportar todos los errores a la vez | Cada regla revisa su campo y pasa al siguiente eslabón; responde `400` con el detalle de cada campo |

## 8. Paquete de npm para el PDF

El PDF se genera con **`pdfkit`**, declarado en `dependencies` de `srv-reportes/package.json`. Se instala con:

```bash
npm install pdfkit
```

(la plataforma lo instala sola con `npm install` al desplegar). El PDF incluye título, fecha y hora de generación, correo de quien lo pidió, total, cada persona activa con sus teléfonos y perfiles ("Sin registros" si no tiene) y paginación "Página X de Y". Se arma completo en memoria y se envía de una vez, nunca a medias.

## 9. Seguridad

- Contraseñas con `crypto.scrypt` y sal aleatoria por cuenta; nunca en texto plano ni en las respuestas.
- Códigos de verificación y de OAuth guardados **solo como hash SHA-256**, de un solo uso, con vencimiento (15 min el de verificación, máximo 5 intentos; 5 min el de OAuth).
- `state` de OAuth aleatorio, guardado en la base de datos y de un solo uso.
- El `state`, los códigos y los intentos viven en la base de datos, no en memoria (el servicio puede reiniciarse o tener varias instancias).
- Todas las consultas SQL llevan parámetros; las claves y secretos solo en variables de entorno.
- El cliente nunca recibe trazas, SQL ni datos internos; el detalle queda en el registro del servidor.

## 10. Entregables

- Colección de Postman: `postman/coleccion_postman.json` (variables `authUrl`, `gestionUrl`, `reportesUrl`, `token`; casos correctos y de error).
- Scripts SQL: `parametrization/script_postgresql.sql`.
- Evidencias: `docs/evidencias/` y reporte de ejemplo `docs/reporte_ejemplo.pdf`.
- Las credenciales de la cuenta de prueba se entregan al instructor por un medio privado (no están en este repositorio).

## 11. Estado de la entrega

| Funcionalidad | Estado |
|---|---|
| Tres microservicios desplegados en Render, cada uno desde su rama | Funcionando |
| Registro, verificación por correo (EmailJS) e ingreso con correo | Funcionando |
| Ingreso con Google (OAuth 2.0, `state`, código de un solo uso) | Funcionando |
| Ingreso con Facebook (OAuth 2.0) | Implementado en el código; credenciales de la app de Facebook pendientes de configurar |
| CRUD de personas, teléfonos, redes sociales y perfiles | Funcionando |
| Reporte PDF (`GET /api/reportes/personas`) | Funcionando; ejemplo en `docs/reporte_ejemplo.pdf` |

La cuenta de prueba ya verificada se entrega al instructor por un medio privado.
# Tutorial-charla · Bootcamp de Pruebas con Python — Guía de despliegue

Un sitio interactivo + guion del facilitador + backend, listos para **Vercel + MongoDB**.

| Archivo | Para quién | URL final |
|---|---|---|
| `index.html` | **Asistentes** | `https://tu-proyecto.vercel.app/` |
| `facilitador.html` | **Tú** (guion + QR) | `https://tu-proyecto.vercel.app/facilitador` |
| `api/registro.js` | Backend: guarda asistencia/evaluación | `/api/registro` (POST) |
| `api/resultados.js` | Backend: ver/exportar respuestas | `/api/resultados?key=...` |

## Estructura del tutorial (18 slides)

**Acto 1 — Despertar el concepto (interactivo):** portada · tu presentación · juego del costo del error · concepto de testing y CI/CD · juego de la pirámide de pruebas · juego "arma el pipeline".

**Acto 2 — Tutorial copy-paste:** caso transversal (Predictor de Ahorros) · preparar entorno · primera unitaria · fixtures y parametrización · API con `requests` · E2E con Selenium · ejecutar la suite (terminal simulada) · CI/CD con GitHub Actions.

**Acto 3 — Cierre:** mini-quiz · mis memorias (localStorage) · asistencia y evaluación · celebración.

> Cada bloque de código tiene botón **Copiar** para que los asistentes peguen en su editor.
> Los juegos suman puntaje, que viaja con la evaluación (`puntajeJuegos`).

## 1. MongoDB

Usa una base **nueva y aislada**: `bootcamp_pruebas_python` → colección `registros`.
La base y la colección **se crean solas** con el primer registro.

> Seguridad: nunca pongas la contraseña en el HTML ni la subas al repo. Configúrala solo
> como variable de entorno en Vercel. Si una contraseña se filtró por chat, **rótala**.

## 2. Subir a Vercel

```
npm i -g vercel
vercel
```

Vercel detecta `/api` y el `package.json`. También puedes importar el repo desde vercel.com.

## 3. Variables de entorno en Vercel (clave)

| Name | Value |
|---|---|
| `MONGODB_URI` | tu cadena de conexión de MongoDB Atlas |
| `MONGODB_DB` | `bootcamp_pruebas_python` |
| `ADMIN_KEY` | una clave tuya, ej. `cesde2026` |

Luego **Deployments → Redeploy** para que tomen efecto.

## 4. Probar (hazlo antes del evento)

- Abre `https://tu-proyecto.vercel.app/` en el celular → llena la evaluación → enviar.
- Verifica: `https://tu-proyecto.vercel.app/api/resultados?key=cesde2026`
- Descarga a Excel: `.../api/resultados?key=cesde2026&format=csv`

## 5. Antes de la charla

- Abre `/facilitador`, pega tu URL y **genera el QR** para una diapositiva.
- Recorre el **Checklist pre-vuelo** del guion.
- Ten el backend (`:8080`) y el frontend (`:5173`) corriendo para las demos en vivo.

---

### Notas
- El tutorial guarda **memorias y progreso en el dispositivo** (localStorage); la **evaluación** sí viaja a MongoDB.
- Todo es **responsive** y sin build (Tailwind por CDN). Única dependencia externa: el servicio de QR.
- Identidad **verde**, coherente con el Predictor de Ahorros y el bootcamp.

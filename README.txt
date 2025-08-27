# Gestor de Eventos (Google Sheets + Apps Script)

## Qué resuelve
- 2+ usuarios sin pagar hosting.
- Datos en **Google Sheets** (fácil para tu organizador).
- La web es **estática** (sirve en GitHub Pages / Firebase Hosting gratis).
- Sincronización "casi en tiempo real" (pull cada 8–10s).

> Si quieres **tiempo real de verdad**, usa el branch Firebase (FireStore) — también gratis en plan Spark. Te dejo nota al final.

---

## Estructura
- `index.html`, `style.css`, `app.js` → Frontend (similar al prototipo anterior).
- `backend_appscript.gs` → Backend (Apps Script) que expone endpoints REST sobre una hoja.

---

## Pasos (10–15 min)

### 1) Crear la hoja
1. Sube/convierte tu Excel a **Google Sheets**.
2. Renombra una pestaña como **Eventos** con estas columnas (fila 1):
   - `id` | `name` | `date` | `image`
3. (Opcional) Pega algunos eventos de ejemplo.

### 2) Backend en Apps Script
1. En Google Drive, **Nuevo → Apps Script**.
2. Copia/pega **todo** el contenido de `backend_appscript.gs`.
3. Cambia el valor de `SHEET_ID` por el ID de tu Google Sheet (lo que está entre `/d/` y `/edit` en la URL).
4. Menú **Deploy → Test deployments → Web app → Deploy**:
   - **Who has access**: *Anyone with the link* (o *Usuarios con Google* si prefieres).
   - Copia la **Web app URL** (será el `API_URL` para el frontend).

### 3) Frontend
1. Abre `app.js` y coloca tu `API_URL` (línea al inicio).
2. Sube los archivos del frontend a **GitHub Pages** o **Firebase Hosting** (ambos gratis).
   - GitHub Pages: sube a un repo y activa Pages.
   - Firebase: `firebase init hosting` → `firebase deploy` (plan Spark).

### 4) Probar
- Abre tu web → **+ Nuevo evento** → Guarda → a los ~2–5s verás el evento en ambas sesiones.
- Si editas directamente la hoja, el frontend refresca con el **pull** periódico.

---

## Seguridad mínima
- El ejemplo usa un `API_SECRET` opcional. Si lo defines en `script properties`, tendrás que enviarlo como header desde el frontend.
- Para algo más robusto, limita **Who has access** a tu dominio/usuarios de Google y usa **App Identity**.

---

## Opcional: Tiempo real real (sin polling)
- **Firebase (gratis)**: Firestore + Hosting + Auth (Google). El frontend escucha cambios en vivo.
- Si lo quieres, dime y te envío el `app_firebase.js` con listeners y un `rules.json` inicial.

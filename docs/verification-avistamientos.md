# Verificación de avistamientos, Zustand y pruebas

## Backend
```bash
cd backend
npm install
npm test -- --runInBand
npm run build
```

## Frontend
```bash
cd frontend
npm ci
npx playwright install chromium
E2E_EMAIL=usuario@prueba.com E2E_PASSWORD=Clave12345 E2E_CLUE_ID=1 npm run test:e2e
```

La aplicación debe tener backend y base de datos disponibles. El usuario E2E debe ser dueño del avistamiento indicado en `E2E_CLUE_ID`.
Las pruebas autenticadas se omiten si faltan las variables de entorno.

## Postman
Importa `backend/postman/waypet-home-complete.postman_collection.json`.
Configura `baseUrl`, `token`, `otherUserToken` y `clueId`. Ejecuta primero el flujo de registro/inicio de sesión y creación de un avistamiento para usar un ID existente. La petición de edición ajena espera HTTP 403; la eliminación debe ejecutarse al final porque borra el registro.

## Permisos
- Propietario: puede editar y eliminar su avistamiento.
- Administrador: puede editar y eliminar cualquier avistamiento.
- Otro usuario autenticado: recibe HTTP 403.
- Usuario no autenticado: recibe HTTP 401.
El backend valida los permisos en cada operación; ocultar los controles del frontend no sustituye esa validación.

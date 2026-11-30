# Estrategia y resultados de pruebas — WayPet Home

Entrega final (DF) · Responsable del documento: David, Carolina y Juanfe .

## 1. Objetivo

Comprobar que las tres funcionalidades (reportes, coincidencias con avisos y avistamientos) funcionan de punta a punta, que la autenticación y los permisos por rol los valida el **backend**, y que los errores se muestran de forma comprensible.

## 2. Niveles de prueba

| Nivel | Herramienta | Dónde está | Qué comprueba | Usa base de datos |
|---|---|---|---|---|
| Unitarias | Jest con repositorios simulados | `backend/src/**/*.spec.ts` | Servicios, reglas de negocio, validaciones y el interceptor | No |
| Integración del backend | Jest + Supertest | `backend/test/*.e2e-spec.ts` | La API completa: rutas, guards, permisos, validación y persistencia | Sí (PostgreSQL local) |
| Extremo a extremo | Playwright (Chromium) | `frontend/e2e/*.spec.ts` | El flujo real entre dos usuarios desde la interfaz | Sí (backend y PostgreSQL local) |
| Manuales | Tablas de casos | `docs/test-cases-*.md` | Pantallas, estados, diseño responsivo y mensajes | Sí |
| Análisis estático | ESLint y `build` (TypeScript) | backend y frontend | Errores de tipos y calidad del código | No |
| API | Postman | `postman/` | Flujos y casos de error contra la API | Sí |

## 3. Qué se prueba en cada funcionalidad

| Funcionalidad | Unitarias | Integración (API) | Playwright | Manuales |
|---|---|---|---|---|
| Autenticación y roles | Hash, login y errores | Registro, login, 401 sin token | Pantallas privadas llevan al login | Acceso y roles |
| Reportes | Reglas: solo el dueño o un administrador edita | Crear, validar (400), editar (403 si es ajeno), resolver | Datos de partida por API | Reportes |
| Coincidencias | Cálculo de similitud (raza 40, color 30, tamaño 20, sexo 10), umbral 50, sin duplicados, permisos por dueño | Generar al 100 %, no repetir, visibilidad por usuario, detalle (403 y 404), confirmar (403, 409) y reportes resueltos | Buscar, abrir desde el aviso, WhatsApp con el 57, confirmar, y que quien no es dueño no pueda decidir | COI-01 a COI-20 |
| Avisos | Un aviso por dueño, listar solo los propios, marcar leído | Avisos de ambos dueños y de nadie más, 404 al marcar un aviso ajeno | Entrar por el aviso al detalle | AVI-01 a AVI-15 |
| Avistamientos | Validaciones de los datos de entrada |

## 4. Principios con los que se escribieron las pruebas

1. **Datos únicos por ejecución.** Los correos llevan una marca de tiempo y un número aleatorio, y la raza y el color de las mascotas de prueba son únicos. Así no chocan con datos existentes ni con otros archivos de prueba que corren en paralelo, y solo los dos reportes de la prueba llegan al 100 %.
2. **Limpieza al terminar.** Cada archivo borra lo que creó, en orden de dependencias: avisos, coincidencias, reportes, mascotas y usuarios.
3. **El permiso se prueba en el backend.** Se espera 401, 403 o 404 de la API, no solo que un botón no aparezca.
4. **Playwright crea los datos de partida por la API** y valida por la interfaz lo que importa del flujo, para que la prueba sea estable.
5. **Pruebas seriales** cuando los pasos comparten estado (el aviso depende de la coincidencia).

## 5. Cómo ejecutarlas

```bash
# Base de datos y backend (Docker Desktop abierto)
cd backend
docker compose up -d
npm test                # unitarias
npm run test:e2e        # integración (requiere DB_SYNC=true en el .env local)

# Frontend
cd ../frontend
npm run lint
npm run build
npm run e2e             # requiere el backend corriendo

# Todo junto (lint, pruebas y build)
cd ..
bash scripts/verify.sh
```

## 6. Resultados

Ejecutar `bash scripts/verify.sh` y completar la tabla con lo que salga. Fecha de la corrida: ______ · Commit: ______ (`git rev-parse --short HEAD`)

| Comando | Resultado esperado | Resultado obtenido |
|---|---|---|
| `npm run lint` (backend) | Sin errores |
| `npm test` (backend) | Todas las suites en verde | 
| `npm run build` (backend) | Compila sin errores | 
| `npm run test:e2e` (backend) | 2 suites en verde: reportes (8 pruebas) y coincidencias y avisos (12 pruebas) |
| `npm run lint` (frontend) | 0 errores (pueden quedar advertencias de `<img>`) | 
| `npm run build` (frontend) | Compila sin errores de tipos | ☐ |
| `npm run e2e` (frontend) | 5 pruebas en verde | 
| Postman | Colección ejecutada sin fallos | 

## 7. Defectos que encontraron las pruebas

| Hallazgo | Cómo se detectó | Corrección |
|---|---|---|
| Faltaba la tabla `notifications` en una base creada antes del módulo de avisos (500 en `/api/notifications`) | Prueba de integración | Activar `DB_SYNC=true` en la base local, que crea la tabla al arrancar |
| Dos archivos de prueba que corren en paralelo generaban el mismo correo de administrador (409) | Prueba de integración | Prefijo propio y número aleatorio en los correos |
| Restos de un conflicto de mezcla (`feature / reports;`, nombres de rama sueltos) rompían la compilación | `build` y pruebas | Borrar las líneas y agregar la revisión de restos al script `verify.sh` |
| Error de lint por usar `setState` dentro de un efecto en el formulario de avistamientos | `npm run lint` | Calcular la vista previa con `useMemo` |

## 8. Limitaciones conocidas

- No hay pruebas unitarias del frontend; se cubre con Playwright y los casos manuales.
- Playwright corre solo en Chromium de escritorio. La vista de celular se comprueba a mano.
- El aviso se crea después de guardar la coincidencia y no dentro de una transacción; si fallara el aviso, la coincidencia queda guardada.

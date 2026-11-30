# Registro de decisiones y problemas — WayPet Home

## Decisiones técnicas

| ID | Decisión | Por qué | Alternativa descartada |
|---|---|---|---|
| D-01 | La sesión va en una cookie `httpOnly` (`waypet_token`) que lee el servidor de Next.js | El JavaScript del navegador no puede leerla, así que un script malicioso no puede robar el token | Guardar el token en `localStorage` |
| D-02 | El navegador nunca llama a la API: lo hacen los componentes de servidor y las Server Actions de Next.js | No se expone el token y no hace falta configurar CORS | Peticiones desde el navegador con CORS |
| D-03 | El JWT dura 15 minutos y la cookie dura lo mismo; un `401` lleva al login | Limita el daño si el token se filtra | Sesiones largas con renovación |
| D-04 | Los permisos se comprueban en el backend (guards y servicios); la interfaz solo adapta lo que se muestra | Ocultar un botón no es autorización | Confiar en la interfaz |
| D-05 | Un match une **dos reportes** (uno perdido y uno encontrado), no dos mascotas | El estado y los dueños pertenecen al reporte | Unir mascotas directamente |
| D-06 | La similitud se calcula con raza 40, color 30, tamaño 20 y sexo 10; desde 50 % se guarda la coincidencia | Regla simple, explicable y con umbral ajustable (`MINIMUM_SIMILARITY`) | Aprendizaje automático (fuera del alcance) |
| D-07 | Una pareja de reportes no se repite (`existsBy` en el servicio y restricción única en la tabla) | Evitar avisos duplicados | Solo la comprobación del servicio |
| D-08 | Solo quien perdió la mascota (o un administrador) confirma o descarta; al confirmar, los dos reportes quedan resueltos | Quien perdió la mascota es quien decide si es la suya | Que decida cualquiera de las dos partes |
| D-09 | Cada usuario ve solo las coincidencias donde alguno de sus reportes participa; el administrador ve todas | Privacidad entre usuarios | Lista pública |
| D-10 | Se crea un aviso por cada dueño al generarse la coincidencia | Los dos necesitan saberlo | Aviso solo a quien perdió la mascota |
| D-11 | Un aviso ajeno responde 404 y no 403 | No revelar que el aviso existe | 403 |
| D-12 | «Avistamientos» y «Actualizaciones» de la pantalla de avisos se obtienen de las pistas de los reportes propios y del estado de las coincidencias | El backend solo crea avisos de coincidencias | Nuevos tipos de aviso en la base de datos |
| D-13 | Las cifras del inicio y del panel de administración se calculan en el frontend con las listas que ya llegan | No existe un endpoint de estadísticas | Crear ese endpoint |
| D-14 | Tamaño y sexo son listas desplegables con valores fijos | El cálculo de similitud compara el texto; un valor libre rompería los porcentajes | Texto libre |
| D-15 | La especie se guarda dentro de las características del reporte | El modelo de datos no tiene un campo de especie | Agregar la columna |
| D-16 | La foto del reporte es una URL | No hay endpoint de subida de imágenes para reportes | Almacenamiento de archivos |
| D-17 | El contador de avisos sin leer se comparte entre el encabezado y la barra móvil con Zustand | Es el estado compartido que justifica un almacén global | Consultarlo por separado en cada componente |
| D-18 | Backend en Render y base de datos PostgreSQL en Neon; frontend en Vercel | Planes gratuitos, despliegue desde GitHub | Un servidor propio |
| D-19 | `DB_SYNC=true` solo para el primer arranque de una base nueva y en local; en producción se vuelve a `false` | `synchronize` puede modificar tablas con datos | Dejarlo siempre activo |
| D-20 | El enlace de WhatsApp antepone el indicativo 57 a los números de 10 dígitos, y contacta a la otra persona, no a uno mismo | WhatsApp necesita el indicativo y la persona a contactar es la otra parte | Usar el teléfono tal cual |
| D-21 | Las pruebas de integración usan datos únicos por ejecución y limpian al terminar | Pueden convivir con datos de desarrollo y con otros archivos de prueba | Una base de datos exclusiva de pruebas |
| D-22 | Playwright crea los datos de partida por la API y valida el flujo por la interfaz | Pruebas estables y rápidas | Hacerlo todo por la interfaz |

## Problemas encontrados y cómo se resolvieron

| Problema | Causa | Solución | Para no repetirlo |
|---|---|---|---|
| El backend no compilaba (`main.ts`) | Marcas de conflicto de mezcla sin resolver | Quitar las marcas y dejar el código de las dos ramas | Buscar `<<<<<<<` antes de cada commit |
| Las pruebas de coincidencias no compilaban | Líneas sueltas (`feature / reports;`, `develop;`) que quedaron de una mezcla | Borrar las líneas | Correr `npm test` antes de subir |
| El despliegue en Vercel falló | Nombres de rama sueltos en `avisos/page.tsx`, mismo origen | Borrar las líneas sueltas | `scripts/verify.sh` busca estos restos |
| `/casos/12` daba 404 | La carpeta se llamaba `id` y no `[id]` | Renombrarla | Revisar las rutas dinámicas en el navegador |
| El avatar llevaba a `/perfil`, que no existía | Pantalla pendiente | Crear la pantalla | — |
| `backend/.env.local` estaba subido a Git | El `.gitignore` solo ignoraba `.env` | `git rm --cached` y reglas `.env.*` y `!.env.example` | `git ls-files` en la verificación final |
| `ECONNREFUSED` al arrancar el backend | El contenedor de PostgreSQL estaba detenido | `docker compose up -d` | Dejar la base en segundo plano |
| 500 en `/api/notifications` | Faltaba la tabla en una base anterior al módulo | `DB_SYNC=true` en local | Documentado en el README |
| 409 en las pruebas de integración | Correos repetidos entre archivos que corren en paralelo | Prefijo propio y número aleatorio | Datos únicos por ejecución |
| Error de lint en el formulario de avistamientos | `setState` dentro de un efecto | `useMemo` para la vista previa | `npm run lint` antes de subir |
| `npm run dev` fallaba en el backend | El script se llama `start:dev` | Usar `npm run start:dev` | README |
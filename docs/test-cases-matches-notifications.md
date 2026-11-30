# Casos de prueba manuales — coincidencias y avisos

## Coincidencias

| ID | Caso | Pasos | Resultado esperado | Resultado | Evidencia |
|---|---|---|---|---|---|
| COI-01 | Buscar coincidencias | Entrar como Beto, abrir `/coincidencias` y pulsar «Buscar coincidencias» | Aviso «Se generaron nuevas coincidencias.» y una fila con 100 % |
| COI-02 | Buscar sin novedades | Repetir COI-01 | «No hay coincidencias nuevas por ahora.» y sin filas repetidas |
| COI-03 | Sin reportes activos | Entrar con una cuenta nueva y abrir `/coincidencias` | «No tienes reportes activos. Crea uno desde Reportar.» | 
| COI-04 | Filtros por estado | Pulsar Pendientes, Confirmadas y Descartadas | La URL cambia (`?estado=`) y la lista muestra solo ese estado | 
| COI-05 | Lista vacía | Filtrar por un estado sin coincidencias | «Todavía no hay coincidencias.» | 
| COI-06 | Ver detalles | Pulsar «Ver detalles» en una fila | Abre `/coincidencias/ID` con porcentaje, mascota, descripción y características coincidentes | 
| COI-07 | WhatsApp con indicativo | Abrir el detalle como Ana | El enlace «Contactar por WhatsApp» empieza con `https://wa.me/57` y es el teléfono de la otra persona | 
| COI-08 | Confirmar | Como Ana, pulsar «Marcar como resuelto» | Aviso «Coincidencia confirmada…», los dos reportes quedan resueltos y desaparecen los botones |
| COI-09 | Descartar | Con otra coincidencia pendiente, pulsar «Descartar» | «Coincidencia descartada.» |
| COI-10 | Quien encontró no decide | Como Beto, abrir el detalle de una coincidencia pendiente | No aparecen los botones; si se fuerza desde Postman, el backend responde 403 | 
| COI-11 | Coincidencia ajena | Como Carlos, abrir la URL de la coincidencia de Ana y Beto | «No tienes permiso para ver esta coincidencia.» | 
| COI-12 | ID inexistente | Abrir `/coincidencias/99999999` | Página de no encontrado | 
| COI-13 | Ya decidida | Abrir una coincidencia confirmada | No hay botones de decidir; desde Postman el backend responde 409 |
| COI-14 | Administrador | Entrar como administrador | Ve todas las coincidencias | 
| COI-15 | Sin sesión | Abrir `/coincidencias` en una ventana privada | Lleva a `/login` |
| COI-16 | Sesión vencida | Borrar la cookie `waypet_token` y recargar | Lleva a `/login` |
| COI-17 | Error del servidor | Detener el backend y recargar la lista | «No se pudieron consultar las coincidencias.» sin romper la página | 
| COI-18 | Estado de carga | Poner la red en «Slow 3G» y recargar | Se ve el banner y los bloques grises de carga | 
| COI-19 | Celular, lista | Ventana de 375 px de ancho | El banner no muestra la imagen, las filas se apilan, el botón queda centrado y aparece la barra inferior | 
| COI-20 | Celular, detalle | Abrir un detalle a 375 px | Tarjeta de similitud arriba, chips azules y botones a todo el ancho | 

## Avisos

| ID | Caso | Pasos | Resultado esperado | Resultado | Evidencia |
|---|---|---|---|---|---|
| AVI-01 | Aviso al generar | Después de COI-01, entrar como Ana y como Beto y abrir `/avisos` | Cada uno ve «Nueva coincidencia encontrada» con el porcentaje | 
| AVI-02 | Contador | Mirar el encabezado y la barra móvil | Los dos muestran el mismo número de avisos sin leer | 
| AVI-03 | Abrir un aviso | Pulsar el aviso de Ana | Lo marca como leído, abre el detalle de la coincidencia, y el punto naranja pasa a gris y el contador baja | 
| AVI-04 | Actualización de estado | Después de COI-08, abrir los avisos | Aparece «Actualización de estado» con el estado de la coincidencia |
| AVI-05 | Avistamiento | Con otra cuenta, crear un avistamiento en un reporte de Ana | Ana ve «Nuevo avistamiento» y el aviso enlaza al detalle |
| AVI-06 | Filtros | Pulsar Todas, Coincidencias, Avistamientos y Actualizaciones | Cada filtro muestra solo su tipo | 
| AVI-07 | Filtro sin resultados | Filtrar por un tipo sin avisos | «No hay avisos para mostrar.» |
| AVI-08 | Sin avisos | Entrar con una cuenta nueva | «No hay avisos para mostrar.» | 
| AVI-09 | Privacidad | Comparar los avisos de Ana y de Carlos | Carlos no ve los avisos de Ana | 
| AVI-10 | Aviso sin coincidencia | Abrir un aviso que no tiene coincidencia asociada | Vuelve a `/avisos` con «Aviso marcado como leído.» | 
| AVI-11 | Error del servidor | Detener el backend y recargar | «No se pudieron consultar los avisos.» | 
| AVI-12 | Estado de carga | Red lenta y recarga | Banner y bloques grises de carga | 
| AVI-13 | Sin sesión | Abrir `/avisos` en una ventana privada | Lleva a `/login` | 
| AVI-14 | Celular | Ventana de 375 px | Los filtros quedan en dos columnas, la hora se ve debajo del texto y el loro queda al final | 
| AVI-15 | Orden | Con varios avisos | Los más recientes primero | 


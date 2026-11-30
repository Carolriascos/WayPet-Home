This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Gestión del estado de sesión con Zustand

En WayPet Home utilizamos Zustand para centralizar el estado
de sesión que necesitan diferentes componentes del frontend.

El almacén de sesión se encuentra en:

`src/stores/session-store.tsx`

### ¿Qué información administra?

- El rol del usuario autenticado (`role`).
- El número de avisos sin leer (`unreadCount`).

### ¿Por qué utilizamos Zustand?

Zustand permite compartir información entre componentes sin
tener que enviarla manualmente mediante múltiples props.

Los datos iniciales se obtienen desde el servidor de Next.js
mediante las consultas a `/auth/me` y `/notifications`.

Después, `SessionProvider` inicializa el almacén para que
los componentes cliente puedan consultar el mismo estado.

Actualmente lo utilizan:

- El encabezado, para mostrar el contador y la navegación por rol.
- La barra inferior móvil, para mostrar el contador de avisos.
- El formulario de avistamientos, para consultar el rol del usuario.

### Seguridad

Zustand no almacena contraseñas ni tokens JWT.

La autenticación y autorización se verifican en el backend
mediante JWT y las reglas de permisos de NestJS.

### Actualización de avisos

Cuando se marca un aviso como leído, se realiza una petición
PATCH al backend. Después de una respuesta exitosa, Next.js
revalida el layout para volver a consultar el contador y
sincronizar el estado compartido.

La actualización del contador con notificaciones reales
requiere una prueba funcional adicional.

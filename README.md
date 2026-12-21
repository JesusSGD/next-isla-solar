# Isla Solar (Mundo 3D)

Proyecto independiente en Next.js + Three.js (`@react-three/fiber`) con la **Isla Solar** en 3D extraída de `next-galaxy` (`/dashboard/office`), sin autenticación ni avatares de rostro: solo ingresas tu nombre para crear tu personaje y entrar a la isla.

## Qué incluye

- **Ingreso por nombre** ([app/page.tsx](app/page.tsx)): pide tu nombre y crea tu personaje directamente en la sala 3D (puedes abrir varias pestañas con distintos nombres y verlos en tiempo real).
- **Escena 3D interactiva** (`components/office/`): terreno voxel, iluminación dinámica por fase del día (`IslandLighting`, `Sky`, `SgdClock`), caminar/sentarse, saludar, bailar, cambiar color de traje, lanzar mandarinas (`Espacio`), chat y nieve.
- **Sala en tiempo real** (`app/api/office/route.ts`, `lib/office/`): sincronización por SSE (`GET /api/office`) y comandos (`POST /api/office`) en memoria.

## Uso

```bash
pnpm install
pnpm dev
```

Abre [http://localhost:3000](http://localhost:3000).

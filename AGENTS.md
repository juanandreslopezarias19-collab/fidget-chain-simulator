# Project Guidance

## User Preferences

- Estética minimalista en modo oscuro cómodo
- Uso principal desde el celular con el dedo, y también con ratón
- Piezas negras
- Sonido de clic suave y opcional

## Accepted Requirements

- Cadena articulada vertical de 3 piezas negras: hebilla plana giratoria arriba y dos eslabones en gota debajo
- Arrastrar, balancear, doblar y girar las piezas con dedo o ratón mediante física fluida y elástica
- Botón discreto para activar o desactivar un sonido de clic suave opcional
- Contador de movimientos guardado en LocalStorage
- Diseño limpio en modo oscuro cómodo para usar desde el celular

## Verified Commands

- **typecheck**: `pnpm typecheck`
- **fix**: `pnpm fix`
- **build**: `pnpm build`

## Learnings

- The fidget chain is a Verlet simulation in src/frontend/src/lib/chainPhysics.ts with 6 joint iterations; pointer-speed-scaled stiffness gives elastic drag and a natural settle.
- The chain stage must set touch-action none and user-select none on the drag surface so a finger drag never scrolls the page.
- The chain renders as a single canvas image, so browser tests must drag the stage by position rather than targeting individual links.
- The sound toggle button label switches between Activar sonido and Desactivar sonido, so tests should target it by button role and name.
- The movement counter renders zero-padded three digits (000) in the footer next to the text Movimientos.
- Biome reformats multi-line SVG desc elements onto one line; keep them inline to pass pnpm fix.

# Biblioteca Moreno

Experiencia 3D de biblioteca privada aristocrática para explorar, organizar y registrar lecturas.

## Dirección del proyecto

- **Arquitectura:** biblioteca privada de aristócrata, inspiración victoriana y clásica.
- **Atmósfera:** majestuosa, solemne y clásica.
- **Materiales:** roble oscuro, cuero, mármol, bronce y latón.
- **Exploración:** primera persona, movimiento libre en 3D.
- **Objetivo:** convertir el catálogo personal de lecturas en una experiencia inmersiva y un registro de formación intelectual.

## Estado actual — Prototipo inicial

Incluye:
- Entorno 3D navegable con cámara en primera persona.
- Sala principal con estanterías y libros seleccionables.
- Pergamino de colección con estadísticas y seis fases.
- Ficha de libro con páginas, cálculo de avance, estado y notas.
- Guardado automático local en el navegador mediante `localStorage`.
- Interfaz adaptable; en móvil, el pergamino permite consultar y editar el catálogo.

**Importante:** esta versión todavía no utiliza Django ni PostgreSQL. Los avances se guardan en el navegador donde se realizan. La sincronización entre dispositivos y el backend se implementarán en una etapa posterior.

## Arquitectura prevista

- Frontend: React + TypeScript + Vite.
- Entorno 3D: Three.js + React Three Fiber.
- Backend futuro: Django + Django REST Framework.
- Base de datos futura: PostgreSQL.
- Despliegue previsto: Render.

## Calidad visual y activos 3D

La dirección visual se desarrollará con materiales PBR y modelos GLB seleccionados, manteniendo la arquitectura actual y priorizando rendimiento.

- [Estrategia de materiales y activos 3D](docs/ASSET_PIPELINE.md)
- [Registro de licencias y atribuciones](public/assets/licenses/ASSET_CREDITS.md)

## Ejecutar localmente

```bash
npm install
npm run dev
```

Para generar la versión de producción:

```bash
npm run build
npm run preview
```

## Próximas etapas

1. Validar navegación, selección de libros y rendimiento del prototipo.
2. Mejorar la interacción física: extracción y apertura animada de volúmenes.
3. Construir las seis salas temáticas.
4. Incorporar Django, PostgreSQL y sincronización de avances.
5. Añadir controles táctiles completos y optimización móvil.
6. Desplegar en Render.

## Principios de implementación

- Primero una experiencia jugable pequeña y pulida; después ampliar el edificio.
- Priorizar rendimiento, accesibilidad y controles claros.
- Mantener los datos de lectura separados de la representación 3D.
- No sacrificar usabilidad por efectos visuales.

# Biblioteca Moreno

Experiencia interactiva de biblioteca privada aristocrática para organizar, explorar y registrar lecturas.

## Dirección del proyecto

- **Arquitectura:** biblioteca privada de aristócrata, inspiración victoriana y clásica.
- **Atmósfera:** majestuosa, solemne y clásica.
- **Materiales:** roble oscuro, cuero, mármol, bronce y latón.
- **Exploración:** primera persona, movimiento libre en 3D.
- **Objetivo:** convertir el catálogo personal de lecturas en una experiencia inmersiva y un registro persistente de formación intelectual.

## Funcionalidades previstas

1. Vestíbulo con pergamino de resumen general.
2. Exploración 3D en primera persona con controles WASD y mouse.
3. Seis salas, una por fase de formación.
4. Libros interactivos con animación de selección, extracción y apertura.
5. Ficha de cada libro: autor, fase, estado, páginas, fechas, porcentaje y notas.
6. Registro y cálculo automático del avance.
7. Panel de estadísticas y objetivo anual.
8. Persistencia de datos mediante backend y base de datos.
9. Interfaz de gestión accesible también sin recorrer el entorno 3D.
10. Diseño adaptable a escritorio y dispositivos móviles.

## Arquitectura técnica propuesta

- Frontend: React + TypeScript.
- Entorno 3D: Three.js + React Three Fiber.
- Backend: Django + Django REST Framework.
- Base de datos: PostgreSQL.
- Despliegue: Render.

## Principios de implementación

- Primero una experiencia jugable pequeña y pulida; después ampliar el edificio.
- Priorizar rendimiento, accesibilidad y controles claros.
- Mantener el catálogo y los avances en el backend, no solo en el navegador.
- Separar los datos de lectura de la representación visual 3D.
- No sacrificar usabilidad por efectos visuales.

## Primera entrega

Construir un prototipo navegable con vestíbulo, pergamino funcional, una sala y libros interactivos. Validar navegación y rendimiento antes de completar las seis salas.

## Catálogo inicial

El catálogo y sus estados se incorporarán como datos estructurados en una etapa posterior, con confirmación del propietario sobre el listado vigente.

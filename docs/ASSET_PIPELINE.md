# Biblioteca Moreno — estrategia de materiales y activos 3D

## Decisión técnica

Mantener la arquitectura actual (React 18, Three.js, React Three Fiber y Drei). No incorporar un motor nuevo ni añadir efectos de postprocesamiento como primera medida.

La mejora visual se hará sustituyendo progresivamente materiales geométricos planos por materiales PBR y reemplazando únicamente los objetos cuya silueta o detalle delate el modelado procedural. El criterio es **más realismo por cada milisegundo de renderizado**, no acumular polígonos, luces o efectos.

## Fuentes aprobadas

| Fuente | Uso | Licencia / precaución |
|---|---|---|
| [Poly Haven](https://polyhaven.com/) | Primera opción para texturas PBR, HDRI y modelos | Sus activos se publican bajo CC0. Conservar referencia del activo usado. |
| [ambientCG](https://ambientcg.com/) | Texturas PBR de madera, piedra, yeso, cuero, metal y papel | Sus activos se publican bajo CC0. |
| [Sketchfab](https://sketchfab.com/) | Muebles, candelabros, esculturas, marcos y objetos históricos | La licencia depende de cada modelo. Descargar solo si permite el uso previsto; registrar autor y licencia. |
| [BlenderKit](https://www.blenderkit.com/) | Fuente secundaria para modelos y materiales difíciles de encontrar | Revisar la licencia individual y las condiciones de redistribución. |

**Regla de licencias:** priorizar CC0. No incorporar un modelo solo porque se pueda descargar. Para cualquier activo no CC0, registrar URL, autor, licencia, fecha de descarga y atribución requerida. No subir al repositorio activos con licencia incompatible o incierta.

## Orden de intervención visual

### 1. Suelo de parquet — prioridad crítica
- Textura PBR de nogal/parquet oscuro, con variación realista entre tablones.
- Mapas: base color, normal y roughness; height solo si el resultado compensa su coste.
- Repetición y escala física calibradas para evitar vetas gigantes o patrón evidente.
- Reflexión tenue; no convertir la madera antigua en una superficie pulida como espejo.

### 2. Estanterías, molduras y carpintería — prioridad crítica
- Material de nogal oscuro con vetas discretas y variación de roughness.
- Añadir molduras, perfiles y piezas de remate con geometría real donde sean visibles.
- Evitar una única textura plana repetida sobre todas las caras.

### 3. Libros — prioridad alta
- Diferenciar cuero, tela y papel en lomos y cubiertas.
- Lomos con nervaduras, pequeños filetes metálicos y títulos legibles.
- Mantener geometría ligera; no modelar páginas individuales.
- Variar color y desgaste con una paleta coherente, sin convertir cada libro en un objeto único de alto coste.

### 4. Chimenea y mobiliario — prioridad alta
- Reemplazar progresivamente la chimenea procedural por un modelo GLB de piedra y madera tallada si se encuentra uno de calidad y licencia adecuada.
- Buscar un sillón de cuero, mesa auxiliar y objetos de lectura con siluetas históricas convincentes.
- Preferir modelos optimizados, con materiales reutilizables y sin interiores ocultos innecesarios.

### 5. Candelabros, apliques y decoración — prioridad alta
- Sustituir la estructura geométrica actual por modelos de latón/bronce con brazos curvos y detalles proporcionados.
- Añadir marcos, bustos, reloj, globos terráqueos y pequeños objetos solo después de resolver suelo, madera y mobiliario.
- No añadir luces dinámicas por cada vela; usar geometría emisiva y pocas luces reales seleccionadas.

### 6. Muros, piedra y mármol — prioridad media
- Yeso envejecido o panelado de madera en muros.
- Piedra o mármol en chimenea y elementos arquitectónicos.
- Añadir mapas de normal y roughness para romper la apariencia uniforme sin cargar la escena de geometría.

## Estructura propuesta de activos

Mantener los recursos locales dentro de `public/assets/` para evitar dependencias de CDN en tiempo de ejecución:

```text
public/
  assets/
    textures/
      wood/
      stone/
      leather/
      metal/
      fabric/
      paper/
    models/
      furniture/
      lighting/
      architecture/
      decor/
    environment/
      hdri/
    licenses/
      ASSET_CREDITS.md
```

No descargar paquetes completos. Incorporar únicamente los mapas y modelos elegidos para la escena. Evitar cargar texturas externas desde URLs en producción: los recursos locales hacen el despliegue reproducible y evitan fallos por enlaces de terceros.

## Especificación de materiales

- Usar `MeshStandardMaterial` como base PBR; reservar `MeshPhysicalMaterial` para casos donde clearcoat, transmisión u otra propiedad física tenga un beneficio visible.
- Los mapas de color deben configurarse en espacio sRGB. Los mapas normal, roughness, metalness y AO son datos y no deben tratarse como color.
- Normalizar UVs, escala y orientación de cada textura antes de integrarla.
- Reutilizar instancias de materiales y texturas; no crear una copia por cada libro o tablón.
- No usar displacement maps en grandes superficies en la primera etapa.
- Para modelos, preferir GLB/glTF 2.0 con materiales integrados.

## Presupuesto inicial de rendimiento

Estos son límites de trabajo iniciales, no mediciones actuales del proyecto:

- Texturas habituales: 1K; 2K para suelo y superficies protagonistas; 4K solo si una prueba visual demuestra que es necesario.
- Evitar HDRI de resolución extrema en tiempo real. Preparar una versión adecuada al uso y medir memoria.
- Comprimir modelos y texturas antes de incorporarlos.
- Evitar más luces con sombras; mantener un número reducido de fuentes de sombra.
- No añadir postprocesamiento hasta medir la escena base.
- Comparar antes/después en el mismo equipo y navegador: FPS estable, tiempo de carga, memoria GPU y calidad a distancia normal de cámara.
- Revisar especialmente equipos integrados y portátiles; el valor de DPR no debe elevarse para compensar materiales pobres.

## Flujo de incorporación de cada activo

1. Seleccionar un activo concreto y comprobar licencia, formato, escala y calidad.
2. Descargar solo los mapas necesarios o el GLB.
3. Registrar origen, autor, licencia y URL en `public/assets/licenses/ASSET_CREDITS.md`.
4. Reducir resolución y comprimir cuando corresponda.
5. Integrarlo en una sola zona de la biblioteca.
6. Verificar escala, UV, color, roughness, normales y comportamiento de luz.
7. Medir rendimiento antes y después.
8. Conservar el activo solo si mejora claramente la escena sin degradar la navegación.

## Herramientas de integración

- [Three.js GLTFLoader](https://threejs.org/docs/pages/GLTFLoader.html): carga de modelos glTF/GLB.
- [Drei](https://drei.docs.pmnd.rs/): utilidades existentes de React Three Fiber; reutilizar antes de añadir dependencias.
- [glTF Transform](https://gltf-transform.dev/): optimización, reducción de texturas y compresión Meshopt/KTX2.
- [gltfjsx](https://github.com/pmndrs/gltfjsx): convertir GLB en componentes React cuando sea útil para controlar materiales y partes del modelo.

No añadir estas herramientas al bundle de producción por defecto. Las herramientas de optimización deben ejecutarse en el flujo de preparación de activos; las dependencias de runtime se incorporarán solo cuando el código realmente las necesite.

## Primera colección que se debe conseguir

1. Nogal oscuro para parquet y carpintería (dos materiales distintos).
2. Cuero envejecido color burdeos y marrón.
3. Latón antiguo y bronce ligeramente patinado.
4. Piedra/mármol para chimenea.
5. Yeso envejecido para muros.
6. Un candelabro victoriano GLB.
7. Un sillón de lectura de cuero GLB.
8. Una chimenea ornamental GLB, solo si supera la calidad del modelo actual.

La primera integración debe limitarse a **parquet + nogal + cuero**. Son superficies grandes y visibles que darán el mayor salto perceptible. Después se reemplazan los objetos protagonistas.

## Referencias técnicas

- [Poly Haven — licencia CC0](https://polyhaven.com/license)
- [ambientCG — catálogo y licencia CC0](https://ambientcg.com/)
- [Three.js — GLTFLoader y extensiones soportadas](https://threejs.org/docs/pages/GLTFLoader.html)
- [glTF Transform — optimización y compresión](https://gltf-transform.dev/)
- [Drei — documentación](https://drei.docs.pmnd.rs/)

---
Estado: estrategia de activos aprobada para orientar la siguiente iteración. No se han descargado ni integrado recursos externos todavía; la escena no cambia con este documento.

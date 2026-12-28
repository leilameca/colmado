# Mi Colmadito RD · Dirección artística v1

**Para:** Leilany Morán · **Fecha:** 28 de diciembre de 2026 · **Etapa:** Puerta A
**Estado:** propuesta. Nada de este documento está aprobado todavía, salvo lo que el GDD ya marca como confirmado.

## 1. Comprensión del proyecto

Un juego web gratuito en el que atiendes un colmado de barrio en un Santiago ficticio. Atender es la acción principal: buscar productos, pesar, cobrar, devolver y decidir a quién fiarle. La administración acompaña y nunca le quita el protagonismo al local.

**Confirmado:** nombre, 2.5D isométrico, atención y administración, humor dominicano con realismo, web para computadora y celular, un jugador, sin monetización.

**Provisional:** eslogan, paleta, tipografía, RD$5,000 iniciales, precios, duración de la jornada, metas de nivel, precio de las mejoras y tecnología.

### Inconsistencias y vacíos del GDD

| Tema | Qué pasa | Propuesta |
|---|---|---|
| Personalización | La sección 4 habla de un protagonista personalizable, pero la 15 deja la personalización avanzada para la V2 | En el MVP: dos avatares, tono de piel, color de camisa y nombre del colmado |
| Meta del nivel 1 | Es RD$5,000 de patrimonio, y ya se empieza con RD$5,000 más mercancía y muebles | Tratar el nivel 1 como punto de partida. La primera meta sería el nivel 2 |
| Nombre del nivel | El juego se llama «Colmadito», pero el nivel 1 es «El ventorrillo» | Mantenerlo: llegar a «Mi colmadito» es el primer gran logro |
| Refrigeración | No se dice qué productos la necesitan | Leche: obligatoria. Refresco y agua: se venden mejor fríos |
| Quincena | No hay calendario definido | Día de juego numerado, con cobro los días 15 y 30. Acortar el mes si las pruebas lo piden |
| Lluvia | Aparece en arte y audio, pero no en los eventos del MVP | Dejarla fuera del arte del MVP |
| Salami | Está por paquete; en un colmado suele venderse por libra o por pedazo | Mantener el paquete en el MVP y valorar el corte después |
| Alojamiento | El GDD sugiere Cloudflare Pages y guardado local. Antes mencionaste GitHub, Firebase o Supabase y Vercel | Decidirlo en la Puerta C. El MVP no necesita base de datos |

## 2. Dirección artística propuesta: «Mediodía en la acera»

**Idea:** el colmado se ve como una maqueta pintada a mano, con sol de mediodía. Limpio y gastado a la vez: se nota que alguien lo cuida.

**Qué lo hace santiaguero y no un supermercado:**

- Mostrador entre el cliente y la mercancía. Nadie se sirve solo.
- Pared en dos colores con zócalo, piso de mosaico, calados y persianas.
- Alero de zinc, rótulo pintado, verja blanca y nevera de hielo en la acera.
- Azotea con tinaco, ropa tendida y varillas esperando el segundo piso.
- Dominó afuera, plátanos a la vista, sacos abiertos y la libreta sobre el mostrador.
- Letreros con doble sentido: «Hoy no fío, mañana sí».

**Reglas visuales**

| Elemento | Regla |
|---|---|
| Cámara | Diagonal 2:1 fija. Zoom de 0.8 a 1.4 |
| Escala | 1 m = 64 × 32 px en planta y 78 px de alto |
| Luz | Desde arriba a la izquierda: cara superior clara, izquierda media, derecha en sombra |
| Sombra | Morado suave `#3A2440`, nunca negro |
| Contorno | Sin línea negra; la forma se separa por color |
| Personajes | Unas tres cabezas de alto, silueta única, cara siempre visible |
| Productos | Ampliados cerca de 1.3× frente al tamaño real |
| Profundidad | El fondo del barrio usa menos detalle que el local |

**Contraste medido de la paleta** (4.5 es el mínimo recomendado para texto normal)

| Combinación | Contraste | Uso |
|---|---:|---|
| Papel sobre verde | 7.5 | Botón principal |
| Amarillo sobre verde | 4.8 | Títulos e iconos |
| Tinta sobre amarillo | 9.3 | Botón secundario |
| Tinta sobre crema | 12.6 | Texto general |
| Blanco sobre terracota | 3.8 | Solo texto grande |
| Blanco sobre azul | 3.7 | Solo texto grande |
| Amarillo sobre papel | 1.6 | **No usar para texto** |

Añado dos colores de apoyo: tinta `#2B2233` para el texto y terracota oscuro `#B8432A` para números de alerta (5.2 sobre papel).

**Tipografía candidata:** Nunito, redondeada y disponible en Google Fonts. Hay que confirmar su licencia y sus números tabulares antes de aprobarla. Las vistas previas usan Segoe UI como sustituta porque Nunito no está instalada en este equipo.

## 3. Las cinco piezas

| Pieza | SVG editable | Vista previa |
|---|---|---|
| A. Logotipo | [A_Logotipo.svg](arte/A_Logotipo.svg) | [PNG](arte/vista_previa_png/A_Logotipo.png) |
| B. Colmado | [B_Colmado.svg](arte/B_Colmado.svg) | [PNG](arte/vista_previa_png/B_Colmado.png) |
| C. Personajes | [C_Personajes.svg](arte/C_Personajes.svg) | [PNG](arte/vista_previa_png/C_Personajes.png) |
| D. Productos, mobiliario y mejoras | [D_Productos_Mobiliario_Mejoras.svg](arte/D_Productos_Mobiliario_Mejoras.svg) | [PNG](arte/vista_previa_png/D_Productos_Mobiliario_Mejoras.png) |
| E1. Pantalla en computadora | [E1_Mockup_Desktop_1440x900.svg](arte/E1_Mockup_Desktop_1440x900.svg) | [PNG](arte/vista_previa_png/E1_Mockup_Desktop_1440x900.png) |
| E2. Pantalla en celular | [E2_Mockup_Movil_390x844.svg](arte/E2_Mockup_Movil_390x844.svg) | [PNG](arte/vista_previa_png/E2_Mockup_Movil_390x844.png) |
| E3. Ocho estados clave | [E3_Estados.svg](arte/E3_Estados.svg) | [PNG](arte/vista_previa_png/E3_Estados.png) |

**Qué son:** dibujos vectoriales originales que fijan forma, color, escala y distribución.
**Qué no son:** arte final. Faltan texturas, luz más rica y los cuadros de animación. Tampoco son un archivo de Figma.

**Animaciones del MVP**

| Animación | Cuadros propuestos | Repite |
|---|---:|---|
| Esperar | 4 | Sí |
| Caminar | 8 | Sí |
| Saludar | 6 | No |
| Pagar | 6 | No |
| Reaccionar: contento, impaciente, sorpresa | 4 cada una | No |

Con «reducir movimiento» activado, quedan la pose fija y el cambio de cara.

## 4. Especificación de Figma

### Cómo llevar las láminas a Figma

1. Crea el archivo «Mi Colmadito RD — Game Design».
2. Arrastra cada SVG a su página. Las piezas principales vienen en grupos con nombre, como `Mostrador` o `Nevera_nivel1`.
3. Revisa textos, sombreados y piezas inclinadas: **la importación en Figma no se ha probado**.
4. Rehaz botones, paneles y barras como componentes con auto layout. El SVG no los trae.

### Las 16 páginas

| Pág. | Contenido | Marcos principales | Auto layout |
|---|---|---|---|
| 00 | Portada y visión | 1600×1000 | No |
| 01 | Logotipo | Lámina A | No |
| 02 | Sistema de diseño | Colores, texto, componentes, estados | Sí |
| 03 | Personajes | Lámina C, un marco por personaje | No |
| 04 | Escenario | Lámina B, día, noche y apagón | No |
| 05 | Productos y mobiliario | Lámina D, un componente por objeto | No |
| 06 | Menú y personalización | 1440×900 y 390×844 | Sí |
| 07 | Pantalla principal | E1 y E2 | Solo interfaz |
| 08 | Pedido y caja | Selección, pesaje, pago, devuelta, error, éxito | Sí |
| 09 | Inventario y suplidores | Lista, reposición, oferta, confirmación | Sí |
| 10 | Libreta del fiado | Lista, historial, aceptar, rechazar, parcial | Sí |
| 11 | Finanzas y cierre | Resumen y detalle | Sí |
| 12 | Mejoras | Vista previa, requisitos, compra | Sí |
| 13 | Celular | 390×844 y prueba a 360 de ancho | Sí |
| 14 | Prototipo | Flujo de una jornada | Usa los anteriores |
| 15 | Especificaciones | Medidas, nombres, exportación, licencias | Sí |

### Variables y estilos

- **Color:** `marca/verde`, `marca/amarillo`, `marca/terracota`, `marca/azul`, `superficie/crema`, `superficie/papel`, `texto/tinta`, `texto/alerta`, `entorno/madera`.
- **Modos:** día, noche y apagón, aplicados al escenario y no a los paneles.
- **Espacio:** 4, 8, 12, 16, 24 y 32.
- **Esquinas:** 12 para filas, 16 para tarjetas, 22 para paneles.
- **Texto:** título 30, encabezado 20, número clave 25, cuerpo 15–16, apoyo 13. Mínimo en celular: 12.5.

### Componentes y variantes

| Componente | Variantes |
|---|---|
| Botón | Principal, secundario, neutro × normal, foco, presionado, deshabilitado, cargando |
| Barra superior | Computadora, celular |
| Fila de producto | Normal, seleccionada, sin stock, por libra |
| Burbuja de pedido | 1 a 4 productos, impaciente |
| Paciencia | Tranquilo, inquieto, impaciente (color, cara y texto) |
| Moneda y billete | Valor × normal, elegida |
| Aviso | Error, falta de stock, éxito, información, apagón |
| Panel | Lateral en computadora, inferior en celular |
| Botón de menú | Normal, activo, con aviso |

Área táctil mínima: 44×44 px. Los botones principales miden entre 48 y 58 px de alto.

### Exportación de arte

- **Formato:** SVG para interfaz y logotipo. PNG con transparencia a 1× y 2× para escenario, productos y personajes.
- **Punto de apoyo:** centro de la base, igual en todos los cuadros de una animación.
- **Nombres:** `tipo_nombre_variante_estado_cuadro`, por ejemplo `pj_milagros_34_caminar_03`.
- **Separación:** el texto de la interfaz nunca se exporta dentro de la imagen. Los rótulos del local van en su propia capa.

### Prototipo clicable (solo tras tu aprobación)

Menú → nombre del colmado → abrir → pedido de Doña Milagros → elegir productos → pesar arroz → cobrar RD$165 → devolver RD$35 → José pide fiado → aceptar, rechazar o parcial → falta de refresco → apagón → reponer → cierre → ver una mejora.

Se arma con enlaces entre marcos, *Smart Animate* para el panel y superposiciones para pausa y avisos. Las decisiones llevan a marcos distintos con números ya escritos: el prototipo no calcula.

### Indicaciones para un generador de imágenes

Sirven para probar acabados más ricos usando estas láminas como referencia.

**Base para todas:**
> Original stylized 2.5D isometric game art, fixed 2:1 dimetric camera, soft rounded volumes, warm midday tropical light from upper left, soft purple shadows, no black outlines, hand-painted matte materials, palette #245C43 #F4C34F #D85C3D #F6E8CE #468EAD #865638. No text, no logos, no real brands, no watermark.

- **Colmado:** Small Dominican neighborhood corner store, cutaway interior, wooden counter separating customers from shelves, old fridge with light rust, manual scale, open sacks of rice and beans, patterned cement tile floor, two-tone painted walls, breeze blocks, zinc awning.
- **Personaje:** Full-body character, about three heads tall, [description], front view and three-quarter view, neutral pose, plain background, friendly and dignified, not a caricature.
- **Producto:** Single [product], fictional blank label, centered, transparent background, readable at 32 px.

### Procedencia de los recursos

| Recurso | Origen | Restricción |
|---|---|---|
| Láminas A–E, letras del logotipo e iconos | Dibujados con código por Claude (IA) para este proyecto | Declarar el uso de IA donde se exija |
| Segoe UI en las vistas PNG | Fuente del sistema Windows | Solo vista previa. No incluirla en el juego |
| «La Yola», «Bien fría» y demás marcas | Nombres inventados | Falta buscar si ya existen como marca |

## 5. Riesgos y decisiones

| Riesgo | Cómo se controla |
|---|---|
| El arte final se aleja de estas láminas | Terminar primero una escena pequeña (mostrador, Milagros y tres productos) y usarla de patrón |
| Demasiadas animaciones para el calendario | Una sola estructura corporal y cinco animaciones comunes |
| La caja o la fila tapan caras | Reservar esa zona libre y girar al cliente a 3/4 |
| En celular el local se ve pequeño | Acercar al mostrador y dejar mover la cámara |
| El humor cae en estereotipo | Tu revisión de textos y trajes. La confianza de pago nunca se liga al aspecto |
| Los rolos de Maritza o los letreros no gustan | Son piezas separadas, fáciles de cambiar |
| Los precios de la escena no coinciden con el catálogo | Tomarlos siempre de la misma lista |

**Defectos conocidos de esta versión:** un poste del alero tapa parte de la pizarra en la fachada; en el celular la fila se corta por la izquierda; y la vista de noche completa aún no está dibujada, solo el apagón.

## 6. Lista de aprobación (Puerta A)

- [ ] Logotipo
- [ ] Paleta y tipografía candidata
- [ ] Fachada e interior
- [ ] Personajes
- [ ] Productos, mobiliario y mejoras
- [ ] Pantalla en computadora y celular
- [ ] Estados clave

El trabajo se detiene aquí. Con la Puerta A aprobada, el siguiente paso es el prototipo en Figma (Puerta B). No se programa nada hasta tu autorización expresa.

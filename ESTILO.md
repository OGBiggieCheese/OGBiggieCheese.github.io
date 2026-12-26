# Estilo de Silver Palace

Notas tomadas del video de referencia (https://www.youtube.com/watch?v=aD3yeBNR-qw) y de las capturas de Manuel. Leer antes de armar una sección nueva.

## Pantallas del video

| Minuto | Pantalla | Idea central |
|---|---|---|
| 0:00 | Inicio | Eclipse con raíces de luz. En bucle, las raíces pasan de blanco a dorado con espirales, y abajo un castillo plateado se arma y se deshace en partículas |
| 4:05 | Menú | Figura de espaldas, panel dorado, piso claro con bruma |
| 9:50 | Detective Talents | Semicírculo como un reloj solar: siete medallones sobre el arco, collage y silueta negra en el centro, dos placas abajo |
| 14:58 | City Affairs | Tablero de ajedrez sobre una ciudad en silueta; tres emblemas flotantes hechos con piezas rotas; piezas desenfocadas en primer plano |
| 20:27 | Equestrian Skills | Papel plateado y flor gigante (referencia de Trayectoria) |
| 26:10 | Truthfinder's Warrant | Calendario de casilleros blancos y azules, y una ilustración en un marco dorado deformado que va rotando |
| 31:29 | Memory Vault | Figura diminuta de la que nace un árbol de luz; en cada rama, un panel irregular en relieve blanco y dorado |
| 36:34 | Achievements | El eclipse del inicio, ciudad en línea fina y cinco losas de piedra talladas con su porcentaje |

## Reglas que se repiten

1. **Una metáfora por pantalla.** No hay listas ni tarjetas: hay un reloj, un tablero, un árbol. El contenido se cuelga de ese objeto.
2. **Collage.** Se mezclan grabado, foto en grises, pintura al óleo, línea técnica y píxeles cuadrados. Los bordes son rotos o rectos, nunca redondeados.
3. **Casi todo azul noche, negro y plata.** El dorado se reserva para lo activo, los íconos de la barra y un acento. Un solo punto de color vivo por pantalla.
4. **Luz desde abajo:** piso claro o bruma blanca, y arriba oscuro. La excepción es la pantalla plateada.
5. **Profundidad en tres planos:** adelante algo desenfocado y oscuro, al medio lo que se toca, atrás la ciudad en silueta.
6. **Figura humana chica** que da escala y ancla el centro.
7. **Rótulos cortos** en serif blanca sobre una franja oscura o azul que se desvanece a los costados. Detrás puede ir la misma palabra en cursiva grande y tenue. Los números son grandes, finos y dorados.
8. **Adornos de relleno:** alfabeto inventado, líneas finísimas, cuadraditos en escalera, flores de ocho pétalos, espirales.
9. **Barra fija:** ícono y nombre a la izquierda, pestañas al centro solo si hay subsecciones, casa y estrella de cierre a la derecha.
10. **Detalle:** no se abre una ventana; un costado se oscurece y el texto va directo sobre la escena.

## Movimiento

- **Las entradas son por construcción.** Detective Talents, en 1,4 s: negro con la silueta sola (0 s), tinta que se expande desde ella y va revelando el collage (0,2 a 0,6 s), un arco de luz que traza el semicírculo (0,6 a 0,9 s), líneas que giran como agujas, y los medallones que aparecen uno por uno siguiendo el arco (1 a 1,4 s).
- **Orden fijo:** centro, fondo, estructura, elementos, textos.
- **La entrada a Equestrian Skills** (grabación de Manuel) es de la misma familia: brochazos, anillo de luz, pétalos, nodos.
- **En reposo casi no se mueve nada:** partículas, tela o pelo, algún brillo. La animación grande queda para la entrada.
- Los fundidos entre pantallas del video son del montaje, no del juego. No copiarlos.

## Cómo está aplicado

- **Inicio: título.** Ciclo de 34 s: raíces doradas, después blancas, y ahí se arma y se deshace el castillo de partículas mientras la ciudad se apaga (`src/scene/castle.ts`).
- **Ciudad de la portada** (`paintCity` en `src/scene/title.ts`): paredes, tejados, cúpulas y ventanas van a brochazos que siguen su forma, con bordes a pulso. El azar del diseño y el del pincel van separados: retocar la pintura no mueve los edificios.
- **Los motivos del juego se quedan:** alfabeto inventado, espirales, cuadraditos y flores son decisión de Manuel, no relleno. No sacarlos aunque parezcan adorno.
- **Idiomas** (`src/i18n.ts`): todo texto visible, también los `aria-label`, va como `tr('español', 'inglés')` en el mismo lugar donde se usa. `?lang=en` abre la página en inglés. El CV sigue en español y el enlace lo avisa.
- **Capa del contacto** (`src/components/cape.ts`): unos 1.800 brochazos fijos en la tela, que ondean con ella. Lomo del pliegue claro, hueco oscuro. Los tonos quedan bajos para que el texto se lea.
- **De la portada al menú.** La cámara baja y atraviesa un banco de nubes al óleo (`src/scene/bank.ts`): dorado arriba por el eclipse, rosa abajo por la arena. A mitad del viaje tapa toda la pantalla, y al salir el menú ya está entero: sin fundidos ni tarjetas que entran de a una.
- **Menú.** Cada sección es una miniatura de su página (`src/scene/tiles.ts`) y tiene un color (`color` en `src/data/portfolio.ts`). Al señalarla, el hechizo de Megumin toma ese color, la aguja la apunta y el disco muestra su número. El disco es un planisferio pintado del cielo del sur, con las estrellas en su lugar real (`src/scene/southSky.ts`): gira como gira el cielo, en el sentido del reloj. Contacto va aparte, en una fila fina. El cielo usa pocos motivos y agrupados; la luz del piso queda en el centro y las plantas son asimétricas (`src/scene/garden.ts`).
- **Perfil: Hunter's Card.** Tarjeta y plano de la ciudad; el texto va en la esquina oscurecida. La sombra del texto no puede apagar los rótulos del plano. Cada dato aparece una sola vez y con su nombre; los enlaces son palabras subrayadas, no botones redondos.
- **Habilidades: Detective Talents.** Un medallón por grupo y una aguja que señala uno: solo ese muestra sus tecnologías (en el celular se ven todas); el destello sale del bastón. Silueta en el centro, entrada de tinta y arco. Nada queda quieto: adentro gira una rueda pintada que pasa del día a la noche en 110 s, afuera corre el viento, las estrellas giran y la silueta usa el video del menú (`src/scene/dialSky.ts`, `src/components/Shade.tsx`). Proyectos se mueve igual, pero solo detrás del árbol y recién cuando terminó la entrada (`src/scene/hallSky.ts`): el árbol y su entrada no se tocan (`src/components/SkillsPage.tsx`, `src/scene/dial.ts`).
- **Proyectos: Memory Vault.** Árbol de luz y un panel en relieve por proyecto. Entra con grietas de luz que bajan hasta el pie del árbol (`src/components/shatterWipe.ts`) (`src/components/ProjectsPage.tsx`, `src/scene/vault.ts`).
- **Trayectoria: árbol de habilidades.** El camino nace en un brote y termina en el corazón de la flor («Hoy»), que se abre a medida que uno llega. Los años están marcados en el papel y en la línea de abajo, que sirve para saltar. Dorado solo para los primeros puestos, «Hoy» y lo elegido; un aro a medio trazar marca lo que sigue en curso. Los hitos son discos de papel pintado y recortado (`src/scene/cutout.ts`), sin brillo ni degradado (`src/components/TrailPage.tsx`, `src/scene/silver.ts`).
- **Detalle.** Habilidades, Proyectos y Trayectoria comparten `src/components/SidePanel.tsx`.

Las portadas en gris recuperan el color al señalarlas o abrirlas. Para sumar una portada, agregar `cover` en `src/data/proyectos.ts`.

## Lo que une a todas las pantallas

- **Óleo** (`src/scene/oil.ts`): todos los fondos se pintan con pinceladas cargadas que siguen una corriente, a la manera de Van Gogh. La dirección siempre sale de algo dibujado: los surcos de cada manzana en Perfil, el giro del reloj en Habilidades, la copa del árbol en Proyectos, el largo del pétalo en Trayectoria, las dunas en el Menú. Las estrellas con halo van pocas y nunca detrás de un texto.
- **Aire** (`src/components/Air.tsx`): solo donde sale de algo dibujado ahí: los trazos de la bóveda en Proyectos y los pétalos de la flor en Trayectoria. Publica `--mx` y `--my` para el paralaje de las figuras.
- **Sonido** (`src/sound.ts`): caja de música y efectos hechos con Web Audio, sin archivos. Arranca apagado y recuerda la elección.
- **El contacto** (`src/components/Contact.tsx`): va escrito sobre la capa de Megumin, con el correo como protagonista. Sin tarjeta, íconos ni botones. Cualquier enlace `mailto:` lo abre; también está en la barra y en el panel de «Hoy».
- **Saltos exactos:** `#proyectos/<id>` abre ese proyecto. Lo usan «Lo usé en» (Habilidades) y Cattus Manga (Trayectoria).
- **Todo el texto va en serif**, también rótulos y botones. El cursor es una punta de aguja dorada (`src/extras.scss`).
- **Al publicar:** poner la dirección en `VITE_SITE_URL` (`.env`) para que se vea `public/og.jpg` al compartir.

## Que no parezca hecho con plantilla

- **Una transición es un objeto, no un efecto.** A Perfil se entra desplegando un plano (`unfoldWipe.ts`), y ese mismo plano queda de fondo (`src/scene/mapSheet.ts`). Al menú se vuelve con las mismas nubes de la portada, que caen desde arriba (`cloudWipe.ts`). Mientras se arma la página nueva tiene que quedar algo dibujado a la vista (la pintura, el plano), nunca un color liso.
- Nada de estrellitas de adorno, violeta, degradados en las letras ni rebotes al final de una animación (los paneles del árbol son la excepción).
- Los subtítulos dicen un dato («3 webs, 3 herramientas y 2 videojuegos»), no una frase que sirva para cualquier portfolio.
- Nada de números que suben desde cero, motas sueltas, luces desenfocadas ni listas que aparecen a intervalos iguales.
- Si algo se mueve, tiene que venir de algún lado: del pliegue, del viento, de la flor.

## Rendimiento

- Lo que se mueve siempre va en un lienzo con tope de cuadros (`TICK` en `src/scene/brush.ts`), no en muchos elementos animados con CSS.
- Megumin se redibuja solo cuando el video cambia de cuadro (24 por segundo).
- Las variables que cambian con el mouse se ponen en el elemento que las usa y no se heredan (`data-parallax`), nunca en la página entera.
- La portada pinta primero lo que se ve; el resto va de a uno (`later` en `Scene.tsx`). Lo que queda fuera de la pantalla se oculta y se pausa.
- Evitar `shadowBlur` y `filter: blur` a pantalla completa: el desenfoque se hace una vez y se guarda.

## Premios, objetos y bandada

- **Premios** (`Awards.tsx`, `scene/stone.ts`, `scene/hall.ts`): cada podio es una losa tallada. El motivo se dibuja como mapa de alturas y la luz se calcula encima; para un premio nuevo se agrega un motivo en `stone.ts` y su entrada en `data/perfil.ts`. Se abre desde Perfil y desde los hitos premiados de Trayectoria; no es una sección del menú.
- **Objetos de Proyectos** (`Relic.tsx`): cada panel lleva un objeto que rompe el marco y cuenta qué hace el proyecto. Se pintan al óleo en `herramientas/reliquias.ts` (abrir `/herramientas/reliquias.html` con `npm run dev`) y se guardan en `src/assets/reliquias`. Nada de íconos con contorno grueso ni objetos de catálogo; no flotan en bucle.
- **Objetos de los medallones** (`Piece.tsx`): Habilidades y Trayectoria no usan íconos de línea. Cada medallón es un disco de papel (`scene/cutout.ts`) con un objeto pintado que se sale del borde y cuenta de qué trata: el timbre del mostrador es Servidor, el cronómetro es la jam de tema «Speed». Se pintan en `herramientas/medallones.ts` (`/herramientas/medallones.html`) y se guardan en `src/assets/medallones`; las herramientas comparten `taller.ts`. Al señalarlo se levanta de costado, sin agrandarse.
- **Menú pintado** (`scene/gilt.ts`): el título va a pinceladas de oro, sin degradado, y al señalar una tarjeta un pincel pinta su marco. Nada de resplandores ni destellos.
- **Bandada del menú** (`scene/birds.ts`): cruza en fila detrás del disco, descansa y vuelve. Plateada, porque en negro se pierde contra el azul.
- **Piso y horizonte del menú**: vetas de tinta que se afinan en las puntas y rosa cálido solo cerca del horizonte.

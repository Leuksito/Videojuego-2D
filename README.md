# La Última Guardia del Faro

Aventura narrativa en el navegador. Eres el nuevo farero de una isla azotada por la niebla;
durante tres días investigas, hablas con los isleños y decides en quién confiar.
Hay 3 finales (2 de victoria, 1 de derrota). Duración estimada: 6-8 minutos.

## Cómo ejecutarlo
Los datos del juego están en archivos JSON que se cargan con `fetch`, así que **hay que abrirlo con un servidor local**
(abrir `index.html` con doble clic no funciona por la política CORS de los navegadores):

- VS Code: extensión **Live Server** → clic derecho en `index.html` → *Open with Live Server*.
- O desde la carpeta del proyecto: `python -m http.server 8000` y abrir http://localhost:8000.

## Controles
- Ratón: clic en lugares del mapa y en las opciones de diálogo.
- Clic / Espacio / Enter: avanzar o completar el texto.
- Teclas 1, 2, 3: elegir opción o lugar. I: inventario. ESC: pausa. M: silenciar música.

## Tecnología
HTML5, CSS3 y JavaScript vanilla (DOM). Sin librerías, motores externos ni 3D.

## Estructura de carpetas
```
/data/          JSON con datos estáticos: config, backgrounds, places, items, dialogues, endings
/resources/     images/ y audio/ (vacías: arte con CSS/emojis y sonido generado por código)
/scripts/
  app.js        clase App: cerebro principal que une todos los controladores
  types/        tipos base: Item, Place, DialogueOption, DialogueNode, Ending, Inventory, Player
  controllers/  Data, Time, Audio, Typewriter, Screen, Hud, Dialogue, Map, Ending, Input
/styles/        style.css
/index.html
```

## Finales
- **El faro sigue encendido** (victoria): Pistas ≥ 4, Confianza ≥ 5 y Cordura ≥ 4.
- **Guardián eterno** (victoria parcial): Pistas ≥ 4 sin cumplir lo anterior.
- **La niebla gana** (derrota): Pistas < 4 al acabar el día 3, o Cordura = 0 en cualquier momento.

## Créditos y assets
- Arte: degradados CSS y emojis del sistema (sin assets externos).
- Audio: generado en tiempo real con la Web Audio API.
- Si añades assets de itch.io, Kenney u OpenGameArt, guárdalos en `/resources/` y acredítalos aquí (autor, URL y licencia).

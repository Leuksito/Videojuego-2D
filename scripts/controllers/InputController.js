/** Translates keyboard input into game actions. */
class InputController {
  constructor(app) {
    this.app = app;
    document.addEventListener('keydown', event => this.onKeyDown(event));
  }

  onKeyDown(event) {
    const app = this.app;
    if (!app.ready) return;
    const key = event.key.toLowerCase();
    if (key === 'escape') return app.handleEscape();
    if (key === 'm') return app.toggleMute();
    const activate = key === ' ' || key === 'enter';
    if (activate && event.target?.closest?.('.symbol-lock button')) {
      if (app.paused || app.screens.isOverlayOpen('inventory')) event.preventDefault();
      return;
    }
    if (app.paused) return;
    if (key === 'i') return app.toggleInventory();
    if (app.screens.isOverlayOpen('inventory')) return;
    const digit = parseInt(key, 10);
    if (app.screens.current === 'scene') {
      if (activate) { event.preventDefault(); app.dialogue.advance(); }
      else if (digit >= 1 && digit <= 3) app.dialogue.choose(digit - 1);
    } else if (app.screens.current === 'map' && digit >= 1 && digit <= 3) {
      app.visitPlace(app.map.placeIds[digit - 1]);
    }
  }
}

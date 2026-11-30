/** Handles screens, overlays, scene backgrounds and fade transitions. */
class ScreenController {
  constructor(backgrounds) {
    this.backgrounds = backgrounds;
    this.current = 'menu';
    this.fading = false;
    this.background = document.getElementById('bg');
    this.silhouette = document.getElementById('silhouette');
    this.fadeLayer = document.getElementById('fade');
    this.hudElement = document.getElementById('hud');
  }

  show(name) {
    document.querySelectorAll('.screen').forEach(el => el.classList.remove('on'));
    document.getElementById(name).classList.add('on');
    this.current = name;
    this.hudElement.classList.toggle('on', name === 'scene' || name === 'map');
  }

  setBackground(key) {
    this.background.style.background = this.backgrounds.gradients[key] || this.backgrounds.gradients.sea;
    this.silhouette.textContent = this.backgrounds.silhouettes[key] || '';
  }

  setOverlay(id, visible) { document.getElementById(id).classList.toggle('on', visible); }

  isOverlayOpen(id) { return document.getElementById(id).classList.contains('on'); }

  /** Fades to black, runs the callback, then fades back in. */
  fade(callback) {
    this.fading = true;
    this.fadeLayer.classList.add('on');
    setTimeout(() => {
      callback();
      setTimeout(() => {
        this.fadeLayer.classList.remove('on');
        this.fading = false;
      }, 80);
    }, 600);
  }
}

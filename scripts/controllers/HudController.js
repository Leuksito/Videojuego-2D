/** Heads-up display: sanity bar, day, daylight hours and hint toasts. */
class HudController {
  constructor(config) {
    this.config = config;
    this.sanityBar = document.getElementById('sanity-bar');
    this.day = document.getElementById('hud-day');
    this.light = document.getElementById('hud-light');
    this.toastElement = document.getElementById('toast');
    this.toastTimer = null;
  }

  update(player, time) {
    this.sanityBar.firstElementChild.style.width = (player.sanity / this.config.maxSanity * 100) + '%';
    this.sanityBar.classList.toggle('low', player.sanity <= 3);
    this.day.textContent = 'Día ' + time.day + ' de ' + this.config.maxDays;
    this.light.textContent = '●'.repeat(time.light) + '○'.repeat(this.config.lightPerDay - time.light);
  }

  toast(message) {
    this.toastElement.textContent = message;
    this.toastElement.classList.add('on');
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => this.toastElement.classList.remove('on'), 2600);
  }
}

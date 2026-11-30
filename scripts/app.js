/** Main class: loads the data, creates every controller and drives the game flow. */
class App {
  constructor() {
    this.ready = false;
    this.paused = false;
    this.data = new DataController();
    this.audio = new AudioController();
  }

  async init() {
    this.bindMenuButtons();
    try {
      await this.data.load();
    } catch (error) {
      document.getElementById('load-error').textContent =
        'No se pudieron cargar los datos. Abre el juego con un servidor local (por ejemplo, la extensión Live Server de VS Code).';
      return;
    }
    this.createControllers();
    this.bindGameButtons();
    this.screens.setBackground('sea');
    this.ready = true;
    document.getElementById('btn-play').disabled = false;
  }

  createControllers() {
    const config = this.data.config;
    this.player = new Player(config);
    this.time = new TimeController(config);
    this.screens = new ScreenController(this.data.backgrounds);
    this.hud = new HudController(config);
    this.dialogue = new DialogueController(
      { data: this.data, player: this.player, time: this.time, audio: this.audio, hud: this.hud, screens: this.screens },
      {
        onShowMap: () => this.showMap(),
        onVisitEnd: () => this.finishVisit(),
        onSanityDepleted: () => this.screens.fade(() => this.finishGame())
      });
    this.map = new MapController(this.data, this.time, placeId => this.visitPlace(placeId));
    this.endings = new EndingController(this.data, () => this.returnToMenu());
    this.input = new InputController(this);
  }

  bindMenuButtons() {
    const on = (id, handler) => document.getElementById(id).addEventListener('click', handler);
    on('btn-play', () => this.start());
    on('btn-credits', () => document.getElementById('credits').classList.add('on'));
    on('btn-credits-close', () => document.getElementById('credits').classList.remove('on'));
    document.addEventListener('pointerdown', () => this.audio.init(), { once: true });
  }

  bindGameButtons() {
    const on = (id, handler) => document.getElementById(id).addEventListener('click', handler);
    on('btn-resume', () => this.setPaused(false));
    on('btn-mute', () => this.toggleMute());
    on('btn-quit', () => { this.setPaused(false); this.screens.setOverlay('inventory', false); this.returnToMenu(); });
    on('btn-inventory', () => this.toggleInventory());
    on('btn-inventory-close', () => this.toggleInventory(false));
    on('btn-rest', () => this.rest());
    on('dialogue-box', () => this.dialogue.advance());
    ['volume-menu', 'volume-pause'].forEach(id => {
      document.getElementById(id).addEventListener('input', event => {
        this.audio.setVolume(event.target.value);
        document.getElementById('volume-menu').value = event.target.value;
        document.getElementById('volume-pause').value = event.target.value;
      });
    });
  }

  start() {
    this.audio.init();
    this.player.reset();
    this.time.reset();
    this.screens.fade(() => this.dialogue.play('intro1'));
  }

  showMap() {
    this.screens.show('map');
    this.screens.setBackground('sea');
    this.hud.update(this.player, this.time);
    this.map.render();
  }

  visitPlace(placeId) {
    if (this.paused || this.screens.fading || this.screens.current !== 'map' || !this.time.canVisit(placeId)) return;
    this.time.visit(placeId);
    this.screens.fade(() => this.dialogue.play(this.data.getEntryNodeId(this.time.day, placeId)));
  }

  rest() {
    if (this.paused || this.screens.fading || this.screens.current !== 'map') return;
    this.player.changeSanity(1);
    this.player.addLog(this.time.day, 'Descansaste antes de que acabara el día.');
    this.hud.toast('Descansas. Recuperas algo de calma.');
    this.time.spend(this.data.config.lightPerDay);
    this.finishVisit();
  }

  finishVisit() {
    this.screens.fade(() => {
      if (this.time.isDayOver()) this.advanceDay();
      else this.showMap();
    });
  }

  advanceDay() {
    if (this.time.nextDay()) this.dialogue.playNode(this.data.createDayTransition(this.time.day));
    else this.finishGame();
  }

  finishGame() {
    const ending = this.endings.render(this.player);
    this.screens.show('ending');
    this.screens.setBackground(ending.background);
    this.audio.playEffect(ending.sound);
  }

  returnToMenu() {
    this.screens.fade(() => {
      this.player.reset();
      this.time.reset();
      this.screens.show('menu');
      this.screens.setBackground('sea');
    });
  }

  handleEscape() {
    if (this.screens.isOverlayOpen('inventory')) this.toggleInventory(false);
    else if (document.getElementById('credits').classList.contains('on')) document.getElementById('credits').classList.remove('on');
    else this.setPaused(!this.paused);
  }

  setPaused(value) {
    if (this.screens.current === 'menu' || this.screens.current === 'ending') return;
    this.paused = value;
    this.screens.setOverlay('pause', value);
  }

  toggleMute() {
    const muted = this.audio.toggleMute();
    document.getElementById('btn-mute').textContent = (muted ? 'Activar' : 'Silenciar') + ' música (M)';
  }

  toggleInventory(force) {
    if (this.screens.current !== 'scene' && this.screens.current !== 'map') return;
    const open = force === undefined ? !this.screens.isOverlayOpen('inventory') : force;
    if (open) {
      const items = this.player.inventory.itemIds.map(id => this.data.getItem(id));
      document.getElementById('inventory-list').innerHTML = items.length
        ? items.map(i => '<div class="item"><b>' + i.name + '</b><br>' + i.description + '</div>').join('')
        : '<p>Aún no llevas nada encima.</p>';
    }
    this.screens.setOverlay('inventory', open);
  }
}

window.addEventListener('DOMContentLoaded', () => new App().init());

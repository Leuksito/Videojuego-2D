/** Plays dialogue nodes, renders options and applies their consequences. */
class DialogueController {
  /**
   * @param {object} deps - data, player, time, audio, hud, screens
   * @param {object} handlers - onShowMap, onVisitEnd, onSanityDepleted
   */
  constructor({ data, player, time, audio, hud, screens }, handlers) {
    this.data = data;
    this.player = player;
    this.time = time;
    this.audio = audio;
    this.hud = hud;
    this.screens = screens;
    this.handlers = handlers;
    this.currentOptions = [];
    this.speaker = document.getElementById('speaker');
    this.portrait = document.getElementById('portrait');
    this.optionsContainer = document.getElementById('options');
    this.typewriter = new TypewriterController(document.getElementById('dialogue-text'), audio);
  }

  play(nodeId) { this.playNode(this.data.getNode(nodeId)); }

  playNode(node) {
    this.currentOptions = [];
    this.optionsContainer.innerHTML = '';
    this.screens.show('scene');
    this.screens.setBackground(node.background);
    this.speaker.textContent = node.speaker;
    this.portrait.textContent = node.portrait;
    this.hud.update(this.player, this.time);
    this.typewriter.start(node.text, () => this.showOptions(node));
  }

  showOptions(node) {
    this.currentOptions = node.getAvailableOptions(this.player.inventory);
    this.optionsContainer.innerHTML = '';
    this.currentOptions.forEach((option, index) => {
      const button = document.createElement('button');
      button.className = 'option' + (this.currentOptions.length === 1 ? ' single' : '');
      button.innerHTML = '<b>' + (index + 1) + '</b>' + (option.requires ? '★ ' : '') + option.text;
      button.addEventListener('click', () => this.choose(index));
      this.optionsContainer.appendChild(button);
    });
  }

  /** Space/Enter/click: finish the text, or continue when there is a single option. */
  advance() {
    if (this.typewriter.isTyping) this.typewriter.skip();
    else if (this.currentOptions.length === 1) this.choose(0);
  }

  choose(index) {
    const option = this.currentOptions[index];
    if (!option || this.typewriter.isTyping) return;
    this.currentOptions = [];
    this.optionsContainer.innerHTML = '';
    const result = this.player.applyOption(option);
    this.time.spend(option.hours);
    if (option.log) this.player.addLog(this.time.day, option.log);
    if (result.itemGained) this.hud.toast('Obtienes: ' + this.data.getItem(result.itemGained).name);
    else if (result.hiddenChanged) this.hud.toast('Algo ha cambiado…');
    this.hud.update(this.player, this.time);
    this.audio.playEffect(option.sanity < 0 ? 'bad' : 'ok');
    this.route(option);
  }

  route(option) {
    if (this.player.isInsane()) this.handlers.onSanityDepleted();
    else if (option.next === '@map') this.handlers.onShowMap();
    else if (option.next) this.play(option.next);
    else this.handlers.onVisitEnd();
  }
}

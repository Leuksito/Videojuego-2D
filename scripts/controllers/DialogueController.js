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
    if (node.lock) {
      this.showLock(node.lock);
      return;
    }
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

  showLock(lock) {
    const positions = lock.wheels.map(() => 0);
    const panel = document.createElement('div');
    panel.className = 'symbol-lock';
    panel.innerHTML = `
      <div class="symbol-lock-wheels" role="group" aria-label="Discos de la trampilla"></div>
      <p class="symbol-lock-status" role="status"></p>
      <div class="symbol-lock-actions">
        <button type="button" class="btn symbol-lock-back">Volver</button>
        <button type="button" class="btn primary symbol-lock-submit">Probar combinación</button>
      </div>
    `;
    const wheels = panel.querySelector('.symbol-lock-wheels');
    const status = panel.querySelector('.symbol-lock-status');
    lock.wheels.forEach((symbols, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'option symbol-lock-wheel';
      const icon = document.createElement('span');
      icon.setAttribute('aria-hidden', 'true');
      const label = document.createElement('span');
      button.append(icon, label);
      const showSymbol = () => {
        const symbol = symbols[positions[index]];
        icon.className = 'symbol-lock-icon' + (symbol.className ? ' ' + symbol.className : '');
        icon.textContent = symbol.icon;
        label.textContent = symbol.label;
        button.setAttribute('aria-label', 'Girar disco ' + (index + 1) + '. Símbolo actual, ' + symbol.label);
      };
      button.addEventListener('click', () => {
        positions[index] = (positions[index] + 1) % symbols.length;
        status.textContent = '';
        showSymbol();
      });
      showSymbol();
      wheels.appendChild(button);
    });
    panel.querySelector('.symbol-lock-back').addEventListener('click', () => this.play(lock.back));
    panel.querySelector('.symbol-lock-submit').addEventListener('click', () => {
      if (positions.every((position, index) => position === lock.solution[index])) {
        this.audio.playEffect('ok');
        this.play(lock.next);
      } else {
        status.textContent = 'La trampilla sigue cerrada. Prueba otra combinación.';
        this.audio.playEffect('bad');
      }
    });
    this.optionsContainer.appendChild(panel);
    if (!this.screens.isOverlayOpen('pause') && !this.screens.isOverlayOpen('inventory')) {
      wheels.firstElementChild.focus();
    }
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

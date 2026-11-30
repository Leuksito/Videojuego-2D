/** The player: sanity (visible), trust and clues (hidden), inventory and decision log. */
class Player {
  constructor(config) {
    this.config = config;
    this.inventory = new Inventory();
    this.reset();
  }

  reset() {
    this.sanity = this.config.startSanity;
    this.trust = this.config.startTrust;
    this.clues = this.config.startClues || 0;
    this.log = [];
    this.inventory.clear();
  }

  static clamp(value, min, max) { return Math.max(min, Math.min(max, value)); }

  changeSanity(delta) { this.sanity = Player.clamp(this.sanity + delta, 0, this.config.maxSanity); }

  changeTrust(delta) { this.trust = Player.clamp(this.trust + delta, 0, this.config.maxTrust); }

  changeClues(delta) { this.clues = Player.clamp(this.clues + delta, 0, this.config.maxClues); }

  isInsane() { return this.sanity <= 0; }

  addLog(day, text) { this.log.push('Día ' + day + ': ' + text); }

  /**
   * Applies the stat and item effects of a chosen option.
   * @returns {{hiddenChanged: boolean, itemGained: ?string}}
   */
  applyOption(option) {
    const before = this.trust + '/' + this.clues;
    this.changeSanity(option.sanity);
    this.changeTrust(option.trust);
    this.changeClues(option.clues);
    const itemGained = option.item && this.inventory.add(option.item) ? option.item : null;
    return { hiddenChanged: before !== this.trust + '/' + this.clues, itemGained };
  }
}

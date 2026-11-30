/** Decides which ending the player reaches and renders the final screen. */
class EndingController {
  constructor(data, onRestart) {
    this.data = data;
    this.onRestart = onRestart;
    this.element = document.getElementById('ending');
  }

  evaluate(player) {
    const config = this.data.config;
    if (player.isInsane()) return 'badSanity';
    if (player.clues < config.cluesToWin) return 'badClues';
    if (player.trust >= config.trustForGoodEnding && player.sanity >= config.sanityForGoodEnding) return 'good';
    return 'neutral';
  }

  /** Renders the ending screen and returns the Ending that was shown. */
  render(player) {
    const ending = this.data.getEnding(this.evaluate(player));
    const summary = player.log.length
      ? player.log.map(line => '<li>' + line + '</li>').join('')
      : '<li>Apenas dejaste huella en la isla.</li>';
    this.element.innerHTML =
      '<div class="stat">' + ending.status + '</div>' +
      '<h1>' + ending.title + '</h1>' +
      '<p class="epilogue">' + ending.epilogue + '</p>' +
      '<p class="stat">Cordura ' + player.sanity + '/' + this.data.config.maxSanity + ' · Confianza con la isla ' + player.trust + '/' + this.data.config.maxTrust + ' · Pistas ' + player.clues + '/' + this.data.config.maxClues + '</p>' +
      '<ul>' + summary + '</ul>' +
      '<button class="btn primary" id="btn-restart">Jugar de nuevo</button>';
    document.getElementById('btn-restart').addEventListener('click', this.onRestart);
    return ending;
  }
}

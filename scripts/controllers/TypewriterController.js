/** Reveals text character by character inside an element. */
class TypewriterController {
  constructor(element, audio, speedMs = 22) {
    this.element = element;
    this.audio = audio;
    this.speedMs = speedMs;
    this.timer = null;
    this.fullText = '';
    this.onDone = null;
  }

  get isTyping() { return this.timer !== null; }

  start(text, onDone) {
    this.stop();
    this.fullText = text;
    this.onDone = onDone;
    this.element.textContent = '';
    let index = 0;
    this.timer = setInterval(() => {
      index++;
      this.element.textContent = text.slice(0, index);
      if (index % 3 === 0) this.audio.playBlip();
      if (index >= text.length) this.complete();
    }, this.speedMs);
  }

  /** Instantly shows the whole text. */
  skip() { if (this.isTyping) this.complete(); }

  complete() {
    this.stop();
    this.element.textContent = this.fullText;
    if (this.onDone) this.onDone();
  }

  stop() {
    clearInterval(this.timer);
    this.timer = null;
  }
}

/** One of the possible endings of the game. */
class Ending {
  constructor({ key, title, status, background, sound, epilogue }) {
    this.key = key;
    this.title = title;
    this.status = status;
    this.background = background;
    this.sound = sound;
    this.epilogue = epilogue;
  }
}

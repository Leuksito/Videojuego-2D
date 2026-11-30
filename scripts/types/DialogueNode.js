/** One screen of story: speaker, text and the options that follow. */
class DialogueNode {
  constructor(data) {
    this.background = data.background;
    this.speaker = data.speaker;
    this.portrait = data.portrait;
    this.text = data.text;
    this.options = data.options.map(option => new DialogueOption(option));
  }

  getAvailableOptions(inventory) {
    return this.options.filter(option => option.isAvailableFor(inventory));
  }
}

/** A choice inside a dialogue node, with its consequences. */
class DialogueOption {
  constructor(data) {
    this.text = data.text;
    this.sanity = data.sanity || 0;
    this.trust = data.trust || 0;
    this.clues = data.clues || 0;
    this.hours = data.hours || 0;
    this.item = data.item || null;
    this.requires = data.requires || null;
    this.log = data.log || null;
    this.next = data.next || null;
  }

  /** An option with a requirement is only offered if the player owns that item. */
  isAvailableFor(inventory) {
    return !this.requires || inventory.has(this.requires);
  }
}

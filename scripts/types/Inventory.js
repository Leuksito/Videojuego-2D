/** Holds the ids of the items collected by the player. */
class Inventory {
  constructor() { this.itemIds = []; }

  add(itemId) {
    if (this.has(itemId)) return false;
    this.itemIds.push(itemId);
    return true;
  }

  has(itemId) { return this.itemIds.includes(itemId); }

  clear() { this.itemIds = []; }
}

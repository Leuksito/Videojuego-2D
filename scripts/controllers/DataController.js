/** Loads the static JSON files from /data and builds the typed game objects. */
class DataController {
  constructor() {
    this.config = null;
    this.backgrounds = null;
    this.places = [];
    this.items = new Map();
    this.nodes = new Map();
    this.endings = new Map();
    this.dayEntries = {};
    this.dayTransition = null;
  }

  async fetchJson(name) {
    const response = await fetch('data/' + name + '.json');
    if (!response.ok) throw new Error('Could not load data/' + name + '.json');
    return response.json();
  }

  async load() {
    const [config, backgrounds, places, items, dialogues, endings] = await Promise.all(
      ['config', 'backgrounds', 'places', 'items', 'dialogues', 'endings'].map(name => this.fetchJson(name)));
    this.config = config;
    this.backgrounds = backgrounds;
    this.places = places.map(data => new Place(data));
    items.forEach(data => this.items.set(data.id, new Item(data)));
    Object.entries(dialogues.nodes).forEach(([id, data]) => this.nodes.set(id, new DialogueNode(data)));
    endings.forEach(data => this.endings.set(data.key, new Ending(data)));
    this.dayEntries = dialogues.dayEntries;
    this.dayTransition = dialogues.dayTransition;
  }

  getNode(id) { return this.nodes.get(id); }

  getItem(id) { return this.items.get(id); }

  getEnding(key) { return this.endings.get(key); }

  getEntryNodeId(day, placeId) { return this.dayEntries[day][placeId]; }

  /** Builds the narration node shown between days. */
  createDayTransition(day) {
    const data = JSON.parse(JSON.stringify(this.dayTransition));
    data.options.forEach(option => { option.text = option.text.replace('{day}', day); });
    return new DialogueNode(data);
  }
}

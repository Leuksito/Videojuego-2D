/** Island map: lets the player pick where to spend daylight. */
class MapController {
  constructor(data, time, onVisit) {
    this.data = data;
    this.time = time;
    this.onVisit = onVisit;
    this.title = document.getElementById('map-title');
    this.hint = document.getElementById('map-hint');
    this.container = document.getElementById('places');
  }

  /** Ordered place ids, used for keyboard shortcuts. */
  get placeIds() { return this.data.places.map(place => place.id); }

  render() {
    const day = this.time.day;
    this.title.textContent = 'Día ' + day + ' · ' + this.data.config.dayTitles[day - 1];
    this.hint.textContent = this.time.light + ' horas de luz. Cada visita cuesta una. No podrás verlo todo.';
    this.container.innerHTML = '';
    this.data.places.forEach((place, index) => {
      const button = document.createElement('button');
      button.className = 'place';
      button.disabled = !this.time.canVisit(place.id);
      button.innerHTML = '<span class="icon">' + place.icon + '</span><span>' + (index + 1) + '. ' + place.name + '</span>';
      button.addEventListener('click', () => this.onVisit(place.id));
      this.container.appendChild(button);
    });
  }
}

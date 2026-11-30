/** Tracks the current day, remaining daylight hours and visited places. */
class TimeController {
  constructor(config) {
    this.config = config;
    this.reset();
  }

  reset() {
    this.day = 1;
    this.light = this.config.lightPerDay;
    this.visited = new Set();
  }

  spend(hours = 1) { this.light = Math.max(0, this.light - hours); }

  visit(placeId) {
    this.visited.add(placeId);
    this.spend(1);
  }

  canVisit(placeId) { return this.light > 0 && !this.visited.has(placeId); }

  isDayOver() { return this.light <= 0; }

  /** Advances to the next day. Returns false when the story has ended. */
  nextDay() {
    this.day++;
    this.light = this.config.lightPerDay;
    this.visited.clear();
    return this.day <= this.config.maxDays;
  }
}

export class SaveSystem {
  constructor(storageKey = "survival-game-save") { this.storageKey = storageKey; }
  save(state) {
    try { localStorage.setItem(this.storageKey, JSON.stringify(state)); return true; }
    catch (error) { console.warn("Save failed:", error); return false; }
  }
  load() {
    try {
      const raw = localStorage.getItem(this.storageKey);
      return raw ? JSON.parse(raw) : null;
    } catch (error) { console.warn("Save data could not be read:", error); return null; }
  }
  clear() { localStorage.removeItem(this.storageKey); }
}

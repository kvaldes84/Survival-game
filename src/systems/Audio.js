export class AudioManager {
  constructor() { this.listener = null; this.enabled = true; }
  setEnabled(enabled) { this.enabled = Boolean(enabled); }
  // Register audio assets and positional emitters here.
  dispose() { this.listener = null; }
}

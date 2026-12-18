export class MainMenu {
  constructor(root) { this.root = root; }
  show() { if (this.root) this.root.hidden = false; }
  hide() { if (this.root) this.root.hidden = true; }
}

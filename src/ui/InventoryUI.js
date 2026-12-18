export class InventoryUI {
  constructor(inventory) { this.inventory = inventory; this.isOpen = false; }
  open() { this.isOpen = true; }
  close() { this.isOpen = false; }
  toggle() { this.isOpen = !this.isOpen; }
}

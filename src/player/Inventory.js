export class Inventory {
  constructor(slotCount = 24) {
    this.slots = Array.from({ length: slotCount }, () => null);
  }
  add(item, quantity = 1) {
    const existing = this.slots.find((slot) => slot?.id === item.id && slot.quantity < (item.stackLimit ?? 1));
    if (existing) { existing.quantity += quantity; return true; }
    const empty = this.slots.findIndex((slot) => slot === null);
    if (empty < 0) return false;
    this.slots[empty] = { ...item, quantity };
    return true;
  }
  remove(slotIndex, quantity = 1) {
    const slot = this.slots[slotIndex];
    if (!slot || quantity <= 0 || slot.quantity < quantity) return false;
    slot.quantity -= quantity;
    if (slot.quantity === 0) this.slots[slotIndex] = null;
    return true;
  }
}

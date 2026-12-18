export class Crafting {
  constructor(recipes = []) { this.recipes = new Map(recipes.map((recipe) => [recipe.id, recipe])); }
  canCraft(recipeId, inventory) {
    const recipe = this.recipes.get(recipeId);
    if (!recipe) return false;
    return Object.entries(recipe.ingredients).every(([id, amount]) =>
      inventory.slots.reduce((sum, slot) => sum + (slot?.id === id ? slot.quantity : 0), 0) >= amount
    );
  }
}

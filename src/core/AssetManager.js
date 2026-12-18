export class AssetManager {
  constructor() { this.cache = new Map(); }
  async loadTexture(url, loader) {
    if (this.cache.has(url)) return this.cache.get(url);
    const texture = await loader.loadAsync(url);
    this.cache.set(url, texture);
    return texture;
  }
  clear() {
    for (const asset of this.cache.values()) asset.dispose?.();
    this.cache.clear();
  }
}

# Survival Game

A modular browser-based 3D survival game using Three.js WebGPU and native JavaScript modules. The project is deployed as a static site; no build step is required initially.

## Run locally
Serve the repository over HTTP (ES modules do not run reliably from `file://`):

```bash
python -m http.server 8000
```
Open http://localhost:8000.

## Structure
- `src/core`: lifecycle, renderer, scene, input, and asset loading.
- `src/player`: player controller, inventory, and player state.
- `src/world`: world generation, terrain, vegetation, weather, and day/night.
- `src/survival`: health, hunger, thirst, temperature, and crafting.
- `src/systems`: physics, audio, AI, and save/load.
- `src/ui`: HUD, inventory, and main menu.
- `styles`: interface styles.
- `assets`: models, textures, audio, and environment files.

## Status
Initial architecture and renderer startup are in place. Most gameplay modules are deliberately small foundations, not finished systems. Implement features incrementally and verify them in-browser.

## Technology
Three.js 0.180.0 WebGPU build, native ES modules, HTML, CSS, GitHub Pages.

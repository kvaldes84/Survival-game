import { Game } from "./core/Game.js";

const game = new Game({
  mount: document.querySelector("#game-canvas"),
  onReady: () => {
    document.querySelector("#loading-screen").hidden = true;
    document.querySelector("#hud").hidden = false;
  }
});

game.start().catch((error) => {
  console.error("Game startup failed:", error);
  document.querySelector("#loading-screen").hidden = true;
  document.querySelector("#error-screen").hidden = false;
  document.querySelector("#error-message").textContent =
    error?.message || "Your browser could not initialize the 3D renderer.";
});

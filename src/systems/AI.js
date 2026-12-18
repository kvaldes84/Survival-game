export class AIManager {
  constructor() { this.agents = new Set(); }
  add(agent) { this.agents.add(agent); }
  remove(agent) { this.agents.delete(agent); }
  update(delta) { for (const agent of this.agents) agent.update?.(delta); }
}

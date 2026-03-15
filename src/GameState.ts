import { Schema, type, ArraySchema } from "colyseus";

export class Player extends Schema {
  @type("string") id: string;
  @type("string") name: string = "لاعب مجهول";
  @type("number") x: number = 0;
  @type("number") y: number = 0;
  @type("boolean") isMoving: boolean = false;
  @type("string") direction: string = "شمال";
  @type("number") hp: number = 300;
  @type("number") maxHp: number = 300;
  @type("number") lastAttackTime: number = 0;
  @type("string") zone: string = "zombie_world";
}

export class GameState extends Schema {
  @type([Player]) players = new ArraySchema<Player>();
  @type("number") timestamp: number = Date.now();

  addPlayer(id: string, name: string): Player {
    const player = new Player();
    player.id = id;
    player.name = name;
    player.x = Math.random() * 500;
    player.y = Math.random() * 500;
    player.hp = 300;
    player.maxHp = 300;
    this.players.push(player);
    return player;
  }

  getPlayer(id: string): Player | undefined {
    return this.players.find((p) => p.id === id);
  }

  removePlayer(id: string): void {
    const index = this.players.findIndex((p) => p.id === id);
    if (index !== -1) {
      this.players.deleteAt(index);
    }
  }

  updatePlayerPosition(id: string, x: number, y: number, isMoving: boolean): void {
    const player = this.getPlayer(id);
    if (player) {
      player.x = x;
      player.y = y;
      player.isMoving = isMoving;
    }
  }

  updatePlayerAttack(id: string): void {
    const player = this.getPlayer(id);
    if (player) {
      player.lastAttackTime = Date.now();
    }
  }

  updatePlayerHP(id: string, damage: number): void {
    const player = this.getPlayer(id);
    if (player) {
      player.hp = Math.max(0, player.hp - damage);
    }
  }
}

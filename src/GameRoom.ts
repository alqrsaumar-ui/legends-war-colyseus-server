import { Room, Client } from "colyseus";
import { GameState, Player } from "./GameState";

export class GameRoom extends Room<GameState> {
  maxClients = 100; // دعم 100 لاعب كحد أقصى

  onCreate(options: any) {
    console.log("🎮 تم إنشاء غرفة لعبة جديدة");
    this.setState(new GameState());

    // معالج تحديث موقع اللاعب
    this.onMessage("move", (client, data) => {
      const player = this.state.getPlayer(client.sessionId);
      if (player) {
        this.state.updatePlayerPosition(
          client.sessionId,
          data.x,
          data.y,
          data.isMoving
        );
        console.log(
          `📍 اللاعب ${player.name} انتقل إلى (${data.x}, ${data.y})`
        );
      }
    });

    // معالج هجوم اللاعب
    this.onMessage("attack", (client, data) => {
      const attacker = this.state.getPlayer(client.sessionId);
      if (attacker) {
        this.state.updatePlayerAttack(client.sessionId);
        console.log(`⚔️ اللاعب ${attacker.name} هاجم!`);

        // إرسال إشعار للاعبين القريبين
        this.broadcast("player_attacked", {
          attackerId: client.sessionId,
          attackerName: attacker.name,
          x: attacker.x,
          y: attacker.y,
        });
      }
    });

    // معالج إصابة اللاعب
    this.onMessage("take_damage", (client, data) => {
      const player = this.state.getPlayer(client.sessionId);
      if (player) {
        this.state.updatePlayerHP(client.sessionId, data.damage);
        console.log(
          `💔 اللاعب ${player.name} تلقى ${data.damage} ضرر (HP: ${player.hp})`
        );

        // إذا مات اللاعب
        if (player.hp <= 0) {
          this.broadcast("player_died", {
            playerId: client.sessionId,
            playerName: player.name,
          });
        }
      }
    });

    // معالج تحديث اتجاه اللاعب
    this.onMessage("direction", (client, data) => {
      const player = this.state.getPlayer(client.sessionId);
      if (player) {
        player.direction = data.direction;
      }
    });

    console.log("✅ معالجات الرسائل جاهزة");
  }

  onJoin(client: Client, options: any) {
    const playerName = options.name || `لاعب ${client.sessionId.substring(0, 4)}`;
    const player = this.state.addPlayer(client.sessionId, playerName);

    console.log(`🎮 انضم اللاعب: ${playerName} (${client.sessionId})`);
    console.log(`👥 عدد اللاعبين الحالي: ${this.state.players.length}`);

    // إرسال إشعار للاعبين الآخرين
    this.broadcast("player_joined", {
      playerId: client.sessionId,
      playerName: playerName,
    });
  }

  onLeave(client: Client, consented: boolean) {
    const player = this.state.getPlayer(client.sessionId);
    if (player) {
      console.log(`👋 غادر اللاعب: ${player.name}`);
      this.state.removePlayer(client.sessionId);

      // إرسال إشعار للاعبين الآخرين
      this.broadcast("player_left", {
        playerId: client.sessionId,
        playerName: player.name,
      });
    }
    console.log(`👥 عدد اللاعبين المتبقي: ${this.state.players.length}`);
  }

  onDispose() {
    console.log("🗑️ تم حذف الغرفة");
  }
}

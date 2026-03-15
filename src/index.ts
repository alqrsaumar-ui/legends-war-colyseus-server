import express from "express";
import cors from "cors";
import { Server } from "colyseus";
import { WebSocketTransport } from "colyseus/transport/WebSocketTransport";
import { GameRoom } from "./GameRoom";

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// إنشاء سيرفر Colyseus
const gameServer = new Server({
  transport: new WebSocketTransport({
    server: require("http").createServer(app),
  }),
});

// تسجيل غرفة اللعبة
gameServer.define("game", GameRoom);

// مسار صحي للتحقق من حالة السيرفر
app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    timestamp: new Date().toISOString(),
    message: "🎮 سيرفر صراع الأساطير يعمل بشكل صحيح",
  });
});

// مسار معلومات السيرفر
app.get("/info", (req, res) => {
  res.json({
    name: "Legends War Colyseus Server",
    version: "1.0.0",
    description: "سيرفر ألعاب قتالية متعددة اللاعبين باستخدام Colyseus",
    maxPlayers: 100,
    supportedRooms: ["game"],
  });
});

// بدء السيرفر
const server = require("http").createServer(app);
gameServer.attach(server);

server.listen(port, () => {
  console.log(`
╔════════════════════════════════════════════════════════════╗
║         🎮 سيرفر صراع الأساطير (Legends War)              ║
║                   Colyseus Game Server                    ║
╚════════════════════════════════════════════════════════════╝

✅ السيرفر يعمل الآن على:
   🌐 ws://localhost:${port}
   📡 http://localhost:${port}/health
   ℹ️  http://localhost:${port}/info

⚙️  الإعدادات:
   • الحد الأقصى للاعبين: 100
   • البروتوكول: WebSocket
   • الحالة: جاهز للاتصال

🚀 انتظر اتصال اللاعبين...
  `);
});

// معالجة الأخطاء
process.on("unhandledRejection", (reason, promise) => {
  console.error("❌ خطأ غير معالج:", reason);
});

process.on("uncaughtException", (error) => {
  console.error("❌ استثناء غير متوقع:", error);
  process.exit(1);
});

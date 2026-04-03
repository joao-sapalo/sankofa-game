import { WebSocketServer } from 'ws';

const PORT = Number(process.env.PORT) || 3001;

/** @type {Map<string, import('ws').WebSocket>} */
const sockets = new Map();

/** @type {Map<string, { id: string, room: string, pos: [number,number,number], rotY: number, name: string }>} */
const players = new Map();

function broadcast(room, msg, exceptId) {
  const data = JSON.stringify(msg);
  for (const [id, ws] of sockets) {
    if (id === exceptId) continue;
    const p = players.get(id);
    if (p && p.room === room && ws.readyState === 1) ws.send(data);
  }
}

function broadcastAll(msg) {
  const data = JSON.stringify(msg);
  for (const [, ws] of sockets) {
    if (ws.readyState === 1) ws.send(data);
  }
}

const wss = new WebSocketServer({ port: PORT });

wss.on('connection', (ws) => {
  let id = null;

  ws.on('message', (raw) => {
    let msg;
    try {
      msg = JSON.parse(raw.toString());
    } catch {
      return;
    }

    if (msg.type === 'hello') {
      id = msg.id || `p_${Math.random().toString(36).slice(2, 10)}`;
      const room = typeof msg.room === 'string' && msg.room.length > 0 ? msg.room.slice(0, 32) : 'default';
      const name = typeof msg.name === 'string' ? msg.name.slice(0, 24) : 'Kofi';
      sockets.set(id, ws);
      players.set(id, {
        id,
        room,
        pos: Array.isArray(msg.pos) ? [Number(msg.pos[0]) || 0, 0, Number(msg.pos[2]) || 0] : [0, 0, 0],
        rotY: Number(msg.rotY) || 0,
        name,
      });
      ws.send(JSON.stringify({ type: 'welcome', id, room }));
      const others = [];
      for (const [pid, p] of players) {
        if (pid !== id && p.room === room) {
          others.push({ id: pid, pos: p.pos, rotY: p.rotY, name: p.name });
        }
      }
      ws.send(JSON.stringify({ type: 'peers', peers: others }));
      broadcast(room, { type: 'join', player: { id, pos: players.get(id).pos, rotY: players.get(id).rotY, name } }, id);
      return;
    }

    if (!id || !players.has(id)) return;

    const self = players.get(id);
    if (msg.type === 'state' && self) {
      if (Array.isArray(msg.pos) && msg.pos.length >= 3) {
        self.pos = [Number(msg.pos[0]), Number(msg.pos[1]), Number(msg.pos[2])];
      }
      if (typeof msg.rotY === 'number') self.rotY = msg.rotY;
      if (typeof msg.name === 'string') self.name = msg.name.slice(0, 24);
      broadcast(self.room, { type: 'player', id, pos: self.pos, rotY: self.rotY, name: self.name }, id);
    }
  });

  ws.on('close', () => {
    if (!id) return;
    const p = players.get(id);
    sockets.delete(id);
    players.delete(id);
    if (p) broadcast(p.room, { type: 'leave', id }, null);
  });
});

console.log(`SANKOFA multiplayer server ws://localhost:${PORT}`);

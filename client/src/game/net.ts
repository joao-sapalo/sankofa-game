import * as THREE from 'three';

export type NetMessage =
  | { type: 'welcome'; id: string; room: string }
  | { type: 'peers'; peers: { id: string; pos: [number, number, number]; rotY: number; name: string }[] }
  | { type: 'join'; player: { id: string; pos: [number, number, number]; rotY: number; name: string } }
  | { type: 'player'; id: string; pos: [number, number, number]; rotY: number; name: string }
  | { type: 'leave'; id: string };

const DEFAULT_WS = 'ws://localhost:3001';

export function getWsUrl(): string {
  const v = import.meta.env.VITE_WS_URL as string | undefined;
  return v && v.length > 0 ? v : DEFAULT_WS;
}

export class MultiplayerClient {
  private ws: WebSocket | null = null;
  private id: string | null = null;
  private sendAcc = 0;
  private readonly intervalMs = 80;

  constructor(
    private readonly room: string,
    private readonly displayName: string,
    private readonly onWelcome: (id: string) => void,
    private readonly onJoin: (p: { id: string; pos: THREE.Vector3; rotY: number; name: string }) => void,
    private readonly onLeave: (id: string) => void,
    private readonly onPlayer: (p: { id: string; pos: THREE.Vector3; rotY: number; name: string }) => void,
  ) {}

  connect(initialPos: THREE.Vector3, rotY: number): void {
    const url = getWsUrl();
    this.ws = new WebSocket(url);
    this.ws.addEventListener('open', () => {
      const pid = `p_${Math.random().toString(36).slice(2, 12)}`;
      this.id = pid;
      this.send({
        type: 'hello',
        id: pid,
        room: this.room,
        name: this.displayName,
        pos: [initialPos.x, initialPos.y, initialPos.z],
        rotY,
      });
    });
    this.ws.addEventListener('message', (ev) => {
      let msg: NetMessage;
      try {
        msg = JSON.parse(ev.data as string) as NetMessage;
      } catch {
        return;
      }
      this.handle(msg);
    });
  }

  private handle(msg: NetMessage): void {
    if (msg.type === 'welcome') {
      this.id = msg.id;
      this.onWelcome(msg.id);
      return;
    }
    if (msg.type === 'peers') {
      for (const p of msg.peers) {
        this.onJoin({
          id: p.id,
          pos: new THREE.Vector3(p.pos[0], p.pos[1], p.pos[2]),
          rotY: p.rotY,
          name: p.name,
        });
      }
      return;
    }
    if (msg.type === 'join') {
      if (msg.player.id === this.id) return;
      this.onJoin({
        id: msg.player.id,
        pos: new THREE.Vector3(msg.player.pos[0], msg.player.pos[1], msg.player.pos[2]),
        rotY: msg.player.rotY,
        name: msg.player.name,
      });
      return;
    }
    if (msg.type === 'leave') {
      this.onLeave(msg.id);
      return;
    }
    if (msg.type === 'player') {
      if (msg.id === this.id) return;
      this.onPlayer({
        id: msg.id,
        pos: new THREE.Vector3(msg.pos[0], msg.pos[1], msg.pos[2]),
        rotY: msg.rotY,
        name: msg.name,
      });
    }
  }

  sendState(pos: THREE.Vector3, rotY: number, dt: number): void {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) return;
    this.sendAcc += dt * 1000;
    if (this.sendAcc < this.intervalMs) return;
    this.sendAcc = 0;
    this.send({
      type: 'state',
      pos: [pos.x, pos.y, pos.z],
      rotY,
      name: this.displayName,
    });
  }

  private send(data: Record<string, unknown>): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(data));
    }
  }

  close(): void {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }

  getLocalId(): string | null {
    return this.id;
  }
}

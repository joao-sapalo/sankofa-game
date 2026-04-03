import * as THREE from 'three';
import { KINGDOMS, LEVEL_TITLES, MAX_CD, SKILLS } from './constants';
import { GameAudio } from './audio';
import { Player } from './components/Player';
import { createEnemy, type EnemyBase } from './components/enemies';
import { MultiplayerClient } from './net';
import { buildWorld } from './world';
import { TweenAnimator } from './animation/TweenAnimator';

type Particle = {
  mesh: THREE.Mesh;
  vel: THREE.Vector3;
  life: number;
  maxLife: number;
  isRing?: boolean;
  growRate?: number;
};

type Projectile = {
  mesh: THREE.Mesh;
  vel: THREE.Vector3;
  life: number;
  dmg: number;
  fromEnemy: boolean;
  color: number;
};

type GameState = {
  xp: number;
  xpNext: number;
  level: number;
  score: number;
  wave: number;
  killed: number;
  running: boolean;
  gameOver: boolean;
};

const W = () => window.innerWidth;
const H = () => window.innerHeight;

export function createGameSession(canvas: HTMLCanvasElement): { destroy: () => void } {
  const audio = new GameAudio();
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setSize(W(), H());
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x08050f);
  scene.fog = new THREE.FogExp2(0x120a02, 0.028);

  const camera = new THREE.PerspectiveCamera(58, W() / H(), 0.1, 300);
  const camOffset = new THREE.Vector3(0, 9, 14);
  let camYaw = 0;
  const camTarget = new THREE.Vector3();

  const clock = new THREE.Clock();

  scene.add(new THREE.AmbientLight(0x2a1808, 1.0));
  const sun = new THREE.DirectionalLight(0xff9040, 2.2);
  sun.position.set(30, 45, 20);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.near = 0.5;
  sun.shadow.camera.far = 200;
  sun.shadow.camera.left = -50;
  sun.shadow.camera.right = 50;
  sun.shadow.camera.top = 50;
  sun.shadow.camera.bottom = -50;
  sun.shadow.bias = -0.001;
  scene.add(sun);
  const moonLight = new THREE.DirectionalLight(0x203060, 0.4);
  moonLight.position.set(-20, 30, -10);
  scene.add(moonLight);
  scene.add(new THREE.HemisphereLight(0xff8030, 0x2a1408, 0.5));

  const world = buildWorld(scene);
  const colliders = world.colliders;
  const { shrine, shrineLight, shrineOrb, fires } = world;

  const particles: Particle[] = [];
  const projectiles: Projectile[] = [];
  const enemies: EnemyBase[] = [];
  const remotePlayers = new Map<string, THREE.Group>();
  const tweenAnimator = new TweenAnimator();

  function spawnParticles(pos: THREE.Vector3, color: number, count = 8, speed = 5, life = 0.8) {
    for (let i = 0; i < count; i++) {
      const mesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.08 + Math.random() * 0.1, 4, 4),
        new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 1 }),
      );
      mesh.position.copy(pos).add(new THREE.Vector3((Math.random() - 0.5) * 0.5, 0, (Math.random() - 0.5) * 0.5));
      const vel = new THREE.Vector3(
        (Math.random() - 0.5) * speed,
        Math.random() * speed * 0.8 + 1,
        (Math.random() - 0.5) * speed,
      );
      scene.add(mesh);
      particles.push({ mesh, vel, life, maxLife: life });
    }
  }

  function spawnRing(pos: THREE.Vector3, color: number, radius = 2) {
    const ringGeo = new THREE.TorusGeometry(radius, 0.08, 6, 24);
    const ring = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 1 }));
    ring.rotation.x = Math.PI / 2;
    ring.position.copy(pos).add(new THREE.Vector3(0, 0.3, 0));
    scene.add(ring);
    particles.push({
      mesh: ring,
      vel: new THREE.Vector3(0, 0, 0),
      life: 0.6,
      maxLife: 0.6,
      isRing: true,
      growRate: radius * 4,
    });
  }

  function spawnProjectile(
    pos: THREE.Vector3,
    dir: THREE.Vector3,
    color: number,
    dmg: number,
    fromEnemy: boolean,
    speed = 18,
    size = 0.15,
  ) {
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(size, 7, 6), new THREE.MeshBasicMaterial({ color }));
    mesh.position.copy(pos);
    const light = new THREE.PointLight(color, 2, 6);
    mesh.add(light);
    scene.add(mesh);
    projectiles.push({
      mesh,
      vel: dir.clone().multiplyScalar(speed),
      life: 2.5,
      dmg,
      fromEnemy,
      color,
    });
  }

  const player = new Player();
  console.log('[GameSession] Player created, mesh children:', player.mesh.children.length);
  scene.add(player.mesh);

  let state: GameState = createInitialState();
  const keys: Record<string, boolean> = {};
  let waveTimer = 0;
  let narTimeout = 0;
  let animFrame = 0;

  let mouseDown = false;
  let lastMouseX = 0;
  const onMouseDown = (e: MouseEvent) => {
    mouseDown = true;
    lastMouseX = e.clientX;
  };
  const onMouseUp = () => {
    mouseDown = false;
  };
  const onMouseMove = (e: MouseEvent) => {
    if (mouseDown) {
      camYaw += (e.clientX - lastMouseX) * 0.005;
      lastMouseX = e.clientX;
    }
  };

  let net: MultiplayerClient | null = null;
  let wantMultiplayer = false;
  let netRoom = 'default';
  let netName = 'Kofi';

  const el = (id: string) => document.getElementById(id)!;

  function showNarration(msg: string, dur = 3500) {
    const n = el('narration');
    n.textContent = msg;
    n.style.opacity = '1';
    window.clearTimeout(narTimeout);
    narTimeout = window.setTimeout(() => {
      n.style.opacity = '0';
    }, dur);
  }

  function showDmgNumber(worldPos: THREE.Vector3, dmg: number, color = '#ff4020') {
    const div = document.createElement('div');
    div.className = 'dmg-num';
    div.textContent = String(Math.round(dmg));
    div.style.color = color;
    const v = worldPos.clone().project(camera);
    const x = (v.x * 0.5 + 0.5) * W();
    const y = (-v.y * 0.5 + 0.5) * H();
    div.style.left = `${x}px`;
    div.style.top = `${y}px`;
    document.getElementById('ui')!.appendChild(div);
    window.setTimeout(() => div.remove(), 1000);
  }

  function updateHUD() {
    el('hp-fill').style.width = `${(player.state.hp / player.state.maxHp) * 100}%`;
    el('hp-val').textContent = String(Math.ceil(player.state.hp));
    el('sp-fill').style.width = `${(player.state.sp / player.state.maxSp) * 100}%`;
    el('sp-val').textContent = String(Math.ceil(player.state.sp));
    const xpPct = (player.state.xp / player.state.xpNext) * 100;
    el('xp-fill').style.width = `${xpPct}%`;
    el('xp-val').textContent = String(player.state.xp);
    el('level-badge').textContent = `NÍVEL ${player.state.level} — ${LEVEL_TITLES[Math.min(player.state.level - 1, 4)]}`;

    for (let i = 0; i < 6; i++) {
      const cd = player.getCooldown(i);
      const sk = el(`sk${i}`);
      const cdEl = el(`cd${i}`);
      const maxCd = MAX_CD[i];
      const pct = Math.min(1, cd / maxCd) * 100;
      cdEl.style.height = `${pct}%`;
      sk.classList.toggle('on-cd', cd > 0);
      sk.classList.toggle('ready', cd <= 0);
    }

    const comboEl = el('combo');
    if (player.state.combo > 1) {
      comboEl.textContent = `COMBO x${player.state.combo}`;
      comboEl.style.opacity = '1';
    } else comboEl.style.opacity = '0';
  }

  function drawMinimap() {
    const mc = el('minimap') as HTMLCanvasElement;
    const ctx = mc.getContext('2d')!;
    ctx.clearRect(0, 0, 120, 120);
    ctx.fillStyle = 'rgba(8,5,0,0.88)';
    ctx.fillRect(0, 0, 120, 120);
    const scale = 120 / 100;
    const cx = 60;
    const cy = 60;

    ctx.fillStyle = '#1e4208';
    colliders.forEach((c) => {
      ctx.beginPath();
      ctx.arc(cx + c.x * scale, cy + c.z * scale, 2, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.fillStyle = '#e03020';
    enemies.forEach((e) => {
      ctx.beginPath();
      ctx.arc(cx + e.mesh.position.x * scale, cy + e.mesh.position.z * scale, 2.5, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.fillStyle = '#d0a020';
    ctx.beginPath();
    ctx.arc(cx + shrine.position.x * scale, cy + shrine.position.z * scale, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#f0d080';
    ctx.beginPath();
    ctx.arc(cx + player.mesh.position.x * scale, cy + player.mesh.position.z * scale, 3.5, 0, Math.PI * 2);
    ctx.fill();

    const fwdX = -Math.sin(player.mesh.rotation.y) * 6;
    const fwdZ = -Math.cos(player.mesh.rotation.y) * 6;
    ctx.strokeStyle = '#f0d080';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cx + player.mesh.position.x * scale, cy + player.mesh.position.z * scale);
    ctx.lineTo(cx + player.mesh.position.x * scale + fwdX, cy + player.mesh.position.z * scale + fwdZ);
    ctx.stroke();

    remotePlayers.forEach((rp) => {
      ctx.fillStyle = '#60c0ff';
      ctx.beginPath();
      ctx.arc(cx + rp.position.x * scale, cy + rp.position.z * scale, 2.5, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.strokeStyle = '#6a4010';
    ctx.lineWidth = 1;
    ctx.strokeRect(0.5, 0.5, 119, 119);
  }

  function checkColliders(nx: number, nz: number, radius = 0.5) {
    for (const c of colliders) {
      const dx = nx - c.x;
      const dz = nz - c.z;
      if (Math.sqrt(dx * dx + dz * dz) < c.r + radius) return true;
    }
    return false;
  }

  function spawnEnemyType(type: number, x: number, z: number) {
    const types: ('warrior' | 'archer' | 'mage' | 'boss')[] = ['warrior', 'archer', 'mage', 'boss'];
    const enemy = createEnemy(types[type] || 'warrior');
    enemy.setPosition(new THREE.Vector3(x, 0, z));
    scene.add(enemy.mesh);
    enemies.push(enemy);
  }

  function spawnWave(wave: number) {
    const k = KINGDOMS[(wave - 1) % KINGDOMS.length];
    el('wave-title').textContent = `REINO DO ${k} — FASE ${wave}`;
    audio.playWave();
    const count = 3 + wave * 2;
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + Math.random() * 0.4;
      const dist = 16 + Math.random() * 8;
      const x = Math.cos(angle) * dist;
      const z = Math.sin(angle) * dist;
      let type = 0;
      if (wave > 1 && Math.random() < 0.3) type = 1;
      if (wave > 2 && Math.random() < 0.25) type = 2;
      if (wave > 3 && i === 0) type = 3;
      spawnEnemyType(type, x, z);
    }
    if (wave > 1) showNarration(`Os guerreiros do Reino ${k} avançam!\nPrepare-se, herdeiro!`);
  }

  function damageEnemy(e: EnemyBase, dmg: number) {
    e.takeDamage(dmg);
    showDmgNumber(e.getPosition().clone().add(new THREE.Vector3(0, 2.5, 0)), dmg, '#ff6020');
    e.updateHPBar();

    if (e.isDead()) {
      spawnParticles(e.getPosition().clone().add(new THREE.Vector3(0, 1, 0)), 0xff2010, 12, 6, 0.8);
      scene.remove(e.mesh);
      enemies.splice(enemies.indexOf(e), 1);
      state.score += e.config.reward;
      state.killed++;
      player.restoreSP(10);
      player.gainXP(e.config.reward * 2);
      el('score-txt').textContent = `Pontuação: ${state.score}`;
      updateHUD();
      if (enemies.length === 0 && waveTimer <= 0) {
        window.setTimeout(() => {
          el('victory').style.display = 'flex';
          el('victory-txt').textContent = `Fase ${state.wave} completa!\nInimigos derrotados: ${state.killed} | Pontuação: ${state.score}`;
        }, 600);
      }
    }
  }

  function damagePlayer(dmg: number) {
    const actualDmg = player.takeDamage(dmg);
    if (actualDmg === 0) return;

    showDmgNumber(player.getPosition().clone().add(new THREE.Vector3(0, 2.5, 0)), actualDmg, '#ff3030');
    
    if (player.isInvincible()) {
      tweenAnimator.hitFlash(player.mesh, 0.5, new THREE.Color(0xff0000), 0.5);
    }

    if (player.state.hp <= 0) endGame();
    updateHUD();
  }

  function useSkill(idx: number) {
    if (!state.running || state.gameOver) return;
    
    const spCosts = [0, 15, 35, 0, 25, 0];
    const spCost = spCosts[idx] || 0;
    
    if (spCost > 0 && player.state.sp < spCost) {
      showNarration('Espírito insuficiente!', 1200);
      return;
    }

    const result = player.useSkill(idx);
    if (!result.success) {
      showNarration('Habilidade em recarga...', 1000);
      return;
    }

    if (spCost > 0) {
      player.restoreSP(-spCost);
    }

    const fwd = player.getForward();
    const origin = player.getPosition().clone().add(new THREE.Vector3(0, 1.3, 0));

    switch (idx) {
      case SKILLS.MELEE: {
        audio.playMelee();
        const dmg = player.getComboDamage();
        let hit = false;
        enemies.forEach((e) => {
          if (player.getPosition().distanceTo(e.getPosition()) < 2.8) {
            damageEnemy(e, dmg);
            const knockDir = e.getPosition().clone().sub(player.getPosition()).normalize().multiplyScalar(2);
            e.mesh.position.addScaledVector(knockDir, 1);
            spawnParticles(e.getPosition().clone().add(new THREE.Vector3(0, 1, 0)), 0xff4010, 7, 6, 0.6);
            hit = true;
          }
        });
        if (hit) {
          player.addCombo();
        } else {
          player.resetCombo();
        }
        break;
      }
      case SKILLS.FIRE: {
        audio.playFire();
        spawnProjectile(origin, fwd, 0xff5010, 28, false, 20, 0.2);
        spawnParticles(origin, 0xff7020, 6, 4, 0.5);
        break;
      }
      case SKILLS.ANCESTRAL: {
        audio.playAncestral();
        for (let a = 0; a < 8; a++) {
          const d = new THREE.Vector3(Math.cos((a * Math.PI) / 4), 0, Math.sin((a * Math.PI) / 4));
          spawnProjectile(origin.clone(), d, 0x6080ff, 22, false, 16, 0.22);
        }
        spawnParticles(origin, 0x8090ff, 20, 6, 1);
        spawnRing(player.getPosition(), 0x4060ff, 2.5);
        showNarration('✨ Poder dos Ancestrais liberado!', 2000);
        break;
      }
      case SKILLS.DASH: {
        audio.playDash();
        const dashDir = fwd.clone();
        if (keys['s'] || keys['ArrowDown']) dashDir.negate();
        else if (keys['a'] || keys['ArrowLeft'])
          dashDir.set(-Math.cos(player.getRotation()), 0, Math.sin(player.getRotation()));
        else if (keys['d'] || keys['ArrowRight'])
          dashDir.set(Math.cos(player.getRotation()), 0, -Math.sin(player.getRotation()));
        for (let t = 0; t < 3; t++) {
          const pos = player.getPosition().clone().sub(dashDir.clone().multiplyScalar(t * 1.2));
          spawnParticles(pos.add(new THREE.Vector3(0, 1, 0)), 0xd0a020, 3, 1, 0.4);
        }
        player.mesh.position.addScaledVector(dashDir, 5);
        break;
      }
      case SKILLS.WHIRLWIND: {
        audio.playWhirlwind();
        let hitCount = 0;
        enemies.forEach((e) => {
          if (player.getPosition().distanceTo(e.getPosition()) < 4) {
            damageEnemy(e, 30 + player.state.level * 5);
            spawnParticles(e.getPosition().clone().add(new THREE.Vector3(0, 1, 0)), 0xffa020, 6, 5, 0.6);
            hitCount++;
          }
        });
        spawnRing(player.getPosition(), 0xffa020, 3.5);
        spawnParticles(player.getPosition().clone().add(new THREE.Vector3(0, 1, 0)), 0xffc040, 16, 7, 0.8);
        if (hitCount > 0)
          showNarration(`Turbilhão! ${hitCount} inimigo${hitCount > 1 ? 's' : ''} atingido${hitCount > 1 ? 's' : ''}!`, 1500);
        break;
      }
      case SKILLS.SHIELD: {
        audio.playShield();
        player.activateShield();
        showNarration('🛡️ Escudo Ancestral ativado!', 2000);
        break;
      }
    }
    updateHUD();
  }

  function endGame() {
    state.gameOver = true;
    el('gameover').style.display = 'flex';
    el('gameover-stats').innerHTML = `Fase ${state.wave} &nbsp;·&nbsp; Nível ${player.state.level}<br>Inimigos derrotados: ${state.killed}<br>Pontuação: ${state.score}`;
  }

  function startGame() {
    audio.resume();
    el('title').style.display = 'none';
    el('gameover').style.display = 'none';
    el('victory').style.display = 'none';

    state = createInitialState();
    player.reset();
    enemies.forEach((e) => scene.remove(e.mesh));
    enemies.length = 0;
    projectiles.forEach((p) => scene.remove(p.mesh));
    projectiles.length = 0;
    particles.forEach((p) => scene.remove(p.mesh));
    particles.length = 0;
    waveTimer = 0;
    shrine.position.set(0, 0, -22);
    el('score-txt').textContent = 'Pontuação: 0';
    updateHUD();
    showNarration('Kofi desperta. Os reinos aguardam seu destino...', 4000);
    spawnWave(1);
    clock.start();
    if (animFrame) cancelAnimationFrame(animFrame);
    loop();

    if (wantMultiplayer) {
      net?.close();
      const roomInput = document.getElementById('net-room') as HTMLInputElement | null;
      const nameInput = document.getElementById('net-name') as HTMLInputElement | null;
      netRoom = roomInput?.value?.trim() || 'default';
      netName = nameInput?.value?.trim() || 'Kofi';
      net = new MultiplayerClient(
        netRoom,
        netName,
        () => {
          el('net-status').textContent = 'Ligado';
        },
        (p) => {
          if (remotePlayers.has(p.id)) return;
          const g = buildRemotePlayer(p.name);
          g.position.copy(p.pos);
          g.rotation.y = p.rotY;
          scene.add(g);
          remotePlayers.set(p.id, g);
        },
        (id) => {
          const g = remotePlayers.get(id);
          if (g) {
            scene.remove(g);
            remotePlayers.delete(id);
          }
        },
        (p) => {
          let g = remotePlayers.get(p.id);
          if (!g) {
            g = buildRemotePlayer(p.name);
            scene.add(g);
            remotePlayers.set(p.id, g);
          }
          g.position.lerp(p.pos, 0.35);
          g.rotation.y = p.rotY;
        },
      );
      net.connect(player.getPosition(), player.getRotation());
    } else {
      net?.close();
      net = null;
    }
  }

  function nextWave() {
    el('victory').style.display = 'none';
    state.wave++;
    player.heal(30);
    player.restoreSP(20);
    spawnWave(state.wave);
    updateHUD();
  }

  function loop() {
    animFrame = requestAnimationFrame(loop);
    if (!state.running) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    if (state.gameOver) {
      renderer.render(scene, camera);
      return;
    }

    const moveDir = new THREE.Vector3();
    const sinY = Math.sin(camYaw);
    const cosY = Math.cos(camYaw);
    if (keys['w'] || keys['ArrowUp']) {
      moveDir.x -= sinY;
      moveDir.z -= cosY;
    }
    if (keys['s'] || keys['ArrowDown']) {
      moveDir.x += sinY;
      moveDir.z += cosY;
    }
    if (keys['a'] || keys['ArrowLeft']) {
      moveDir.x -= cosY;
      moveDir.z += sinY;
    }
    if (keys['d'] || keys['ArrowRight']) {
      moveDir.x += cosY;
      moveDir.z -= sinY;
    }

    const playerMove = player.move(moveDir, dt);

    const nx = player.mesh.position.x + (playerMove?.x ?? 0);
    const nz = player.mesh.position.z + (playerMove?.z ?? 0);
    if (!checkColliders(nx, player.mesh.position.z)) player.mesh.position.x = Math.max(-45, Math.min(45, nx));
    if (!checkColliders(player.mesh.position.x, nz)) player.mesh.position.z = Math.max(-45, Math.min(45, nz));

    player.update(dt);

    const idealPos = new THREE.Vector3(
      player.mesh.position.x + Math.sin(camYaw) * camOffset.z,
      player.mesh.position.y + camOffset.y,
      player.mesh.position.z + Math.cos(camYaw) * camOffset.z,
    );
    camera.position.lerp(idealPos, 0.09);
    camTarget.lerp(new THREE.Vector3(player.mesh.position.x, player.mesh.position.y + 1.5, player.mesh.position.z), 0.12);
    camera.lookAt(camTarget);

    player.state.sp = Math.min(player.state.maxSp, player.state.sp + 4 * dt);

    if (net) net.sendState(player.getPosition(), player.getRotation(), dt);

    const t = Date.now() * 0.003;
    fires.forEach((f, i) => {
      const fl = f.userData.fireLight as THREE.PointLight;
      fl.intensity = 2 + Math.sin(t + i * 1.5) * 0.8;
      fl.color.setHSL(0.08 + Math.sin(t * 2 + i) * 0.04, 1, 0.5);
    });

    shrineLight.intensity = 2 + Math.sin(t * 2) * 1.2;
    shrine.rotation.y += 0.006;
    shrine.children.forEach((c) => {
      if (c === shrineOrb) c.position.y = 4.5 + Math.sin(t) * 0.2;
    });

    if (waveTimer > 0) {
      waveTimer -= dt;
      if (waveTimer <= 0) spawnWave(state.wave);
    }

    enemies.forEach((e) => {
      e.update(dt, player.getPosition());

      if (e.shouldAttack()) {
        const dmg = e.getAttackDamage() * (1 + state.wave * 0.05);
        damagePlayer(dmg);
        e.performAttack();
      }

      if (e.shouldRangedAttack()) {
        const projOrigin = e.getPosition().clone().add(new THREE.Vector3(0, 1.3, 0));
        const dir = player.getPosition().clone().sub(e.getPosition()).normalize();
        const projDmg = e.getAttackDamage() * (0.7 + state.wave * 0.08);
        spawnProjectile(projOrigin, dir, e.getProjectileColor(), projDmg, true, 12, 0.18);
        e.performRangedAttack();
      }
    });

    for (let i = projectiles.length - 1; i >= 0; i--) {
      const p = projectiles[i]!;
      p.mesh.position.addScaledVector(p.vel, dt);
      p.life -= dt;
      if (p.life <= 0) {
        scene.remove(p.mesh);
        projectiles.splice(i, 1);
        continue;
      }

      if (p.fromEnemy) {
        if (p.mesh.position.distanceTo(player.mesh.position) < 0.9) {
          damagePlayer(p.dmg);
          spawnParticles(p.mesh.position.clone(), p.color, 6, 4, 0.5);
          scene.remove(p.mesh);
          projectiles.splice(i, 1);
          continue;
        }
      } else {
        for (let j = enemies.length - 1; j >= 0; j--) {
          const e = enemies[j]!;
          if (p.mesh.position.distanceTo(e.mesh.position) < 1.1) {
            damageEnemy(e, p.dmg);
            spawnParticles(p.mesh.position.clone(), p.color, 6, 4, 0.5);
            scene.remove(p.mesh);
            projectiles.splice(i, 1);
            break;
          }
        }
      }
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i]!;
      p.life -= dt;
      if (p.isRing) {
        p.mesh.scale.x += (p.growRate ?? 0) * dt;
        p.mesh.scale.z += (p.growRate ?? 0) * dt;
        (p.mesh.material as THREE.MeshBasicMaterial).opacity = p.life / p.maxLife;
      } else {
        p.vel.y -= 10 * dt;
        p.mesh.position.addScaledVector(p.vel, dt);
        p.mesh.scale.setScalar(Math.max(0, p.life / p.maxLife) * 1.3);
        (p.mesh.material as THREE.MeshBasicMaterial).opacity = p.life / p.maxLife;
      }
      if (p.life <= 0) {
        scene.remove(p.mesh);
        particles.splice(i, 1);
      }
    }

    if (player.getPosition().distanceTo(shrine.position) < 3 && enemies.length === 0 && waveTimer <= 0) {
      player.restoreSP(player.state.maxSp);
      player.heal(40);
      player.gainXP(50);
      shrine.position.x = (Math.random() - 0.5) * 20;
      shrine.position.z = -(22 + state.wave * 5);
      spawnRing(player.getPosition(), 0xffd060, 3);
      showNarration('🌟 Os ancestrais abençoam Kofi!\nVida e Espírito restaurados!', 3000);
      updateHUD();
    }

    updateHUD();
    drawMinimap();
    renderer.render(scene, camera);
  }

  const keyMap: Record<string, number> = {
    z: 0, Z: 0,
    x: 1, X: 1,
    c: 2, C: 2,
    v: 3, V: 3,
    b: 4, B: 4,
    n: 5, N: 5,
  };

  function onKeyDown(e: KeyboardEvent) {
    keys[e.key] = true;
    const idx = keyMap[e.key];
    if (idx !== undefined) useSkill(idx);
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
  }

  function onKeyUp(e: KeyboardEvent) {
    keys[e.key] = false;
  }

  function onResize() {
    renderer.setSize(W(), H());
    camera.aspect = W() / H();
    camera.updateProjectionMatrix();
  }

  function buildRemotePlayer(name: string): THREE.Group {
    const g = new THREE.Group();
    const skinColor = 0x3a1a08;
    const armorColor = 0x8a1010;
    const armorTrimColor = 0xc09020;

    const legMat = new THREE.MeshLambertMaterial({ color: 0x2a1006 });
    const legL = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.1, 0.7, 7), legMat);
    legL.position.set(-0.17, 0.4, 0);
    g.add(legL);
    const legR = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.1, 0.7, 7), legMat);
    legR.position.set(0.17, 0.4, 0);
    g.add(legR);

    const torsoMat = new THREE.MeshLambertMaterial({ color: armorColor });
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.24, 0.8, 9), torsoMat);
    torso.position.y = 0.95;
    g.add(torso);

    const plateMat = new THREE.MeshLambertMaterial({ color: armorTrimColor });
    const plate = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.4, 0.05), plateMat);
    plate.position.set(0, 0.97, 0.27);
    g.add(plate);

    const headMat = new THREE.MeshLambertMaterial({ color: skinColor });
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 8), headMat);
    head.position.y = 1.73;
    g.add(head);

    const headdressMat = new THREE.MeshLambertMaterial({ color: 0xd09020 });
    const hd = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.4, 6), headdressMat);
    hd.position.set(0, 2.05, 0);
    g.add(hd);

    const rim = new THREE.PointLight(0x40c0ff, 0.8, 6);
    rim.position.y = 1.4;
    g.add(rim);

    g.userData.remoteName = name;
    return g;
  }

  function wireUi() {
    document.getElementById('btn-start')!.addEventListener('click', startGame);
    document.getElementById('btn-restart')!.addEventListener('click', startGame);
    document.getElementById('btn-continue')!.addEventListener('click', nextWave);

    document.getElementById('net-toggle')!.addEventListener('click', () => {
      wantMultiplayer = !wantMultiplayer;
      const b = document.getElementById('net-toggle')!;
      b.textContent = wantMultiplayer ? 'Multiplayer: ON' : 'Ligar multiplayer';
    });

    for (let i = 0; i < 6; i++) {
      el(`sk${i}`).addEventListener('click', () => useSkill(i));
    }
  }

  wireUi();

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('resize', onResize);
  document.addEventListener('mousedown', onMouseDown);
  document.addEventListener('mouseup', onMouseUp);
  document.addEventListener('mousemove', onMouseMove);

  renderer.render(scene, camera);

  return {
    destroy: () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('mousedown', onMouseDown);
      document.removeEventListener('mouseup', onMouseUp);
      document.removeEventListener('mousemove', onMouseMove);
      cancelAnimationFrame(animFrame);
      net?.close();
      renderer.dispose();
    },
  };
}

function createInitialState(): GameState {
  return {
    xp: 0,
    xpNext: 100,
    level: 1,
    score: 0,
    wave: 1,
    killed: 0,
    running: true,
    gameOver: false,
  };
}

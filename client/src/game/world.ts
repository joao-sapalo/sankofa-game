import * as THREE from 'three';
import type { Collider } from './entities';

export type WorldRefs = {
  colliders: Collider[];
  shrine: THREE.Group;
  shrinePos: THREE.Vector3;
  shrineLight: THREE.PointLight;
  shrineOrb: THREE.Mesh;
  fires: THREE.Group[];
};

export function buildWorld(scene: THREE.Scene): WorldRefs {
  const colliders: Collider[] = [];

  const groundGeo = new THREE.PlaneGeometry(120, 120, 40, 40);
  const pos = groundGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const dist = Math.sqrt(x * x + z * z);
    if (dist > 5) {
      pos.setY(i, Math.sin(x * 0.15) * Math.cos(z * 0.15) * 0.6 + Math.sin(x * 0.3 + z * 0.2) * 0.3);
    }
  }
  groundGeo.computeVertexNormals();
  const ground = new THREE.Mesh(groundGeo, new THREE.MeshLambertMaterial({ color: 0x4a2a08 }));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  const patchColors = [0x3a2006, 0x5a3210, 0x4a2808, 0x622c08, 0x3a1e04];
  for (let i = 0; i < 120; i++) {
    const patch = new THREE.Mesh(
      new THREE.CircleGeometry(0.4 + Math.random() * 1.2, 7),
      new THREE.MeshLambertMaterial({ color: patchColors[Math.floor(Math.random() * patchColors.length)] }),
    );
    patch.rotation.x = -Math.PI / 2;
    patch.position.set((Math.random() - 0.5) * 100, 0.02, (Math.random() - 0.5) * 100);
    scene.add(patch);
  }

  function makeTree(x: number, z: number, scale = 1) {
    const g = new THREE.Group();
    const h = (2.5 + Math.random() * 2) * scale;
    const rBot = (0.35 + Math.random() * 0.2) * scale;
    const rTop = (0.25 + Math.random() * 0.1) * scale;

    const trunkMat = new THREE.MeshLambertMaterial({ color: 0x5a3412 });
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, h, 8), trunkMat);
    trunk.position.y = h / 2;
    trunk.castShadow = true;
    g.add(trunk);

    for (let r = 0; r < 4; r++) {
      const root = new THREE.Mesh(new THREE.CylinderGeometry(0.06 * scale, 0.1 * scale, 0.7 * scale, 5), trunkMat);
      const angle = (r / 4) * Math.PI * 2;
      root.position.set(Math.cos(angle) * rBot * 0.8, 0.15, Math.sin(angle) * rBot * 0.8);
      root.rotation.z = Math.cos(angle) * 0.4;
      root.rotation.x = Math.sin(angle) * 0.4;
      g.add(root);
    }

    const canopyColor = new THREE.MeshLambertMaterial({ color: 0x1e5208 });
    const canopyDark = new THREE.MeshLambertMaterial({ color: 0x143806 });
    const topY = h + 0.3 * scale;
    const cr = (1.2 + Math.random() * 0.8) * scale;
    const canopy = new THREE.Mesh(new THREE.SphereGeometry(cr, 9, 7), canopyColor);
    canopy.position.y = topY + cr * 0.5;
    canopy.castShadow = true;
    g.add(canopy);
    for (let s = 0; s < 3; s++) {
      const off = new THREE.Vector3(
        (Math.random() - 0.5) * cr,
        (Math.random() - 0.5) * cr * 0.5,
        (Math.random() - 0.5) * cr,
      );
      const sub = new THREE.Mesh(new THREE.SphereGeometry(cr * 0.6 + Math.random() * 0.3, 7, 6), canopyDark);
      sub.position.copy(canopy.position).add(off);
      sub.castShadow = true;
      g.add(sub);
    }

    g.position.set(x, 0, z);
    g.rotation.y = Math.random() * Math.PI * 2;
    scene.add(g);
    colliders.push({ x, z, r: rBot * 1.5 + 0.3 });
  }

  for (let i = 0; i < 45; i++) {
    let tx: number;
    let tz: number;
    do {
      tx = (Math.random() - 0.5) * 90;
      tz = (Math.random() - 0.5) * 90;
    } while (Math.sqrt(tx * tx + tz * tz) < 10);
    makeTree(tx, tz, 0.7 + Math.random() * 0.8);
  }

  function makeRock(x: number, z: number, size = 1) {
    const geo = new THREE.DodecahedronGeometry(size * (0.4 + Math.random() * 0.5), 1);
    const p2 = geo.attributes.position;
    for (let i = 0; i < p2.count; i++) {
      p2.setY(i, p2.getY(i) * (0.7 + Math.random() * 0.5));
    }
    geo.computeVertexNormals();
    const rock = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: 0x6a5030 }));
    rock.position.set(x, size * 0.2, z);
    rock.rotation.set(Math.random(), Math.random(), Math.random());
    rock.castShadow = true;
    rock.receiveShadow = true;
    scene.add(rock);
    if (size > 0.7) colliders.push({ x, z, r: size * 0.5 + 0.2 });
  }
  for (let i = 0; i < 40; i++) {
    const rx = (Math.random() - 0.5) * 80;
    const rz = (Math.random() - 0.5) * 80;
    if (Math.sqrt(rx * rx + rz * rz) < 8) continue;
    makeRock(rx, rz, 0.5 + Math.random() * 1.5);
  }

  function makeHut(x: number, z: number) {
    const g = new THREE.Group();
    const wallMat = new THREE.MeshLambertMaterial({ color: 0x8a6030 });
    const roofMat = new THREE.MeshLambertMaterial({ color: 0x6a3810 });
    const wall = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.6, 2, 10), wallMat);
    wall.position.y = 1;
    wall.castShadow = true;
    g.add(wall);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(2, 1.8, 10), roofMat);
    roof.position.y = 2.9;
    roof.castShadow = true;
    g.add(roof);
    const door = new THREE.Mesh(
      new THREE.BoxGeometry(0.5, 1, 0.1),
      new THREE.MeshLambertMaterial({ color: 0x3a1a08 }),
    );
    door.position.set(0, 0.5, 1.55);
    g.add(door);
    g.position.set(x, 0, z);
    scene.add(g);
    colliders.push({ x, z, r: 1.8 });
  }
  const villageCenters = [
    { x: 8, z: 8 },
    { x: 12, z: 5 },
    { x: 6, z: 12 },
    { x: 14, z: 11 },
  ];
  villageCenters.forEach((v) => makeHut(v.x, v.z));

  const fires: THREE.Group[] = [];
  function makeFire(x: number, z: number) {
    const g = new THREE.Group();
    for (let i = 0; i < 3; i++) {
      const log = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.1, 1, 6),
        new THREE.MeshLambertMaterial({ color: 0x4a2a08 }),
      );
      log.rotation.z = Math.PI / 2;
      log.rotation.y = (i / 3) * Math.PI;
      log.position.set(Math.cos((i / 3) * Math.PI * 2) * 0.3, 0.1, Math.sin((i / 3) * Math.PI * 2) * 0.3);
      g.add(log);
    }
    const fireLight = new THREE.PointLight(0xff6010, 2.5, 10);
    fireLight.position.y = 0.8;
    g.add(fireLight);
    g.position.set(x, 0, z);
    g.userData.fireLight = fireLight;
    scene.add(g);
    return g;
  }
  fires.push(makeFire(10, 9), makeFire(-5, 3), makeFire(3, -8));

  function makeRuin(x: number, z: number) {
    const mat = new THREE.MeshLambertMaterial({ color: 0x7a6040 });
    const heights = [1.5, 2.5, 1, 3, 0.8];
    for (let i = 0; i < 5; i++) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.28, heights[i], 7), mat);
      const angle = (i / 5) * Math.PI * 2;
      col.position.set(x + Math.cos(angle) * 2.5, heights[i] / 2, z + Math.sin(angle) * 2.5);
      col.castShadow = true;
      scene.add(col);
    }
    const fallen = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.28, 3, 7), mat);
    fallen.rotation.z = Math.PI / 2;
    fallen.position.set(x + 1, 0.25, z + 0.5);
    scene.add(fallen);
    colliders.push({ x, z, r: 2.8 });
  }
  makeRuin(-15, -12);
  makeRuin(20, -18);

  const riverMat = new THREE.MeshLambertMaterial({ color: 0x204860, transparent: true, opacity: 0.75 });
  const river = new THREE.Mesh(new THREE.PlaneGeometry(80, 4, 20, 2), riverMat);
  river.rotation.x = -Math.PI / 2;
  river.position.set(0, 0.15, -30);
  scene.add(river);
  colliders.push({ x: 0, z: -30, r: 2.5 });

  const shrine = new THREE.Group();
  const shrineMat = new THREE.MeshLambertMaterial({ color: 0xc09030 });
  const shrineDarkMat = new THREE.MeshLambertMaterial({ color: 0x8a6020 });
  const shrineBase = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.5, 0.5, 12), shrineDarkMat);
  shrineBase.position.y = 0.25;
  shrine.add(shrineBase);
  const shrineStep = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 2, 0.3, 12), shrineDarkMat);
  shrineStep.position.y = 0.65;
  shrine.add(shrineStep);
  const obelisk = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.3, 3.5, 4), shrineMat);
  obelisk.position.y = 2.6;
  shrine.add(obelisk);
  const shrineOrb = new THREE.Mesh(new THREE.SphereGeometry(0.35, 12, 10), new THREE.MeshBasicMaterial({ color: 0xfff0a0 }));
  shrineOrb.position.y = 4.5;
  shrine.add(shrineOrb);
  for (let i = 0; i < 4; i++) {
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.15, 2.8, 7), shrineDarkMat);
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    pillar.position.set(Math.cos(a) * 1.5, 1.6, Math.sin(a) * 1.5);
    shrine.add(pillar);
  }
  const shrineLight = new THREE.PointLight(0xffc850, 3.5, 18);
  shrineLight.position.set(0, 5, 0);
  shrine.add(shrineLight);
  shrine.position.set(0, 0, -22);
  scene.add(shrine);

  return {
    colliders,
    shrine,
    shrinePos: new THREE.Vector3(0, 0, -22),
    shrineLight,
    shrineOrb,
    fires,
  };
}

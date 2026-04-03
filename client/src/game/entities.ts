import * as THREE from 'three';

export type Collider = { x: number; z: number; r: number };

export function buildPlayer(): THREE.Group {
  const g = new THREE.Group();
  const skinColor = 0x3a1a08;
  const armorColor = 0x8a1010;
  const armorTrimColor = 0xc09020;
  const cloakColor = 0x6a0808;

  const legMat = new THREE.MeshLambertMaterial({ color: 0x2a1006 });
  const legL = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.1, 0.7, 7), legMat);
  legL.position.set(-0.17, 0.4, 0);
  legL.castShadow = true;
  g.add(legL);
  const legR = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.1, 0.7, 7), legMat);
  legR.position.set(0.17, 0.4, 0);
  legR.castShadow = true;
  g.add(legR);
  g.userData.legL = legL;
  g.userData.legR = legR;

  const bootMat = new THREE.MeshLambertMaterial({ color: 0x1a0a04 });
  const bootL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.28), bootMat);
  bootL.position.set(-0.17, 0.08, 0.04);
  g.add(bootL);
  const bootR = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.28), bootMat);
  bootR.position.set(0.17, 0.08, 0.04);
  g.add(bootR);

  const torsoMat = new THREE.MeshLambertMaterial({ color: armorColor });
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.24, 0.8, 9), torsoMat);
  torso.position.y = 0.95;
  torso.castShadow = true;
  g.add(torso);

  const plateMat = new THREE.MeshLambertMaterial({ color: armorTrimColor });
  const plate = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.4, 0.05), plateMat);
  plate.position.set(0, 0.97, 0.27);
  g.add(plate);

  const pauldronMat = new THREE.MeshLambertMaterial({ color: 0xa01808 });
  const pauldronL = new THREE.Mesh(new THREE.SphereGeometry(0.18, 7, 6), pauldronMat);
  pauldronL.position.set(-0.35, 1.18, 0);
  pauldronL.scale.set(1, 0.7, 1);
  g.add(pauldronL);
  const pauldronR = new THREE.Mesh(new THREE.SphereGeometry(0.18, 7, 6), pauldronMat);
  pauldronR.position.set(0.35, 1.18, 0);
  pauldronR.scale.set(1, 0.7, 1);
  g.add(pauldronR);

  const armMat = new THREE.MeshLambertMaterial({ color: skinColor });
  const armL = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.08, 0.65, 7), armMat);
  armL.position.set(-0.38, 0.88, -0.05);
  armL.rotation.z = 0.25;
  armL.castShadow = true;
  g.add(armL);
  const armR = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.08, 0.65, 7), armMat);
  armR.position.set(0.38, 0.88, -0.05);
  armR.rotation.z = -0.25;
  armR.castShadow = true;
  g.add(armR);
  g.userData.armL = armL;
  g.userData.armR = armR;

  const cloakMat = new THREE.MeshLambertMaterial({ color: cloakColor, side: THREE.DoubleSide });
  const cloakGeo = new THREE.ConeGeometry(0.36, 0.9, 7, 1, true);
  const cloak = new THREE.Mesh(cloakGeo, cloakMat);
  cloak.position.set(0, 0.72, -0.08);
  g.add(cloak);

  const neck = new THREE.Mesh(
    new THREE.CylinderGeometry(0.1, 0.12, 0.2, 7),
    new THREE.MeshLambertMaterial({ color: skinColor }),
  );
  neck.position.y = 1.43;
  g.add(neck);

  const headMat = new THREE.MeshLambertMaterial({ color: skinColor });
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 8), headMat);
  head.position.y = 1.73;
  head.castShadow = true;
  g.add(head);
  g.userData.head = head;

  const paintMat = new THREE.MeshBasicMaterial({ color: 0xd08020 });
  const paint = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.1), paintMat);
  paint.position.set(0, 1.76, 0.25);
  g.add(paint);

  const headdressMat = new THREE.MeshLambertMaterial({ color: 0xd09020 });
  const hd = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.4, 6), headdressMat);
  hd.position.set(0, 2.05, 0);
  g.add(hd);
  const hdL = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.3, 5), headdressMat);
  hdL.position.set(-0.18, 1.98, 0);
  hdL.rotation.z = 0.4;
  g.add(hdL);
  const hdR = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.3, 5), headdressMat);
  hdR.position.set(0.18, 1.98, 0);
  hdR.rotation.z = -0.4;
  g.add(hdR);

  const necklaceMat = new THREE.MeshLambertMaterial({ color: 0xd0a020 });
  const necklaceGeo = new THREE.TorusGeometry(0.18, 0.025, 6, 16);
  const necklace = new THREE.Mesh(necklaceGeo, necklaceMat);
  necklace.position.set(0, 1.45, 0);
  necklace.rotation.x = Math.PI / 2.5;
  g.add(necklace);

  const spearMat = new THREE.MeshLambertMaterial({ color: 0x7a5818 });
  const spear = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.6, 6), spearMat);
  spear.position.set(0.45, 1.1, 0);
  spear.rotation.z = 0.1;
  g.add(spear);
  const spearTip = new THREE.Mesh(
    new THREE.ConeGeometry(0.1, 0.45, 5),
    new THREE.MeshLambertMaterial({ color: 0xc8c8c8 }),
  );
  spearTip.position.set(0.48, 2.45, 0);
  g.add(spearTip);
  const spearBase = new THREE.Mesh(
    new THREE.SphereGeometry(0.07, 6, 5),
    new THREE.MeshLambertMaterial({ color: 0xc09020 }),
  );
  spearBase.position.set(0.42, -0.15, 0);
  g.add(spearBase);
  g.userData.spear = spear;

  const shieldMat = new THREE.MeshLambertMaterial({ color: 0x8a1010 });
  const shield = new THREE.Mesh(new THREE.CircleGeometry(0.32, 8), shieldMat);
  shield.position.set(-0.52, 1.0, 0.1);
  shield.rotation.y = 0.5;
  g.add(shield);
  const shieldRim = new THREE.Mesh(
    new THREE.TorusGeometry(0.32, 0.04, 6, 12),
    new THREE.MeshLambertMaterial({ color: 0xc09020 }),
  );
  shieldRim.position.copy(shield.position);
  shieldRim.rotation.copy(shield.rotation);
  g.add(shieldRim);
  g.userData.shield = shield;
  g.userData.shieldRim = shieldRim;

  const glow = new THREE.PointLight(0x4060ff, 0, 6);
  glow.position.y = 1.2;
  g.add(glow);
  g.userData.glow = glow;

  const aura = new THREE.Mesh(
    new THREE.SphereGeometry(1.2, 12, 10),
    new THREE.MeshBasicMaterial({ color: 0x4080ff, transparent: true, opacity: 0, wireframe: true }),
  );
  aura.position.y = 1;
  g.add(aura);
  g.userData.aura = aura;

  return g;
}

export function buildRemotePlayer(_name: string): THREE.Group {
  const g = buildPlayer();
  const rim = new THREE.PointLight(0x40c0ff, 0.8, 6);
  rim.position.y = 1.4;
  g.add(rim);
  g.userData.remoteName = _name;
  return g;
}

export function buildEnemy(type: number): THREE.Group {
  const g = new THREE.Group();
  const types = [
    { body: 0x6a1808, head: 0x3a1208, armor: 0x8a2010, accent: 0xd04010, weapon: 'axe' as const },
    { body: 0x1a3a5a, head: 0x1a2a3a, armor: 0x2a5080, accent: 0x60a0d0, weapon: 'bow' as const },
    { body: 0x401060, head: 0x280840, armor: 0x602090, accent: 0xc040ff, weapon: 'staff' as const },
    { body: 0x3a1a08, head: 0x2a1008, armor: 0xb04010, accent: 0xffc020, weapon: 'axe' as const },
  ];
  const t = types[Math.min(type, types.length - 1)];

  const skinMat = new THREE.MeshLambertMaterial({ color: t.head });
  const bodyMat = new THREE.MeshLambertMaterial({ color: t.body });
  const armorMat = new THREE.MeshLambertMaterial({ color: t.armor });
  const accentMat = new THREE.MeshLambertMaterial({ color: t.accent });

  const legL = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.65, 6), bodyMat);
  legL.position.set(-0.16, 0.38, 0);
  g.add(legL);
  const legR = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.65, 6), bodyMat);
  legR.position.set(0.16, 0.38, 0);
  g.add(legR);
  g.userData.legL = legL;
  g.userData.legR = legR;

  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.22, 0.75, 8), armorMat);
  body.position.y = 0.93;
  g.add(body);

  const armL = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.08, 0.6, 6), bodyMat);
  armL.position.set(-0.36, 0.85, 0);
  armL.rotation.z = 0.2;
  g.add(armL);
  const armR = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.08, 0.6, 6), bodyMat);
  armR.position.set(0.36, 0.85, 0);
  armR.rotation.z = -0.2;
  g.add(armR);
  g.userData.armR = armR;

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.25, 9, 7), skinMat);
  head.position.y = 1.65;
  g.add(head);

  const helm = new THREE.Mesh(new THREE.SphereGeometry(0.27, 9, 5, 0, Math.PI * 2, 0, Math.PI / 2), armorMat);
  helm.position.y = 1.65;
  g.add(helm);

  const trim = new THREE.Mesh(
    new THREE.TorusGeometry(0.27, 0.03, 5, 14, Math.PI),
    accentMat,
  );
  trim.position.y = 1.65;
  trim.rotation.x = Math.PI / 2;
  g.add(trim);

  const wMat = new THREE.MeshLambertMaterial({ color: t.accent });
  if (t.weapon === 'axe') {
    const handle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.05, 1.4, 6),
      new THREE.MeshLambertMaterial({ color: 0x5a3010 }),
    );
    handle.position.set(0.42, 0.95, 0);
    handle.rotation.z = 0.1;
    g.add(handle);
    const blade = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.5, 5), wMat);
    blade.position.set(0.45, 1.72, 0);
    blade.rotation.z = Math.PI / 2;
    g.add(blade);
  } else if (t.weapon === 'bow') {
    const bow = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.04, 5, 14, Math.PI * 1.2), wMat);
    bow.position.set(0.42, 1, 0);
    bow.rotation.z = Math.PI / 2 + 0.3;
    g.add(bow);
  } else if (t.weapon === 'staff') {
    const staff = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.05, 2, 6),
      new THREE.MeshLambertMaterial({ color: 0x3a1a60 }),
    );
    staff.position.set(0.42, 1, 0);
    staff.rotation.z = 0.1;
    g.add(staff);
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 7), new THREE.MeshBasicMaterial({ color: t.accent }));
    orb.position.set(0.45, 2.06, 0);
    g.add(orb);
    const orbLight = new THREE.PointLight(t.accent, 1.5, 4);
    orbLight.position.copy(orb.position);
    g.add(orbLight);
  }

  const hpBg = new THREE.Mesh(new THREE.BoxGeometry(1, 0.1, 0.05), new THREE.MeshBasicMaterial({ color: 0x330000 }));
  hpBg.position.set(0, 2.4, 0);
  g.add(hpBg);
  const hpFg = new THREE.Mesh(new THREE.BoxGeometry(1, 0.1, 0.06), new THREE.MeshBasicMaterial({ color: 0xff2020 }));
  hpFg.position.set(0, 2.41, 0);
  g.add(hpFg);
  g.userData.hpFg = hpFg;

  return g;
}

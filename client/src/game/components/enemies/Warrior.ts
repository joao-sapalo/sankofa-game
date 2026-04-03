import * as THREE from 'three';
import { EnemyBase, type EnemyConfig } from './EnemyBase';

export const WARRIOR_CONFIG: EnemyConfig = {
  type: 'warrior',
  hp: 45,
  speed: 2.4,
  damage: 9,
  reward: 12,
  range: 2.2,
  ranged: false,
  projCd: 0,
};

export class Warrior extends EnemyBase {
  constructor() {
    super(WARRIOR_CONFIG);
  }

  protected buildModel(): void {
    const bodyColor = 0x6a1808;
    const headColor = 0x3a1208;
    const armorColor = 0x8a2010;
    const accentColor = 0xd04010;

    const skinMat = new THREE.MeshLambertMaterial({ color: headColor });
    const bodyMat = new THREE.MeshLambertMaterial({ color: bodyColor });
    const armorMat = new THREE.MeshLambertMaterial({ color: armorColor });
    const accentMat = new THREE.MeshLambertMaterial({ color: accentColor });

    const legL = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.65, 6), bodyMat);
    legL.position.set(-0.16, 0.38, 0);
    this.mesh.add(legL);

    const legR = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.65, 6), bodyMat);
    legR.position.set(0.16, 0.38, 0);
    this.mesh.add(legR);
    this.mesh.userData.legL = legL;
    this.mesh.userData.legR = legR;

    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.22, 0.75, 8), armorMat);
    body.position.y = 0.93;
    this.mesh.add(body);

    const armL = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.08, 0.6, 6), bodyMat);
    armL.position.set(-0.36, 0.85, 0);
    armL.rotation.z = 0.2;
    this.mesh.add(armL);
    const armR = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.08, 0.6, 6), bodyMat);
    armR.position.set(0.36, 0.85, 0);
    armR.rotation.z = -0.2;
    this.mesh.add(armR);
    this.mesh.userData.armR = armR;

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.25, 9, 7), skinMat);
    head.position.y = 1.65;
    this.mesh.add(head);

    const helm = new THREE.Mesh(
      new THREE.SphereGeometry(0.27, 9, 5, 0, Math.PI * 2, 0, Math.PI / 2),
      armorMat
    );
    helm.position.y = 1.65;
    this.mesh.add(helm);

    const trim = new THREE.Mesh(
      new THREE.TorusGeometry(0.27, 0.03, 5, 14, Math.PI),
      accentMat
    );
    trim.position.y = 1.65;
    trim.rotation.x = Math.PI / 2;
    this.mesh.add(trim);

    const handleMat = new THREE.MeshLambertMaterial({ color: 0x5a3010 });
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.4, 6), handleMat);
    handle.position.set(0.42, 0.95, 0);
    handle.rotation.z = 0.1;
    this.mesh.add(handle);

    const blade = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.5, 5), accentMat);
    blade.position.set(0.45, 1.72, 0);
    blade.rotation.z = Math.PI / 2;
    this.mesh.add(blade);
    this.mesh.userData.weapon = blade;

    const hpBg = new THREE.Mesh(
      new THREE.BoxGeometry(1, 0.1, 0.05),
      new THREE.MeshBasicMaterial({ color: 0x330000 })
    );
    hpBg.position.set(0, 2.4, 0);
    this.mesh.add(hpBg);

    const hpFg = new THREE.Mesh(
      new THREE.BoxGeometry(1, 0.1, 0.06),
      new THREE.MeshBasicMaterial({ color: 0xff2020 })
    );
    hpFg.position.set(0, 2.41, 0);
    this.mesh.add(hpFg);
    this.mesh.userData.hpFg = hpFg;

    const bones: import('../../animation').LimbBones = {
      legL,
      legR,
      armL,
      armR,
      head,
    };
    this.proceduralAnimator.setBones(bones);
  }

  protected setupAI(): void {
    // Warrior uses basic pursue behavior defined in base class
  }

  getAttackDamage(): number {
    return this.config.damage;
  }

  shouldAttack(): boolean {
    return (
      !this.config.ranged &&
      this.mesh.position.distanceTo(this.targetPosition ?? new THREE.Vector3()) < this.config.range &&
      this.state.atkCd <= 0
    );
  }

  shouldRangedAttack(): boolean {
    return false;
  }

  getProjectileColor(): number {
    return 0xff2020;
  }

  performAttack(): void {
    this.state.atkCd = 1.6;
  }

  performRangedAttack(): void {
    // Warrior doesn't do ranged attacks
  }

  updateHPBar(): void {
    const hpFg = this.mesh.userData.hpFg as THREE.Mesh;
    if (hpFg) {
      const ratio = this.state.hp / this.state.maxHp;
      hpFg.scale.x = ratio;
      hpFg.position.x = -0.5 * (1 - ratio);
    }
  }
}

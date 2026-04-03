import * as THREE from 'three';
import { EnemyBase, type EnemyConfig } from './EnemyBase';

export const MAGE_CONFIG: EnemyConfig = {
  type: 'mage',
  hp: 22,
  speed: 1.5,
  damage: 14,
  reward: 22,
  range: 12,
  ranged: true,
  projCd: 3.2,
};

export class Mage extends EnemyBase {
  private orbLight: THREE.PointLight | null = null;
  private orb: THREE.Mesh | null = null;

  constructor() {
    super(MAGE_CONFIG);
  }

  protected buildModel(): void {
    const bodyColor = 0x401060;
    const headColor = 0x280840;
    const armorColor = 0x602090;
    const accentColor = 0xc040ff;

    const skinMat = new THREE.MeshLambertMaterial({ color: headColor });
    const bodyMat = new THREE.MeshLambertMaterial({ color: bodyColor });
    const armorMat = new THREE.MeshLambertMaterial({ color: armorColor });

    const legL = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.07, 0.55, 5), bodyMat);
    legL.position.set(-0.12, 0.32, 0);
    this.mesh.add(legL);

    const legR = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.07, 0.55, 5), bodyMat);
    legR.position.set(0.12, 0.32, 0);
    this.mesh.add(legR);
    this.mesh.userData.legL = legL;
    this.mesh.userData.legR = legR;

    const robe = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.35, 1.2, 8), armorMat);
    robe.position.y = 0.75;
    this.mesh.add(robe);

    const armL = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.5, 5), bodyMat);
    armL.position.set(-0.28, 0.8, 0);
    armL.rotation.z = 0.1;
    this.mesh.add(armL);
    const armR = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.5, 5), bodyMat);
    armR.position.set(0.28, 0.8, 0);
    armR.rotation.z = -0.1;
    this.mesh.add(armR);
    this.mesh.userData.armL = armL;
    this.mesh.userData.armR = armR;

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 6), skinMat);
    head.position.y = 1.6;
    this.mesh.add(head);

    const hood = new THREE.Mesh(
      new THREE.ConeGeometry(0.3, 0.5, 6),
      armorMat
    );
    hood.position.y = 1.85;
    this.mesh.add(hood);

    const staffMat = new THREE.MeshLambertMaterial({ color: 0x3a1a60 });
    const staff = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.8, 5), staffMat);
    staff.position.set(0.38, 0.9, 0);
    staff.rotation.z = 0.1;
    this.mesh.add(staff);

    this.orb = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 8, 7),
      new THREE.MeshBasicMaterial({ color: accentColor })
    );
    this.orb.position.set(0.42, 1.9, 0);
    this.mesh.add(this.orb);
    this.mesh.userData.weapon = this.orb;

    this.orbLight = new THREE.PointLight(accentColor, 1.5, 4);
    this.orbLight.position.copy(this.orb.position);
    this.mesh.add(this.orbLight);

    const hpBg = new THREE.Mesh(
      new THREE.BoxGeometry(0.7, 0.08, 0.04),
      new THREE.MeshBasicMaterial({ color: 0x330000 })
    );
    hpBg.position.set(0, 2.4, 0);
    this.mesh.add(hpBg);

    const hpFg = new THREE.Mesh(
      new THREE.BoxGeometry(0.7, 0.08, 0.05),
      new THREE.MeshBasicMaterial({ color: 0xc040ff })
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
    // Mage stays at medium distance and casts spells
  }

  protected updateAI(dt: number, targetPos: THREE.Vector3): void {
    this.targetPosition = targetPos;
    const dir = targetPos.clone().sub(this.mesh.position);
    const distance = dir.length();
    dir.normalize();

    this.mesh.rotation.y = Math.atan2(dir.x, dir.z) + Math.PI;

    const idealDist = 8;
    if (distance > idealDist + 1) {
      this.isMoving = true;
      this.mesh.position.add(dir.multiplyScalar(this.config.speed * dt));
    } else if (distance < idealDist - 1) {
      this.isMoving = true;
      this.mesh.position.add(dir.clone().negate().multiplyScalar(this.config.speed * dt));
    } else {
      this.isMoving = false;
    }

    if (this.orbLight) {
      this.orbLight.intensity = 1.5 + Math.sin(Date.now() * 0.005) * 0.5;
    }
  }

  getAttackDamage(): number {
    return this.config.damage;
  }

  shouldAttack(): boolean {
    return false;
  }

  shouldRangedAttack(): boolean {
    const dist = this.mesh.position.distanceTo(this.targetPosition ?? new THREE.Vector3());
    return this.config.ranged && dist < this.config.range && this.state.projTimer <= 0;
  }

  getProjectileColor(): number {
    return 0xb040ff;
  }

  performAttack(): void {
    // Mage doesn't do melee attacks
  }

  performRangedAttack(): void {
    this.state.projTimer = this.config.projCd;
    if (this.orbLight) {
      this.orbLight.intensity = 3;
      setTimeout(() => {
        if (this.orbLight) this.orbLight.intensity = 1.5;
      }, 200);
    }
  }

  updateHPBar(): void {
    const hpFg = this.mesh.userData.hpFg as THREE.Mesh;
    if (hpFg) {
      const ratio = this.state.hp / this.state.maxHp;
      hpFg.scale.x = ratio;
      hpFg.position.x = -0.35 * (1 - ratio);
    }
  }
}

import * as THREE from 'three';
import { EnemyBase, type EnemyConfig } from './EnemyBase';

export const ARCHER_CONFIG: EnemyConfig = {
  type: 'archer',
  hp: 28,
  speed: 1.8,
  damage: 7,
  reward: 16,
  range: 14,
  ranged: true,
  projCd: 2.8,
};

export class Archer extends EnemyBase {
  private fleeThreshold = 6;

  constructor() {
    super(ARCHER_CONFIG);
  }

  protected buildModel(): void {
    const bodyColor = 0x1a3a5a;
    const headColor = 0x1a2a3a;
    const armorColor = 0x2a5080;
    const accentColor = 0x60a0d0;

    const skinMat = new THREE.MeshLambertMaterial({ color: headColor });
    const bodyMat = new THREE.MeshLambertMaterial({ color: bodyColor });
    const armorMat = new THREE.MeshLambertMaterial({ color: armorColor });
    const accentMat = new THREE.MeshLambertMaterial({ color: accentColor });

    const legL = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.08, 0.6, 6), bodyMat);
    legL.position.set(-0.14, 0.35, 0);
    this.mesh.add(legL);

    const legR = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.08, 0.6, 6), bodyMat);
    legR.position.set(0.14, 0.35, 0);
    this.mesh.add(legR);
    this.mesh.userData.legL = legL;
    this.mesh.userData.legR = legR;

    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.18, 0.7, 7), armorMat);
    body.position.y = 0.88;
    this.mesh.add(body);

    const armL = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.06, 0.55, 5), bodyMat);
    armL.position.set(-0.32, 0.82, 0);
    armL.rotation.z = 0.15;
    this.mesh.add(armL);
    const armR = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.06, 0.55, 5), bodyMat);
    armR.position.set(0.32, 0.82, 0);
    armR.rotation.z = -0.15;
    this.mesh.add(armR);
    this.mesh.userData.armL = armL;
    this.mesh.userData.armR = armR;

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 6), skinMat);
    head.position.y = 1.55;
    this.mesh.add(head);

    const helm = new THREE.Mesh(
      new THREE.ConeGeometry(0.24, 0.4, 6),
      armorMat
    );
    helm.position.y = 1.75;
    this.mesh.add(helm);

    const bow = new THREE.Mesh(
      new THREE.TorusGeometry(0.35, 0.04, 5, 14, Math.PI * 1.2),
      accentMat
    );
    bow.position.set(0.4, 1, 0);
    bow.rotation.z = Math.PI / 2 + 0.3;
    this.mesh.add(bow);
    this.mesh.userData.weapon = bow;

    const hpBg = new THREE.Mesh(
      new THREE.BoxGeometry(0.8, 0.08, 0.04),
      new THREE.MeshBasicMaterial({ color: 0x330000 })
    );
    hpBg.position.set(0, 2.2, 0);
    this.mesh.add(hpBg);

    const hpFg = new THREE.Mesh(
      new THREE.BoxGeometry(0.8, 0.08, 0.05),
      new THREE.MeshBasicMaterial({ color: 0x30a0e0 })
    );
    hpFg.position.set(0, 2.21, 0);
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
    // Archer-specific behavior in updateAI override
  }

  protected updateAI(dt: number, targetPos: THREE.Vector3): void {
    this.targetPosition = targetPos;
    const dir = targetPos.clone().sub(this.mesh.position);
    const distance = dir.length();
    dir.normalize();

    this.mesh.rotation.y = Math.atan2(dir.x, dir.z) + Math.PI;

    if (this.config.ranged && distance < this.fleeThreshold) {
      const fleeDir = dir.clone().negate();
      this.mesh.position.add(fleeDir.multiplyScalar(this.config.speed * dt));
      this.isMoving = true;
    } else if (distance > this.config.range) {
      this.isMoving = true;
      this.mesh.position.add(dir.multiplyScalar(this.config.speed * dt));
    } else {
      this.isMoving = false;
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
    return 0x4090e0;
  }

  performAttack(): void {
    // Archer doesn't do melee attacks
  }

  performRangedAttack(): void {
    this.state.projTimer = this.config.projCd;
  }

  updateHPBar(): void {
    const hpFg = this.mesh.userData.hpFg as THREE.Mesh;
    if (hpFg) {
      const ratio = this.state.hp / this.state.maxHp;
      hpFg.scale.x = ratio;
      hpFg.position.x = -0.4 * (1 - ratio);
    }
  }
}

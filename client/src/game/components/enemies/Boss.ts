import * as THREE from 'three';
import { EnemyBase, type EnemyConfig } from './EnemyBase';

export const BOSS_CONFIG: EnemyConfig = {
  type: 'boss',
  hp: 90,
  speed: 2.0,
  damage: 16,
  reward: 40,
  range: 2.5,
  ranged: false,
  projCd: 0,
};

export class Boss extends EnemyBase {
  private phase = 1;
  private spinAttackTimer = 0;
  private spinAttackCooldown = 4;
  private isSpinning = false;
  private spinProgress = 0;

  constructor() {
    super(BOSS_CONFIG);
  }

  protected buildModel(): void {
    const bodyColor = 0x3a1a08;
    const headColor = 0x2a1008;
    const armorColor = 0xb04010;
    const accentColor = 0xffc020;

    const skinMat = new THREE.MeshLambertMaterial({ color: headColor });
    const bodyMat = new THREE.MeshLambertMaterial({ color: bodyColor });
    const armorMat = new THREE.MeshLambertMaterial({ color: armorColor });
    const accentMat = new THREE.MeshLambertMaterial({ color: accentColor });

    const legL = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.11, 0.75, 7), bodyMat);
    legL.position.set(-0.2, 0.45, 0);
    legL.castShadow = true;
    this.mesh.add(legL);

    const legR = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.11, 0.75, 7), bodyMat);
    legR.position.set(0.2, 0.45, 0);
    legR.castShadow = true;
    this.mesh.add(legR);
    this.mesh.userData.legL = legL;
    this.mesh.userData.legR = legR;

    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.3, 1, 10), armorMat);
    torso.position.y = 1.2;
    torso.castShadow = true;
    this.mesh.add(torso);

    const shoulderL = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 7), armorMat);
    shoulderL.position.set(-0.45, 1.5, 0);
    shoulderL.scale.set(1, 0.8, 1);
    this.mesh.add(shoulderL);
    const shoulderR = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 7), armorMat);
    shoulderR.position.set(0.45, 1.5, 0);
    shoulderR.scale.set(1, 0.8, 1);
    this.mesh.add(shoulderR);

    const armL = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.1, 0.75, 7), bodyMat);
    armL.position.set(-0.48, 1.1, -0.05);
    armL.rotation.z = 0.3;
    armL.castShadow = true;
    this.mesh.add(armL);
    const armR = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.1, 0.75, 7), bodyMat);
    armR.position.set(0.48, 1.1, -0.05);
    armR.rotation.z = -0.3;
    armR.castShadow = true;
    this.mesh.add(armR);
    this.mesh.userData.armL = armL;
    this.mesh.userData.armR = armR;

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.3, 10, 8), skinMat);
    head.position.y = 2.0;
    head.castShadow = true;
    this.mesh.add(head);
    this.mesh.userData.head = head;

    const helm = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.5, 8), armorMat);
    helm.position.y = 2.35;
    this.mesh.add(helm);

    const helmSpike = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.4, 5), accentMat);
    helmSpike.position.y = 2.7;
    this.mesh.add(helmSpike);

    const handleMat = new THREE.MeshLambertMaterial({ color: 0x5a3010 });
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 2, 6), handleMat);
    handle.position.set(0.55, 1.2, 0);
    handle.rotation.z = 0.15;
    handle.castShadow = true;
    this.mesh.add(handle);

    const blade = new THREE.Mesh(new THREE.ConeGeometry(0.35, 0.7, 6), accentMat);
    blade.position.set(0.6, 2.5, 0);
    blade.rotation.z = Math.PI / 2;
    blade.castShadow = true;
    this.mesh.add(blade);
    this.mesh.userData.weapon = blade;

    const glow = new THREE.PointLight(accentColor, 0.5, 5);
    glow.position.set(0.6, 2.5, 0);
    this.mesh.add(glow);
    this.mesh.userData.glow = glow;

    const hpBg = new THREE.Mesh(
      new THREE.BoxGeometry(1.2, 0.12, 0.05),
      new THREE.MeshBasicMaterial({ color: 0x330000 })
    );
    hpBg.position.set(0, 2.9, 0);
    this.mesh.add(hpBg);

    const hpFg = new THREE.Mesh(
      new THREE.BoxGeometry(1.2, 0.12, 0.06),
      new THREE.MeshBasicMaterial({ color: 0xff6020 })
    );
    hpFg.position.set(0, 2.91, 0);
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
    // Boss has complex attack patterns
  }

  protected updateAI(dt: number, targetPos: THREE.Vector3): void {
    this.targetPosition = targetPos;
    const dir = targetPos.clone().sub(this.mesh.position);
    const distance = dir.length();
    dir.normalize();

    this.mesh.rotation.y = Math.atan2(dir.x, dir.z) + Math.PI;

    this.spinAttackTimer += dt;
    if (this.spinAttackTimer >= this.spinAttackCooldown && !this.isSpinning) {
      this.isSpinning = true;
      this.spinProgress = 0;
    }

    if (this.isSpinning) {
      this.spinProgress += dt * 2;
      if (this.spinProgress >= 1) {
        this.isSpinning = false;
        this.spinAttackTimer = 0;
      }
      this.mesh.rotation.y += dt * 12;
    } else if (distance > this.config.range + 0.5) {
      this.isMoving = true;
      this.mesh.position.add(dir.multiplyScalar(this.config.speed * dt));
    } else {
      this.isMoving = false;
    }

    this.checkPhaseChange();
  }

  private checkPhaseChange(): void {
    const hpPercent = this.state.hp / this.state.maxHp;
    if (this.phase === 1 && hpPercent < 0.5) {
      this.enterPhase(2);
    }
  }

  private enterPhase(newPhase: number): void {
    this.phase = newPhase;
    this.config.damage = 16 * (1 + (newPhase - 1) * 0.5);
    this.spinAttackCooldown = 4 - (newPhase - 1);
    
    const glow = this.mesh.userData.glow as THREE.PointLight;
    if (glow) {
      glow.intensity = 2;
    }
  }

  getAttackDamage(): number {
    const phaseBonus = this.phase === 2 ? 1.5 : 1;
    return this.config.damage * phaseBonus;
  }

  shouldAttack(): boolean {
    const dist = this.mesh.position.distanceTo(this.targetPosition ?? new THREE.Vector3());
    return !this.config.ranged && dist < this.config.range && this.state.atkCd <= 0 && !this.isSpinning;
  }

  shouldRangedAttack(): boolean {
    return false;
  }

  getProjectileColor(): number {
    return 0xffc020;
  }

  performAttack(): void {
    this.state.atkCd = 1.4;
    if (this.phase >= 2) {
      this.isSpinning = true;
      this.spinProgress = 0;
    }
  }

  performRangedAttack(): void {
    // Boss doesn't do ranged attacks
  }

  getSpinProgress(): number {
    return this.spinProgress;
  }

  isSpinningAttack(): boolean {
    return this.isSpinning;
  }

  getPhase(): number {
    return this.phase;
  }

  updateHPBar(): void {
    const hpFg = this.mesh.userData.hpFg as THREE.Mesh;
    if (hpFg) {
      const ratio = this.state.hp / this.state.maxHp;
      hpFg.scale.x = ratio;
      hpFg.position.x = -0.6 * (1 - ratio);
    }
  }
}

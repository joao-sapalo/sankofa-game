import * as THREE from 'three';
import {
  AnimationController,
  ProceduralAnimator,
  TweenAnimator,
} from '../../animation';

export type EnemyType = 'warrior' | 'archer' | 'mage' | 'boss';

export interface EnemyConfig {
  type: EnemyType;
  hp: number;
  speed: number;
  damage: number;
  reward: number;
  range: number;
  ranged: boolean;
  projCd: number;
}

export interface EnemyState {
  hp: number;
  maxHp: number;
  atkCd: number;
  projTimer: number;
  iframes: number;
}

export abstract class EnemyBase {
  public readonly mesh: THREE.Group;
  public readonly type: EnemyType;
  public state: EnemyState;
  public config: EnemyConfig;

  public readonly animationController: AnimationController;
  public readonly proceduralAnimator: ProceduralAnimator;
  public readonly tweenAnimator: TweenAnimator;

  protected isMoving = false;
  protected walkCycle = 0;
  protected velocity = new THREE.Vector3();
  protected targetPosition: THREE.Vector3 | null = null;

  constructor(config: EnemyConfig) {
    this.type = config.type;
    this.config = config;
    this.mesh = new THREE.Group();
    this.state = {
      hp: config.hp,
      maxHp: config.hp,
      atkCd: 0,
      projTimer: Math.random() * 2,
      iframes: 0,
    };

    this.animationController = new AnimationController(this.mesh);
    this.proceduralAnimator = new ProceduralAnimator({});
    this.tweenAnimator = new TweenAnimator();

    this.buildModel();
    this.setupAI();
  }

  protected abstract buildModel(): void;
  protected abstract setupAI(): void;

  update(dt: number, targetPos: THREE.Vector3): void {
    this.updateAI(dt, targetPos);
    this.updateCooldowns(dt);
    this.updateAnimation(dt);
  }

  protected updateAI(dt: number, targetPos: THREE.Vector3): void {
    this.targetPosition = targetPos;
    const dir = targetPos.clone().sub(this.mesh.position);
    const distance = dir.length();
    dir.normalize();

    this.mesh.rotation.y = Math.atan2(dir.x, dir.z) + Math.PI;

    const stopDist = this.getStopDistance(distance);
    if (distance > stopDist + 0.5) {
      this.isMoving = true;
      const moveAmount = dir.clone().multiplyScalar(this.config.speed * dt);
      this.mesh.position.add(moveAmount);
    } else {
      this.isMoving = false;
    }
  }

  protected getStopDistance(_distance: number): number {
    if (this.config.ranged) {
      return Math.min(this.config.range, 10);
    }
    return this.config.range - 0.5;
  }

  protected updateCooldowns(dt: number): void {
    if (this.state.atkCd > 0) this.state.atkCd -= dt;
    if (this.state.projTimer > 0) this.state.projTimer -= dt;
    if (this.state.iframes > 0) this.state.iframes -= dt;
  }

  protected updateAnimation(dt: number): void {
    if (this.isMoving) {
      this.walkCycle += dt * 2;
    }

    this.animationController.setState(this.isMoving ? 'walk' : 'idle');
    this.animationController.update(dt);
    this.proceduralAnimator.update(dt, this.animationController, this.isMoving);
  }

  takeDamage(amount: number): number {
    if (this.state.iframes > 0) return 0;
    this.state.hp = Math.max(0, this.state.hp - amount);
    this.state.iframes = 0.15;
    return amount;
  }

  getPosition(): THREE.Vector3 {
    return this.mesh.position.clone();
  }

  setPosition(pos: THREE.Vector3): void {
    this.mesh.position.copy(pos);
  }

  isDead(): boolean {
    return this.state.hp <= 0;
  }

  abstract getAttackDamage(): number;
  abstract shouldAttack(): boolean;
  abstract shouldRangedAttack(): boolean;
  abstract getProjectileColor(): number;
  abstract performAttack(): void;
  abstract performRangedAttack(): void;
  abstract updateHPBar(): void;
}

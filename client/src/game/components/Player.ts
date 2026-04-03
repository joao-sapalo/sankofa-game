import * as THREE from 'three';
import {
  AnimationController,
  ProceduralAnimator,
  TweenAnimator,
  BoneAttacher,
  type LimbBones,
} from '../animation';
import { assetLoader } from '../assets/AssetLoader';
import { MAX_CD } from '../constants';

export interface PlayerState {
  hp: number;
  maxHp: number;
  sp: number;
  maxSp: number;
  xp: number;
  xpNext: number;
  level: number;
  combo: number;
  comboCd: number;
  iframes: number;
  shielded: boolean;
  shieldHp: number;
}

export interface PlayerStats {
  speed: number;
  damage: number;
  defense: number;
}

export class Player {
  public readonly mesh: THREE.Group;
  public state: PlayerState;
  public stats: PlayerStats;

  public readonly animationController: AnimationController;
  public readonly proceduralAnimator: ProceduralAnimator;
  public readonly tweenAnimator: TweenAnimator;
  public readonly boneAttacher: BoneAttacher;

  public get weapon(): THREE.Object3D | null {
    return this._weapon;
  }
  public get shield(): THREE.Object3D | null {
    return this._shield;
  }
  public get glow(): THREE.PointLight | null {
    return this._glow;
  }
  public get aura(): THREE.Mesh | null {
    return this._aura;
  }

  public get isModelLoaded(): boolean {
    return this.modelLoaded;
  }

  private _weapon: THREE.Object3D | null = null;
  private _shield: THREE.Object3D | null = null;
  private _glow: THREE.PointLight | null = null;
  private _aura: THREE.Mesh | null = null;

  private isMoving = false;
  private attackAnim = 0;
  private velocity = new THREE.Vector3();

  private cooldowns: number[] = [0, 0, 0, 0, 0, 0];
  private modelLoaded = false;

  constructor() {
    this.mesh = new THREE.Group();
    this.state = this.createInitialState();
    this.stats = {
      speed: 5,
      damage: 20,
      defense: 0,
    };

    this.animationController = new AnimationController(this.mesh);
    this.proceduralAnimator = new ProceduralAnimator({});
    this.proceduralAnimator.setParentGroup(this.mesh);
    this.tweenAnimator = new TweenAnimator();
    this.boneAttacher = new BoneAttacher(this.mesh, new Map());

    console.log('[Player] Constructor: Building fallback model first...');
    this.buildModel();
    this.loadWeapons();
    
    console.log('[Player] Now async loading GLB character...');
    this.loadCharacterModel();
  }

  private createInitialState(): PlayerState {
    return {
      hp: 100,
      maxHp: 100,
      sp: 80,
      maxSp: 100,
      xp: 0,
      xpNext: 100,
      level: 1,
      combo: 0,
      comboCd: 0,
      iframes: 0,
      shielded: false,
      shieldHp: 0,
    };
  }

  private async loadCharacterModel(): Promise<void> {
    try {
      console.log('[Player] Loading GLB character model...');
      const character = await assetLoader.loadCharacter('zulu');
      console.log('[Player] GLB Character loaded:', character, 'children:', character.children.length);
      
      this.mesh.clear();
      this.mesh.add(character);
      this.modelLoaded = true;
      
      character.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          child.castShadow = true;
          child.receiveShadow = true;
          console.log('[Player] GLB Mesh:', child.name);
        }
      });
      
      character.position.set(0, 0, 0);
      const box = new THREE.Box3().setFromObject(character);
      const height = box.max.y - box.min.y;
      console.log('[Player] GLB Model height:', height);
      
      if (height > 0 && height < 10) {
        const scale = 1.8 / height;
        character.scale.setScalar(scale);
        console.log('[Player] GLB Model scaled by:', scale);
      }
      
      box.setFromObject(character);
      character.position.y = -box.min.y;
      console.log('[Player] GLB Final position y:', character.position.y);
      
      this._weapon = null;
      this._shield = null;
      this.modelLoaded = true;
      
      console.log('[Player] Replaced model, children:', this.mesh.children.length);
    } catch (error) {
      console.log('[Player] GLB load failed, keeping fallback model');
    }
  }

  private buildModel(): void {
    const skinColor = 0x3a1a08;
    const armorColor = 0x8a1010;
    const armorTrimColor = 0xc09020;
    const cloakColor = 0x6a0808;

    const legMat = new THREE.MeshLambertMaterial({ color: 0x2a1006 });
    const legL = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.1, 0.7, 7), legMat);
    legL.position.set(-0.17, 0.4, 0);
    legL.castShadow = true;
    this.mesh.add(legL);

    const legR = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.1, 0.7, 7), legMat);
    legR.position.set(0.17, 0.4, 0);
    legR.castShadow = true;
    this.mesh.add(legR);

    const bootMat = new THREE.MeshLambertMaterial({ color: 0x1a0a04 });
    const bootL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.28), bootMat);
    bootL.position.set(-0.17, 0.08, 0.04);
    this.mesh.add(bootL);
    const bootR = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.28), bootMat);
    bootR.position.set(0.17, 0.08, 0.04);
    this.mesh.add(bootR);

    const torsoMat = new THREE.MeshLambertMaterial({ color: armorColor });
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.24, 0.8, 9), torsoMat);
    torso.position.y = 0.95;
    torso.castShadow = true;
    this.mesh.add(torso);

    const plateMat = new THREE.MeshLambertMaterial({ color: armorTrimColor });
    const plate = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.4, 0.05), plateMat);
    plate.position.set(0, 0.97, 0.27);
    this.mesh.add(plate);

    const pauldronMat = new THREE.MeshLambertMaterial({ color: 0xa01808 });
    const pauldronL = new THREE.Mesh(new THREE.SphereGeometry(0.18, 7, 6), pauldronMat);
    pauldronL.position.set(-0.35, 1.18, 0);
    pauldronL.scale.set(1, 0.7, 1);
    this.mesh.add(pauldronL);
    const pauldronR = new THREE.Mesh(new THREE.SphereGeometry(0.18, 7, 6), pauldronMat);
    pauldronR.position.set(0.35, 1.18, 0);
    pauldronR.scale.set(1, 0.7, 1);
    this.mesh.add(pauldronR);

    const armMat = new THREE.MeshLambertMaterial({ color: skinColor });
    const armL = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.08, 0.65, 7), armMat);
    armL.position.set(-0.38, 0.88, -0.05);
    armL.rotation.z = 0.25;
    armL.castShadow = true;
    this.mesh.add(armL);
    const armR = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.08, 0.65, 7), armMat);
    armR.position.set(0.38, 0.88, -0.05);
    armR.rotation.z = -0.25;
    armR.castShadow = true;
    this.mesh.add(armR);

    const cloakMat = new THREE.MeshLambertMaterial({ color: cloakColor, side: THREE.DoubleSide });
    const cloakGeo = new THREE.ConeGeometry(0.36, 0.9, 7, 1, true);
    const cloak = new THREE.Mesh(cloakGeo, cloakMat);
    cloak.position.set(0, 0.72, -0.08);
    this.mesh.add(cloak);

    const neck = new THREE.Mesh(
      new THREE.CylinderGeometry(0.1, 0.12, 0.2, 7),
      new THREE.MeshLambertMaterial({ color: skinColor }),
    );
    neck.position.y = 1.43;
    this.mesh.add(neck);

    const headMat = new THREE.MeshLambertMaterial({ color: skinColor });
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 8), headMat);
    head.position.y = 1.73;
    head.castShadow = true;
    this.mesh.add(head);

    const paintMat = new THREE.MeshBasicMaterial({ color: 0xd08020 });
    const paint = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.1), paintMat);
    paint.position.set(0, 1.76, 0.25);
    this.mesh.add(paint);

    const headdressMat = new THREE.MeshLambertMaterial({ color: 0xd09020 });
    const hd = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.4, 6), headdressMat);
    hd.position.set(0, 2.05, 0);
    this.mesh.add(hd);
    const hdL = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.3, 5), headdressMat);
    hdL.position.set(-0.18, 1.98, 0);
    hdL.rotation.z = 0.4;
    this.mesh.add(hdL);
    const hdR = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.3, 5), headdressMat);
    hdR.position.set(0.18, 1.98, 0);
    hdR.rotation.z = -0.4;
    this.mesh.add(hdR);

    const necklaceMat = new THREE.MeshLambertMaterial({ color: 0xd0a020 });
    const necklaceGeo = new THREE.TorusGeometry(0.18, 0.025, 6, 16);
    const necklace = new THREE.Mesh(necklaceGeo, necklaceMat);
    necklace.position.set(0, 1.45, 0);
    necklace.rotation.x = Math.PI / 2.5;
    this.mesh.add(necklace);

    const spearMat = new THREE.MeshLambertMaterial({ color: 0x7a5818 });
    const spear = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.6, 6), spearMat);
    spear.position.set(0.45, 1.1, 0);
    spear.rotation.z = 0.1;
    this.mesh.add(spear);
    const spearTip = new THREE.Mesh(
      new THREE.ConeGeometry(0.1, 0.45, 5),
      new THREE.MeshLambertMaterial({ color: 0xc8c8c8 }),
    );
    spearTip.position.set(0.48, 2.45, 0);
    this.mesh.add(spearTip);
    const spearBase = new THREE.Mesh(
      new THREE.SphereGeometry(0.07, 6, 5),
      new THREE.MeshLambertMaterial({ color: 0xc09020 }),
    );
    spearBase.position.set(0.42, -0.15, 0);
    this.mesh.add(spearBase);
    this.mesh.userData.spear = spear;

    const shieldMat = new THREE.MeshLambertMaterial({ color: 0x8a1010 });
    const shield = new THREE.Mesh(new THREE.CircleGeometry(0.32, 8), shieldMat);
    shield.position.set(-0.52, 1.0, 0.1);
    shield.rotation.y = 0.5;
    this.mesh.add(shield);
    const shieldRim = new THREE.Mesh(
      new THREE.TorusGeometry(0.32, 0.04, 6, 12),
      new THREE.MeshLambertMaterial({ color: 0xc09020 }),
    );
    shieldRim.position.copy(shield.position);
    shieldRim.rotation.copy(shield.rotation);
    this.mesh.add(shieldRim);
    this.mesh.userData.shield = shield;
    this.mesh.userData.shieldRim = shieldRim;

    this._glow = new THREE.PointLight(0x4060ff, 0, 6);
    this._glow.position.y = 1.2;
    this.mesh.add(this._glow);
    this.mesh.userData.glow = this._glow;

    this._aura = new THREE.Mesh(
      new THREE.SphereGeometry(1.2, 12, 10),
      new THREE.MeshBasicMaterial({ color: 0x4080ff, transparent: true, opacity: 0, wireframe: true }),
    );
    this._aura.position.y = 1;
    this.mesh.add(this._aura);
    this.mesh.userData.aura = this._aura;

    const bones: LimbBones = {
      legL,
      legR,
      armL,
      armR,
      head,
    };
    this.proceduralAnimator.setBones(bones);
  }

  private async loadWeapons(): Promise<void> {
    try {
      const spear = await assetLoader.loadWeapon('spear');
      this._weapon = spear;
      this.boneAttacher.attach('rightHand', spear);
    } catch {
      console.log('Using fallback procedural weapon');
    }
  }

  update(dt: number): void {
    this.updateCooldowns(dt);
    this.updateState(dt);
    this.updateAnimation(dt);
  }

  private updateCooldowns(dt: number): void {
    for (let i = 0; i < this.cooldowns.length; i++) {
      this.cooldowns[i] = Math.max(0, this.cooldowns[i] - dt);
    }
  }

  private updateState(dt: number): void {
    if (this.state.iframes > 0) {
      this.state.iframes -= dt;
    }
    if (this.state.comboCd > 0) {
      this.state.comboCd -= dt;
      if (this.state.comboCd <= 0) {
        this.state.combo = 0;
      }
    }
    if (this.state.shielded) {
      this.state.shieldHp -= dt;
      if (this.state.shieldHp <= 0) {
        this.state.shielded = false;
        this.setAuraVisible(false);
      }
    }
  }

  private updateAnimation(dt: number): void {
    if (this.attackAnim > 0) {
      this.attackAnim -= dt * 2;
    }

    this.animationController.setState(this.isMoving ? 'walk' : 'idle');
    this.animationController.update(dt);
    this.proceduralAnimator.update(dt, this.animationController, this.isMoving);
  }

  move(direction: THREE.Vector3, dt: number): THREE.Vector3 {
    if (direction.length() > 0) {
      direction.normalize();
      this.isMoving = true;
      this.velocity.x += (direction.x * this.stats.speed - this.velocity.x) * 0.25;
      this.velocity.z += (direction.z * this.stats.speed - this.velocity.z) * 0.25;
      this.proceduralAnimator.incrementWalkCycle(dt * 2.5);
      this.mesh.rotation.y = Math.atan2(direction.x, direction.z) + Math.PI;
    } else {
      this.isMoving = false;
      this.velocity.x *= 0.8;
      this.velocity.z *= 0.8;
      this.proceduralAnimator.setWalkCycle(0);
    }
    return this.velocity.clone().multiplyScalar(dt);
  }

  useSkill(skillIndex: number): { success: boolean; cooldown: number } {
    const maxCd = MAX_CD[skillIndex];
    if (this.cooldowns[skillIndex] > 0) {
      return { success: false, cooldown: this.cooldowns[skillIndex] };
    }
    this.cooldowns[skillIndex] = maxCd;
    this.animationController.setState('attack');
    this.attackAnim = 0.3;
    this.activateSkillEffect(skillIndex);
    return { success: true, cooldown: maxCd };
  }

  private activateSkillEffect(_skillIndex: number): void {
    if (this._glow) {
      this._glow.intensity = 2;
      setTimeout(() => {
        if (this._glow) this._glow.intensity = 0;
      }, 150);
    }
  }

  takeDamage(amount: number): number {
    if (this.state.iframes > 0) return 0;
    if (this.state.shielded) {
      this.state.shieldHp -= amount;
      if (this.state.shieldHp <= 0) {
        this.state.shielded = false;
        this.setAuraVisible(false);
      }
      return amount;
    }
    this.state.hp = Math.max(0, this.state.hp - amount);
    this.state.iframes = 0.35;
    return amount;
  }

  heal(amount: number): void {
    this.state.hp = Math.min(this.state.maxHp, this.state.hp + amount);
  }

  restoreSP(amount: number): void {
    this.state.sp = Math.min(this.state.maxSp, this.state.sp + amount);
  }

  gainXP(amount: number): boolean {
    this.state.xp += amount;
    if (this.state.xp >= this.state.xpNext) {
      this.state.xp -= this.state.xpNext;
      this.state.xpNext = Math.floor(this.state.xpNext * 1.5);
      this.state.level = Math.min(this.state.level + 1, 5);
      this.state.maxHp += 20;
      this.state.hp = Math.min(this.state.maxHp, this.state.hp + 30);
      this.state.maxSp += 10;
      this.state.sp = Math.min(this.state.maxSp, this.state.sp + 20);
      this.stats.damage += 5;
      return true;
    }
    return false;
  }

  addCombo(): void {
    this.state.combo = Math.min(this.state.combo + 1, 8);
    this.state.comboCd = 2.5;
  }

  resetCombo(): void {
    this.state.combo = 0;
  }

  activateShield(): void {
    this.state.shielded = true;
    this.state.shieldHp = 60 + this.state.level * 10;
    this.setAuraVisible(true);
  }

  private setAuraVisible(visible: boolean): void {
    if (this._aura) {
      const mat = this._aura.material as THREE.MeshBasicMaterial;
      mat.opacity = visible ? 0.35 : 0;
      if (visible) {
        mat.color.set(0x4080ff);
      }
    }
  }

  getCooldown(index: number): number {
    return this.cooldowns[index];
  }

  getComboDamage(): number {
    return this.stats.damage + this.state.combo * 6;
  }

  getPosition(): THREE.Vector3 {
    return this.mesh.position.clone();
  }

  setPosition(pos: THREE.Vector3): void {
    this.mesh.position.copy(pos);
  }

  getRotation(): number {
    return this.mesh.rotation.y;
  }

  setRotation(rot: number): void {
    this.mesh.rotation.y = rot;
  }

  getForward(): THREE.Vector3 {
    return new THREE.Vector3(
      -Math.sin(this.mesh.rotation.y),
      0,
      -Math.cos(this.mesh.rotation.y)
    );
  }

  isInvincible(): boolean {
    return this.state.iframes > 0;
  }

  isShielded(): boolean {
    return this.state.shielded;
  }

  reset(): void {
    this.state = this.createInitialState();
    this.mesh.position.set(0, 0, 0);
    this.mesh.rotation.y = 0;
    this.velocity.set(0, 0, 0);
    this.cooldowns = [0, 0, 0, 0, 0, 0];
    this.setAuraVisible(false);
  }
}

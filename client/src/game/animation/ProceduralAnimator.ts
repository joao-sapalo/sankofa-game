import * as THREE from 'three';
import { AnimationController } from './AnimationController';

export interface LimbBones {
  legL?: THREE.Mesh;
  legR?: THREE.Mesh;
  armL?: THREE.Mesh;
  armR?: THREE.Mesh;
  head?: THREE.Mesh;
}

export interface ProceduralAnimParams {
  walkSpeed: number;
  walkAmplitude: number;
  breatheSpeed: number;
  breatheAmplitude: number;
  headLookSpeed: number;
  bodyBounce: number;
  bodyLean: number;
}

const DEFAULT_PARAMS: ProceduralAnimParams = {
  walkSpeed: 2.5,
  walkAmplitude: 0.45,
  breatheSpeed: 2,
  breatheAmplitude: 0.04,
  headLookSpeed: 3,
  bodyBounce: 0.08,
  bodyLean: 0.05,
};

export class ProceduralAnimator {
  private bones: LimbBones;
  private params: ProceduralAnimParams;
  private time = 0;
  private walkCycle = 0;
  private targetPosition: THREE.Vector3 | null = null;
  private parentGroup: THREE.Group | null = null;

  constructor(bones: LimbBones, params: Partial<ProceduralAnimParams> = {}) {
    this.bones = bones;
    this.params = { ...DEFAULT_PARAMS, ...params };
  }

  setBones(bones: LimbBones): void {
    this.bones = bones;
  }

  setParentGroup(group: THREE.Group): void {
    this.parentGroup = group;
  }

  setTargetPosition(pos: THREE.Vector3 | null): void {
    this.targetPosition = pos;
  }

  update(dt: number, controller: AnimationController, isMoving: boolean): void {
    this.time += dt;
    const weights = controller.getProceduralWeight('walkCycle');
    const breatheWeight = controller.getProceduralWeight('breathing');
    const lookWeight = controller.getProceduralWeight('lookAt');

    this.updateWalkCycle(dt, isMoving, weights);
    this.updateBreathing(breatheWeight);
    this.updateHeadLook(lookWeight);
    this.updateBodyMotion(isMoving, weights);
  }

  private updateBodyMotion(isMoving: boolean, weight: number): void {
    if (!this.parentGroup) return;
    
    if (isMoving && weight > 0.01) {
      const bounce = Math.abs(Math.sin(this.walkCycle * Math.PI * 2)) * this.params.bodyBounce * weight;
      const lean = Math.sin(this.walkCycle * Math.PI * 2) * this.params.bodyLean * weight;
      
      this.parentGroup.position.y = bounce;
      this.parentGroup.rotation.z = lean;
      
      if (this.bones.head && this.parentGroup) {
        this.bones.head.rotation.z = -lean * 0.3;
      }
    } else {
      const breatheY = Math.sin(this.time * this.params.breatheSpeed) * this.params.bodyBounce * 0.5;
      this.parentGroup.position.y = breatheY;
      this.parentGroup.rotation.z *= 0.9;
      
      if (this.bones.head) {
        this.bones.head.rotation.z *= 0.9;
      }
    }
  }

  private updateWalkCycle(dt: number, isMoving: boolean, weight: number): void {
    if (isMoving && weight > 0.01) {
      this.walkCycle += dt * this.params.walkSpeed * weight;
      
      const legLSwing = Math.sin(this.walkCycle * Math.PI * 2) * this.params.walkAmplitude * weight;
      const legRSwing = Math.sin(this.walkCycle * Math.PI * 2 + Math.PI) * this.params.walkAmplitude * weight;
      const armLSwing = Math.sin(this.walkCycle * Math.PI * 2 + Math.PI) * 0.3 * weight;
      const armRSwing = Math.sin(this.walkCycle * Math.PI * 2) * 0.3 * weight;

      if (this.bones.legL) this.bones.legL.rotation.x = legLSwing;
      if (this.bones.legR) this.bones.legR.rotation.x = legRSwing;
      if (this.bones.armL) this.bones.armL.rotation.x = armLSwing;
      if (this.bones.armR) this.bones.armR.rotation.x = armRSwing;
    } else {
      this.walkCycle = 0;
      if (this.bones.legL) this.bones.legL.rotation.x = 0;
      if (this.bones.legR) this.bones.legR.rotation.x = 0;
      if (this.bones.armL) this.bones.armL.rotation.x = 0;
      if (this.bones.armR) this.bones.armR.rotation.x = 0;
    }
  }

  private updateBreathing(weight: number): void {
    if (weight > 0.01 && this.bones.armL && this.bones.armR) {
      const breathe = Math.sin(this.time * this.params.breatheSpeed * Math.PI * 2) * this.params.breatheAmplitude * weight;
      this.bones.armL.position.y += breathe * 0.001;
      this.bones.armR.position.y += breathe * 0.001;
    }
  }

  private updateHeadLook(weight: number): void {
    if (weight > 0.01 && this.bones.head && this.targetPosition) {
      const dir = this.targetPosition.clone().sub(this.bones.head.parent?.position ?? new THREE.Vector3());
      const targetYaw = Math.atan2(dir.x, dir.z);
      const targetPitch = Math.atan2(dir.y, Math.sqrt(dir.x * dir.x + dir.z * dir.z));
      
      const currentRot = this.bones.head.rotation;
      currentRot.y += (targetYaw - currentRot.y) * this.params.headLookSpeed * weight * 0.1;
      currentRot.x += (targetPitch * 0.3 - currentRot.x) * this.params.headLookSpeed * weight * 0.1;
    }
  }

  setWalkSpeed(speed: number): void {
    this.params.walkSpeed = speed;
  }

  setWalkAmplitude(amplitude: number): void {
    this.params.walkAmplitude = amplitude;
  }

  setWalkCycle(value: number): void {
    this.walkCycle = value;
  }

  incrementWalkCycle(amount: number): void {
    this.walkCycle += amount;
  }

  reset(): void {
    this.walkCycle = 0;
    this.time = 0;
    
    if (this.bones.legL) this.bones.legL.rotation.x = 0;
    if (this.bones.legR) this.bones.legR.rotation.x = 0;
    if (this.bones.armL) this.bones.armL.rotation.x = 0;
    if (this.bones.armR) this.bones.armR.rotation.x = 0;
    if (this.bones.head) {
      this.bones.head.rotation.x = 0;
      this.bones.head.rotation.y = 0;
    }
  }
}

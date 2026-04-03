import * as THREE from 'three';

export type TweenEasing = 
  | 'linear' 
  | 'easeIn' 
  | 'easeOut' 
  | 'easeInOut' 
  | 'elastic';

const EASING: Record<TweenEasing, (t: number) => number> = {
  linear: (t) => t,
  easeIn: (t) => t * t,
  easeOut: (t) => t * (2 - t),
  easeInOut: (t) => (t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t),
  elastic: (t) => (t === 0 || t === 1 ? t : Math.pow(2, -10 * t) * Math.sin((t - 0.1) * 5 * Math.PI) + 1),
};

export class TweenAnimator {
  private easingFunctions = EASING;

  applyEasing(t: number, easing: TweenEasing): number {
    return this.easingFunctions[easing](t);
  }

  weaponAttack(
    weaponBone: THREE.Object3D | undefined,
    progress: number,
    angle: number
  ): void {
    if (!weaponBone) return;
    weaponBone.rotation.x = Math.sin(progress * Math.PI * 4) * angle;
  }

  weaponSwing(
    weaponBone: THREE.Object3D | undefined,
    progress: number,
    startAngle: number,
    endAngle: number
  ): void {
    if (!weaponBone) return;
    const t = this.easingFunctions.easeInOut(progress);
    weaponBone.rotation.z = startAngle + (endAngle - startAngle) * t;
  }

  spinAttack(
    weaponBone: THREE.Object3D | undefined,
    progress: number,
    spinCount: number,
    maxTilt: number
  ): void {
    if (!weaponBone) return;
    weaponBone.rotation.y = progress * Math.PI * 2 * spinCount;
    weaponBone.rotation.x = Math.sin(progress * Math.PI * 2) * maxTilt;
  }

  dashTrail(
    pos: THREE.Vector3,
    direction: THREE.Vector3,
    distance: number,
    progress: number
  ): THREE.Vector3 {
    const eased = this.easingFunctions.easeOut(progress);
    return pos.clone().add(direction.clone().multiplyScalar(distance * eased));
  }

  knockback(
    pos: THREE.Vector3,
    direction: THREE.Vector3,
    distance: number,
    progress: number
  ): THREE.Vector3 {
    const eased = this.easingFunctions.easeOut(progress);
    return pos.clone().add(direction.clone().multiplyScalar(distance * eased));
  }

  hitFlash(
    target: THREE.Object3D,
    progress: number,
    color: THREE.Color,
    intensity: number
  ): void {
    const flash = Math.sin(progress * Math.PI);
    target.traverse((child) => {
      if (!(child instanceof THREE.Mesh)) return;
      const mats = Array.isArray(child.material) ? child.material : [child.material];
      for (const mat of mats) {
        if ('emissive' in mat && mat.emissive instanceof THREE.Color) {
          mat.emissive.copy(color).multiplyScalar(flash * intensity);
        }
      }
    });
  }

  skillAura(
    mesh: THREE.Mesh,
    progress: number,
    maxScale: number,
    maxOpacity: number
  ): void {
    const scale = 1 + progress * maxScale;
    mesh.scale.setScalar(scale);
    const mat = mesh.material as THREE.MeshBasicMaterial;
    if (mat.opacity !== undefined) {
      mat.opacity = (1 - progress) * maxOpacity;
    }
  }

  projectileTrail(
    mesh: THREE.Mesh,
    progress: number,
    color: number,
    intensity: number
  ): void {
    const fade = 1 - progress;
    mesh.scale.setScalar(fade);
    const mat = mesh.material as THREE.MeshBasicMaterial;
    if (mat.color) {
      mat.color.setHex(color);
      mat.opacity = fade * intensity;
    }
  }
}

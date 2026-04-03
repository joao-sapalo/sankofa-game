import * as THREE from 'three';

export interface AttachPoint {
  name: string;
  bone: THREE.Object3D;
  offset: THREE.Vector3;
  rotation: THREE.Euler;
}

export class BoneAttacher {
  private attaches = new Map<string, THREE.Object3D>();
  private attachPoints = new Map<string, AttachPoint>();

  constructor(
    parentGroup: THREE.Group,
    bones: Map<string, THREE.Object3D>
  ) {
    this.setupDefaultAttachPoints(parentGroup, bones);
  }

  private setupDefaultAttachPoints(
    parentGroup: THREE.Group,
    bones: Map<string, THREE.Object3D>
  ): void {
    const defaultPoints: Omit<AttachPoint, 'bone'>[] = [
      {
        name: 'rightHand',
        offset: new THREE.Vector3(0.4, 0, 0),
        rotation: new THREE.Euler(0, 0, -0.2),
      },
      {
        name: 'leftHand',
        offset: new THREE.Vector3(-0.4, 0, 0),
        rotation: new THREE.Euler(0, 0, 0.2),
      },
      {
        name: 'rightBack',
        offset: new THREE.Vector3(0.3, 0.2, -0.2),
        rotation: new THREE.Euler(0, 0, 0),
      },
      {
        name: 'leftBack',
        offset: new THREE.Vector3(-0.3, 0.2, -0.2),
        rotation: new THREE.Euler(0, 0, 0),
      },
      {
        name: 'head',
        offset: new THREE.Vector3(0, 0.3, 0),
        rotation: new THREE.Euler(0, 0, 0),
      },
    ];

    for (const point of defaultPoints) {
      const bone = bones.get(point.name) ?? parentGroup;
      this.attachPoints.set(point.name, {
        ...point,
        bone,
      });
    }
  }

  attach(name: string, mesh: THREE.Object3D): void {
    this.attaches.set(name, mesh);
    
    const attachPoint = this.attachPoints.get(name);
    if (attachPoint) {
      attachPoint.bone.add(mesh);
      mesh.position.copy(attachPoint.offset);
      mesh.rotation.copy(attachPoint.rotation);
    }
  }

  detach(name: string): void {
    const mesh = this.attaches.get(name);
    if (mesh && mesh.parent) {
      mesh.parent.remove(mesh);
    }
    this.attaches.delete(name);
  }

  get(name: string): THREE.Object3D | undefined {
    return this.attaches.get(name);
  }

  has(name: string): boolean {
    return this.attaches.has(name);
  }

  setAttachPoint(name: string, boneName: string, bones: Map<string, THREE.Object3D>): void {
    const bone = bones.get(boneName);
    if (bone) {
      const existing = this.attachPoints.get(name);
      if (existing) {
        existing.bone = bone;
      } else {
        this.attachPoints.set(name, {
          name,
          bone,
          offset: new THREE.Vector3(),
          rotation: new THREE.Euler(),
        });
      }
    }
  }

  getAttachPointPosition(name: string): THREE.Vector3 | null {
    const point = this.attachPoints.get(name);
    if (point) {
      const worldPos = new THREE.Vector3();
      point.bone.getWorldPosition(worldPos);
      return worldPos;
    }
    return null;
  }

  update(_dt: number): void {
    // Reserved for future dynamic attach point updates
  }

  clear(): void {
    for (const mesh of this.attaches.values()) {
      if (mesh.parent) {
        mesh.parent.remove(mesh);
      }
    }
    this.attaches.clear();
  }
}

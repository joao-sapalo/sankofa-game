import * as THREE from 'three';
import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';

export type AssetType = 'weapon' | 'armor' | 'character' | 'prop';

interface CachedAsset {
  url: string;
  model: THREE.Group;
  bones: Map<string, THREE.Bone>;
}

export class AssetLoader {
  private loader = new GLTFLoader();
  private cache = new Map<string, CachedAsset>();
  private loading = new Map<string, Promise<THREE.Group>>();
  private basePath = '/assets';

  async loadWeapon(name: string): Promise<THREE.Group> {
    const url = `${this.basePath}/weapons/${name}.glb`;
    console.log('[AssetLoader] Loading weapon:', url);
    return this.load(url, 'weapon');
  }

  async loadCharacter(name: string): Promise<THREE.Group> {
    const url = `${this.basePath}/characters/${name}.glb`;
    console.log('[AssetLoader] Loading character:', url);
    return this.load(url, 'character');
  }

  async loadProp(name: string): Promise<THREE.Group> {
    return this.load(`${this.basePath}/props/${name}.glb`, 'prop');
  }

  private load(url: string, _type: AssetType): Promise<THREE.Group> {
    if (this.cache.has(url)) {
      console.log('[AssetLoader] Using cached:', url);
      return Promise.resolve(this.cache.get(url)!.model.clone());
    }

    if (this.loading.has(url)) {
      console.log('[AssetLoader] Already loading:', url);
      return this.loading.get(url)!.then(m => m.clone());
    }

    console.log('[AssetLoader] Loading:', url);
    
    const promise = new Promise<THREE.Group>((resolve, _reject) => {
      this.loader.load(
        url,
        (gltf: GLTF) => {
          console.log('[AssetLoader] Success loading:', url);
          const model = gltf.scene;
          model.traverse((child) => {
            if (child instanceof THREE.Mesh) {
              child.castShadow = true;
              child.receiveShadow = true;
            }
          });

          const bones = new Map<string, THREE.Bone>();
          model.traverse((child) => {
            if (child instanceof THREE.Bone) {
              bones.set(child.name, child);
            }
          });

          this.cache.set(url, { url, model, bones });
          resolve(model.clone());
        },
        (progress) => {
          console.log('[AssetLoader] Progress:', url, progress.loaded, progress.total);
        },
        (error) => {
          console.error('[AssetLoader] Error loading:', url, error);
          this.loading.delete(url);
          const fallback = this.createFallbackMesh();
          resolve(fallback);
        }
      );
    });

    this.loading.set(url, promise);
    return promise;
  }

  private createFallbackMesh(): THREE.Group {
    const group = new THREE.Group();
    
    const geo = new THREE.BoxGeometry(0.1, 0.1, 0.5);
    const mat = new THREE.MeshLambertMaterial({ color: 0x888888 });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = true;
    group.add(mesh);

    return group;
  }

  getBones(url: string): Map<string, THREE.Bone> | undefined {
    return this.cache.get(url)?.bones;
  }

  clearCache(): void {
    this.cache.clear();
    this.loading.clear();
  }

  preload(urls: string[]): Promise<void> {
    return Promise.all(urls.map(url => this.load(url, 'prop'))).then(() => {});
  }
}

export const assetLoader = new AssetLoader();

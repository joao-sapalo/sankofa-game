import * as THREE from 'three';

export type AnimationState = 
  | 'idle' 
  | 'walk' 
  | 'run' 
  | 'attack' 
  | 'skill' 
  | 'hit' 
  | 'die';

export interface AnimationBlend {
  name: AnimationState;
  weight: number;
  speed: number;
}

export interface AnimationEvent {
  type: 'start' | 'end' | 'hit' | 'complete';
  time: number;
  callback?: () => void;
}

export class AnimationController {
  public readonly group: THREE.Group;
  private currentState: AnimationState = 'idle';
  private blendQueue: AnimationBlend[] = [];
  private eventQueue: AnimationEvent[] = [];
  private eventTime = 0;
  private blendSpeed = 8;

  private proceduralWeights = {
    walkCycle: 0,
    breathing: 0,
    lookAt: 0,
  };

  constructor(group: THREE.Group) {
    this.group = group;
  }

  setState(state: AnimationState, _speed = 1): void {
    if (this.currentState === state) return;
    
    this.eventQueue.push({ type: 'end', time: this.eventTime, callback: undefined });
    this.currentState = state;
    this.eventQueue.push({ type: 'start', time: this.eventTime, callback: undefined });
  }

  blendTo(state: AnimationState, duration = 0.3): void {
    const targetWeight = this.getTargetWeight(state);
    
    if (this.blendQueue.find(b => b.name === state)) {
      this.blendQueue = this.blendQueue.map(b => 
        b.name === state ? { ...b, weight: targetWeight, speed: 1 / duration } : b
      );
    } else {
      this.blendQueue.push({
        name: state,
        weight: targetWeight,
        speed: 1 / duration,
      });
    }
  }

  private getTargetWeight(state: AnimationState): number {
    const weights: Record<AnimationState, number> = {
      idle: 1,
      walk: 0.8,
      run: 1,
      attack: 0,
      skill: 0,
      hit: 0,
      die: 0,
    };
    return weights[state];
  }

  onEvent(type: AnimationEvent['type'], callback: () => void, time?: number): void {
    this.eventQueue.push({
      type,
      time: time ?? this.eventTime,
      callback,
    });
  }

  update(dt: number): void {
    this.eventTime += dt;

    for (let i = this.eventQueue.length - 1; i >= 0; i--) {
      const event = this.eventQueue[i]!;
      if (event.time <= this.eventTime) {
        event.callback?.();
        this.eventQueue.splice(i, 1);
      }
    }

    this.blendQueue = this.blendQueue.filter(blend => {
      blend.weight += (blend.name === this.currentState ? 1 : 0 - blend.weight) * blend.speed * dt;
      return blend.weight > 0.01;
    });

    this.updateProceduralWeights(dt);
  }

  private updateProceduralWeights(dt: number): void {
    const targetWalk = this.currentState === 'walk' || this.currentState === 'run' ? 1 : 0;
    const targetBreathing = this.currentState === 'idle' ? 1 : 0;
    const targetLook = this.currentState === 'attack' || this.currentState === 'skill' ? 1 : 0;

    this.proceduralWeights.walkCycle += (targetWalk - this.proceduralWeights.walkCycle) * this.blendSpeed * dt;
    this.proceduralWeights.breathing += (targetBreathing - this.proceduralWeights.breathing) * this.blendSpeed * dt;
    this.proceduralWeights.lookAt += (targetLook - this.proceduralWeights.lookAt) * this.blendSpeed * dt;
  }

  getProceduralWeight(type: 'walkCycle' | 'breathing' | 'lookAt'): number {
    return this.proceduralWeights[type];
  }

  getState(): AnimationState {
    return this.currentState;
  }

  isAttacking(): boolean {
    return this.currentState === 'attack' || this.currentState === 'skill';
  }
}

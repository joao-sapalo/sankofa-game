export { EnemyBase, type EnemyType, type EnemyConfig, type EnemyState } from './EnemyBase';
export { Warrior, WARRIOR_CONFIG } from './Warrior';
export { Archer, ARCHER_CONFIG } from './Archer';
export { Mage, MAGE_CONFIG } from './Mage';
export { Boss, BOSS_CONFIG } from './Boss';

import { Warrior } from './Warrior';
import { Archer } from './Archer';
import { Mage } from './Mage';
import { Boss } from './Boss';
import type { EnemyBase } from './EnemyBase';
import type { EnemyType } from './EnemyBase';

export function createEnemy(type: EnemyType): EnemyBase {
  switch (type) {
    case 'warrior':
      return new Warrior();
    case 'archer':
      return new Archer();
    case 'mage':
      return new Mage();
    case 'boss':
      return new Boss();
    default:
      return new Warrior();
  }
}

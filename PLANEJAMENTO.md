# Sankofa Game - Plano de Refatoração

## Visão Geral
Refatoração do jogo para componentes orientados a objeto com animação híbrida e assets 3D externos.

---

## Fase 1: Modelos 3D Gratuitos

### Armas (Low Poly Medieval)

| Item | Formato | Fonte | Link |
|------|---------|-------|------|
| Axe | GLB/FBX | Sketchfab (panarth) | [Free Pack](https://sketchfab.com/3d-models/low-poly-medieval-weapons-free-pack-24db2937c7b947f7917674a617661219) |
| Bow | GLB/FBX | Quaternius | [Medieval Weapons](https://quaternius.itch.io/lowpoly-medieval-weapons) |
| Staff | GLB/FBX | OpenGameArt | [LowPoly Medieval Weapons](https://opengameart.org/content/lowpoly-medieval-weapons) |
| Spear | GLB/FBX | Kickin' It Studios | [Free Pack](https://kickin-it-studios.itch.io/low-poly-weapon-pack) |
| Shield | GLB/FBX | Quaternius | [Medieval Weapons](https://quaternius.itch.io/lowpoly-medieval-weapons) |

### Personagem

| Item | Formato | Fonte | Link |
|------|---------|-------|------|
| African Warrior (rigged) | FBX | CGTrader | [Tribal African Warrior](https://www.cgtrader.com/free-3d-models/character/fantasy-character/low-poly-african-warrior-01) |
| Warrior with Spear | FBX | CGTrader | [Warrior with Spear](https://www.cgtrader.com/free-3d-models/character/fantasy-character/low-poly-african-warrior-with-spear) |

### Instruções de Download
1. Criar pasta `client/public/assets/weapons/`
2. Criar pasta `client/public/assets/characters/`
3. Baixar modelos e converter para .glb se necessário (usar Blender)
4. Nomenclatura sugerida: `axe.glb`, `bow.glb`, `staff.glb`, `spear.glb`, `shield.glb`, `warrior.glb`

---

## Fase 2: Estrutura de Componentes

```
client/src/
├── main.ts
├── style.css
├── game/
│   ├── constants.ts
│   ├── audio.ts
│   ├── net.ts
│   ├── uiHtml.ts
│   │
│   ├── components/
│   │   ├── Player.ts              # Player component
│   │   ├── EnemyBase.ts          # Classe abstrata base
│   │   ├── enemies/
│   │   │   ├── Warrior.ts        # Tipo 0 - melee
│   │   │   ├── Archer.ts         # Tipo 1 - ranged
│   │   │   ├── Mage.ts           # Tipo 2 - magic
│   │   │   └── Boss.ts           # Tipo 3 - boss
│   │
│   ├── animation/
│   │   ├── AnimationController.ts
│   │   ├── ProceduralAnimator.ts
│   │   ├── TweenAnimator.ts
│   │   └── BoneAttacher.ts
│   │
│   ├── assets/
│   │   └── AssetLoader.ts
│   │
│   ├── world/
│   │   ├── WorldBuilder.ts
│   │   ├── Vegetation.ts
│   │   ├── Rocks.ts
│   │   ├── Village.ts
│   │   ├── Particles.ts
│   │   └── Lighting.ts
│   │
│   ├── gameSession.ts            # Refatorado
│   ├── entities.ts               # Deprecated
│   └── world.ts                  # Deprecated
```

---

## Fase 3: Sistema de Animação Híbrida

### 3.1 AnimationController
- Orquestra animações procedural + tween
- Blend trees para transições suaves
- Queue de animações

### 3.2 ProceduralAnimator
- Walk cycle (pernas)
- Idle breathing
- LookAt target

### 3.3 TweenAnimator
- Attack (rotação arma)
- Skill (posição/arma)
- Hit (knockback)

### 3.4 Vetores e Física
```
Walk: 
- pernaL.rotation.x = sin(t * 2π) * 0.45
- peso: gravidade em Y
- velocidade: vector.normalized() * speed * dt

Attack:
- força = damage * 0.1
- ângulo = sin(progress * 4π) * 0.8
- recoil: posição += backward * force * dt
```

---

## Fase 4: Inimigos - IA e Comportamento

| Tipo | IA | Arma | Comportamento |
|-------|-----|------|----------------|
| **Warrior** | Perseguição direta | Axe | Agressivo, melee only |
| **Archer** | Mantém distância | Bow | Flee quando aproximam |
| **Mage** | Distância média | Staff | Área de efeito |
| **Boss** | Padrões complexos | Giant Axe | Fases, knockback |

---

## Fase 5: Decisões Técnicas

| Decisão | Escolha | Justificativa |
|---------|---------|----------------|
| Multiplayer | WebSocket (atual) | Suficiente para desktop |
| Animação | Híbrida | Melhor equilíbrio flexibilidade/performance |
| Armas | GLB externos | Mais qualidade visual |
| Ambiente | Simples + partículas | Mantém performance |

---

## Próximos Passos
1. [x] Baixar modelos 3D das fontes listadas
2. [ ] Converter modelos para .glb (Blender)
3. [ ] Criar estrutura de pastas `client/public/assets/`
4. [ ] Implementar AnimationController
5. [ ] Implementar AssetLoader
6. [ ] Componentizar Player
7. [ ] Componentizar inimigos
8. [ ] Refatorar gameSession

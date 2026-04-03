# SANKOFA — O Herdeiro dos Ancestrais

SANKOFA é um RPG de ação 3D imersivo desenvolvido com **React 19**, **React Three Fiber** e **Tailwind CSS**. O jogo combina uma estética Afro-Mítica refinada com mecânicas de combate fluidas e progressão RPG.

## 🌟 Visão Geral
Você assume o papel de **Kofi**, o herdeiro legítimo de um grande império africano. Após o assassinato de seu pai, você deve atravessar os cinco grandes reinos (Kongo, Zulu, Songhai, Mali e Axum), despertar os poderes de seus ancestrais e reconquistar o trono.

---

## 🛠️ Stack Técnica
- **Framework**: React 19 (Vite)
- **Motor 3D**: Three.js via `@react-three/fiber`
- **Utilitários 3D**: `@react-three/drei`
- **Animações & UI**: `motion/react` (Framer Motion)
- **Estilização**: Tailwind CSS 4.0
- **Ícones**: Lucide React
- **Tipografia**: Cinzel (Display), Inter (Sans), JetBrains Mono (Data)

---

## 🎮 Funcionalidades Principais

### 1. Sistema de Combate Ancestral
Seis habilidades únicas mapeadas para o teclado, cada uma com custos de Espírito (SP) e tempos de recarga (CD):
- **⚔️ Golpe (Z)**: Ataque básico corpo-a-corpo que alimenta o multiplicador de combo.
- **🔥 Fogo (X)**: Dispara um projétil de fogo espiritual à distância.
- **✨ Ancestral (C)**: Uma explosão radial de energia que atinge todos os inimigos próximos.
- **💨 Dash (V)**: Movimento rápido de esquiva com frames de invencibilidade (iframes).
- **🌪️ Turbilhão (B)**: Ataque giratório de alto dano em área.
- **🛡️ Escudo (N)**: Cria uma aura protetora que absorve dano por tempo limitado.

### 2. Mecânica de Combo
- Golpes sucessivos aumentam o **Multiplicador de Combo**.
- O combo aumenta o dano do ataque básico.
- Existe um tempo de decaimento (2.5s) para manter o ritmo frenético.

### 3. Progressão RPG
- **Sistema de XP**: Inimigos derrotados concedem experiência.
- **Níveis**: Evolua de *Aprendiz* até *Lendário* (Nível 5).
- **Atributos**: Cada nível aumenta permanentemente a Vida Máxima e o Espírito Máximo.
- **Santuário**: Localizado no mapa, o Santuário Ancestral cura o jogador e concede bônus de XP ao ser alcançado entre as ondas.

### 4. Inteligência Artificial & Ondas
- **Inimigos Variados**: Guerreiros (melee), Arqueiros (ranged) e Guardas de Elite (bosses).
- **Gerenciamento de Ondas**: Dificuldade progressiva baseada no reino atual.
- **Comportamento Dinâmico**: Inimigos utilizam lógica de perseguição e manutenção de distância para arqueiros.

### 5. Interface Imersiva (UI/UX)
- **HUD Dinâmico**: Barras de status animadas e slots de habilidades com indicadores de recarga.
- **Narração Ancestral**: Sistema de mensagens contextuais que aprofundam a imersão.
- **Estética Refinada**: Overlay de granulação (grain), efeitos de bloom e tipografia clássica.
- **Minimapa**: Localização em tempo real de inimigos, santuário e direção do jogador.

---

## ⌨️ Controles
| Tecla | Ação |
| :--- | :--- |
| **W, A, S, D** | Movimentação |
| **Mouse** | Girar Câmera (Orbit) |
| **Z** | Golpe Básico |
| **X** | Disparo de Fogo |
| **C** | Explosão Ancestral |
| **V** | Dash / Esquiva |
| **B** | Turbilhão |
| **N** | Escudo de Espírito |

---

## 📂 Estrutura do Projeto
- `/src/components/Game`: Componentes 3D (Player, World, Enemies, Projectiles).
- `/src/components/UI`: Interfaces 2D (HUD, Menus, Narration).
- `/src/constants.ts`: Configurações de balanceamento, skills e inimigos.
- `/src/types.ts`: Definições de interfaces TypeScript para o estado do jogo.
- `/src/index.css`: Definições de tema Tailwind e estilos globais.

---

## 🚀 Próximos Passos (Roadmap)
1. **Modelos 3D Customizados**: Substituir geometrias básicas por modelos GLTF detalhados.
2. **Efeitos de Partícula Avançados**: Implementar Shaders para magias e impactos.
3. **Sistema de Inventário**: Adicionar amuletos e armas equipáveis.
4. **Boss Fights Únicas**: Criar mecânicas específicas para o final de cada reino.

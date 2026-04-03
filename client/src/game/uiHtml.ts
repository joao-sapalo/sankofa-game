/** UI estático (equivalente ao sankofa_v2.html). */

export function buildUiShell(root: HTMLElement): void {
  root.innerHTML = `
  <div id="title">
    <div id="title-ornament">✦ ◈ ✦</div>
    <h1>SANKOFA</h1>
    <div id="title-sub">O HERDEIRO DOS ANCESTRAIS</div>
    <div id="title-divider"></div>
    <div id="title-lore">Cinco reinos fragmentados. O rei foi assassinado.<br>Você é Kofi — herdeiro do trono.<br>Atravesse terras hostis, desperte os poderes dos seus ancestrais<br>e reconquiste o que é seu por direito.</div>
    <div id="net-panel">
      <label>Sala multiplayer (opcional)</label>
      <input type="text" id="net-room" placeholder="default" maxlength="32" />
      <label>Nome no mundo</label>
      <input type="text" id="net-name" placeholder="Kofi" maxlength="24" />
      <button type="button" id="net-toggle">Ligar multiplayer</button>
      <div id="net-status" style="margin-top:6px;color:#6a5020;">Offline</div>
    </div>
    <button type="button" id="btn-start">✦ INICIAR JORNADA ✦</button>
  </div>

  <div id="hud">
    <div class="bar-row">
      <span class="bar-label">Vida</span>
      <div class="bar-track"><div class="bar-fill" id="hp-fill" style="width:100%"></div></div>
      <span class="bar-val" id="hp-val">100</span>
    </div>
    <div class="bar-row">
      <span class="bar-label">Espírito</span>
      <div class="bar-track"><div class="bar-fill" id="sp-fill" style="width:80%"></div></div>
      <span class="bar-val" id="sp-val">80</span>
    </div>
    <div class="bar-row">
      <span class="bar-label">XP</span>
      <div class="bar-track"><div class="bar-fill" id="xp-fill" style="width:0%"></div></div>
      <span class="bar-val" id="xp-val">0</span>
    </div>
    <div id="level-badge">NÍVEL 1 — APRENDIZ</div>
  </div>

  <div id="topbar">
    <div id="wave-title">REINO DO KONGO — FASE 1</div>
    <div id="score-txt">Pontuação: 0</div>
  </div>

  <div id="combo">COMBO x1</div>

  <div id="minimap-wrap">
    <canvas id="minimap" width="120" height="120"></canvas>
    <div id="minimap-label">MAPA</div>
  </div>

  <div id="narration"></div>

  <div id="skillbar">
    <div class="skill ready" id="sk0" data-skill="0">
      <span class="skill-key">Z</span>
      <span class="skill-icon">⚔️</span>
      <span class="skill-name">GOLPE</span>
      <div class="cd-overlay" id="cd0"></div>
    </div>
    <div class="skill" id="sk1" data-skill="1">
      <span class="skill-key">X</span>
      <span class="skill-icon">🔥</span>
      <span class="skill-name">FOGO</span>
      <div class="cd-overlay" id="cd1"></div>
    </div>
    <div class="skill" id="sk2" data-skill="2">
      <span class="skill-key">C</span>
      <span class="skill-icon">✨</span>
      <span class="skill-name">ANCESTRAL</span>
      <div class="cd-overlay" id="cd2"></div>
    </div>
    <div class="skill" id="sk3" data-skill="3">
      <span class="skill-key">V</span>
      <span class="skill-icon">💨</span>
      <span class="skill-name">DASH</span>
      <div class="cd-overlay" id="cd3"></div>
    </div>
    <div class="skill" id="sk4" data-skill="4">
      <span class="skill-key">B</span>
      <span class="skill-icon">🌪️</span>
      <span class="skill-name">TURBILHÃO</span>
      <div class="cd-overlay" id="cd4"></div>
    </div>
    <div class="skill" id="sk5" data-skill="5">
      <span class="skill-key">N</span>
      <span class="skill-icon">🛡️</span>
      <span class="skill-name">ESCUDO</span>
      <div class="cd-overlay" id="cd5"></div>
    </div>
  </div>

  <div id="controls-hint">
    WASD / ↑↓←→ Mover<br>
    Z Golpe · X Fogo<br>
    C Ancestral · V Dash<br>
    B Turbilhão · N Escudo<br>
    Mouse: Girar câmera
  </div>

  <div id="gameover">
    <h2>KOFI CAIU</h2>
    <div id="gameover-stats"></div>
    <button type="button" id="btn-restart">TENTAR NOVAMENTE</button>
  </div>

  <div id="victory">
    <h2>✦ VITÓRIA ✦</h2>
    <p id="victory-txt"></p>
    <button type="button" id="btn-continue">PRÓXIMA FASE →</button>
  </div>`;
}

/*
 * Atelier 0 — « Découvrir la loi des gaz parfaits ». Introduit l'équation
 * d'état PV = nRT et les trois lois particulières (Boyle-Mariotte,
 * Gay-Lussac, Charles) avant les ateliers 1 à 5, qui utilisent déjà PV = nRT
 * sans l'avoir démontrée.
 *
 * Simulation : disques durs en collision élastique les uns avec les autres
 * (même modèle que l'atelier 5) et avec les parois, dont une paroi mobile
 * (le piston) positionnée directement par un curseur Volume/N — pas de mode
 * « piston libre » : la pression n'est jamais imposée, seulement mesurée.
 * Les collisions particule-particule sont ce qui thermalise réellement
 * l'ensemble (la distribution des vitesses se reforme vers une vraie
 * maxwellienne, quelle que soit la condition initiale) ; un thermostat
 * rééchelonne en plus, à chaque image, ⟨v²⟩ vers 2T (équipartition en 2D,
 * k_B = 1) pour corriger toute dérive numérique et garder T fiable comme
 * paramètre d'entrée, jamais comme une mesure bruitée.
 *
 * Avec m = 1 et k_B = 1 (unités choisies pour que R = 1 aussi), la théorie
 * cinétique (2D, parois dures) donne exactement P·A = N·T — ce résultat ne
 * dépend pas des collisions entre particules (seul le flux aux parois
 * compte). On affiche une seule pression, MESURÉE par les chocs sur le
 * piston, volontairement bruitée (elle fluctue autour de sa valeur
 * attendue, comme une vraie mesure) — contrairement à l'atelier 5,
 * qualitatif, qui ne comparait qu'une tendance.
 *
 * Unités d'affichage : arbitraires (comme l'atelier 5), choisies pour que
 * V/N et P restent dans des plages lisibles. DISPLAY_K est un facteur
 * d'échelle d'affichage sans signification physique (voir son usage).
 *
 * Deuxième simulation (loi de Dalton, pressions partielles) : deux gaz
 * différents (disques ocre et bleus, mêmes collisions élastiques, même
 * température, même nombre de particules), d'abord séparés par une cloison
 * fixe (pas un piston : chaque compartiment a le même volume et donc, à
 * T égale, la même pression). En la retirant (modèle identique à la détente
 * de Joule–Gay-Lussac de l'atelier 1 : aucun travail, aucun transfert
 * thermique, ΔU = 0), le volume accessible à chaque gaz double : sa
 * pression partielle est divisée par deux, mais la somme des deux
 * (pression totale) ne change pas — c'est la loi de Dalton.
 */
(function () {
  const N = 150;
  const R = 4;
  const CANVAS_W = 640, CANVAS_H = 360;
  const WINDOW_FRAMES = 90; // fenêtre glissante (~1,5 s à 60 fps) pour la pression moyenne
  const GAUGE_WINDOW = 10; // sous-fenêtre courte (~0,17 s) pour la jauge de force instantanée
  const DISPLAY_K = 150; // facteur d'échelle d'affichage arbitraire (voir l'en-tête du fichier)

  const HIST_W = 380, HIST_H = 270, HIST_BINS = 16, HIST_VMAX = 8;
  const FORCE_YMAX = 1.5; // échelle fixe de la jauge de force (u.a.) ; sature aux réglages extrêmes (T élevé, V/N faible)

  const DALTON_N = 80; // nombre de particules PAR gaz (160 au total)
  const DALTON_H = 300;
  const DALTON_T = 1.5; // température fixe (pas de curseur dans cette simulation)
  const DALTON_WINDOW = 150; // fenêtre glissante plus longue que WINDOW_FRAMES : moins de particules par gaz, donc plus de bruit à lisser

  function fractionToPistonX(f) { return CANVAS_W * f; }

  function defaultInput() {
    return { T: 1.5, fraction: 1.0, predictions: {} };
  }

  function isothermPoints(T, vMin, vMax, steps) {
    const pts = [];
    for (let i = 0; i <= steps; i++) {
      const v = vMin + (vMax - vMin) * i / steps;
      pts.push({ V: v, P: T / v });
    }
    return pts;
  }

  function render(mount, ctx) {
    const { persist, STATE, Physics, Clapeyron } = ctx;
    if (!STATE.atelier0.input) STATE.atelier0.input = defaultInput();
    if (!STATE.atelier0.quiz) STATE.atelier0.quiz = { index: 0, results: [] };
    const input = STATE.atelier0.input;

    let particles = [];
    let pistonX = fractionToPistonX(input.fraction);
    let forceHistory = [];
    let frameCount = 0;
    let rafId = null;
    let destroyed = false;
    let canvas, canvasCtx, histCanvas, histCanvasCtx;
    let clapMount;

    // ---- Loi de Dalton : deux gaz séparés par une cloison retirable ----
    let particlesDalton = [];
    let dividerDaltonActive = true;
    let frozenDalton = null; // { PA, PB } mesurées juste avant le retrait
    let impulseA = [], impulseB = [];
    let daltonCanvas, daltonCtx;

    function daltonDividerX() { return CANVAS_W / 2; }

    function initDalton() {
      particlesDalton = [];
      const half = daltonDividerX();
      ['A', 'B'].forEach(species => {
        for (let i = 0; i < DALTON_N; i++) {
          const speed = Math.sqrt(2 * DALTON_T) * (0.5 + Math.random());
          const angle = Math.random() * Math.PI * 2;
          const xMin = species === 'A' ? R : half + R;
          const xMax = species === 'A' ? half - R : CANVAS_W - R;
          particlesDalton.push({
            x: xMin + Math.random() * (xMax - xMin),
            y: R + Math.random() * (DALTON_H - 2 * R),
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            species
          });
        }
      });
      dividerDaltonActive = true;
      frozenDalton = null;
      impulseA = []; impulseB = [];
    }

    function daltonArea() { return (dividerDaltonActive ? daltonDividerX() : CANVAS_W) * DALTON_H; }

    function stepDalton() {
      const half = daltonDividerX();
      let implA = 0, implB = 0;
      particlesDalton.forEach(p => {
        p.x += p.vx; p.y += p.vy;
        if (p.y < R) { p.y = R; p.vy = -p.vy; }
        else if (p.y > DALTON_H - R) { p.y = DALTON_H - R; p.vy = -p.vy; }

        // Les deux parois qui confinent un gaz donné sont comptées (pas une
        // seule) : avec seulement 60 particules par gaz, se limiter à une
        // paroi rend la mesure bien trop bruitée, surtout après le mélange
        // (densité deux fois plus faible près de chaque paroi).
        if (p.species === 'A') {
          if (p.x < R) { p.x = R; implA += 2 * Math.abs(p.vx); p.vx = -p.vx; }
          const xMax = dividerDaltonActive ? half - R : CANVAS_W - R;
          if (p.x > xMax) { p.x = xMax; implA += 2 * Math.abs(p.vx); p.vx = -p.vx; }
        } else {
          if (p.x > CANVAS_W - R) { p.x = CANVAS_W - R; implB += 2 * Math.abs(p.vx); p.vx = -p.vx; }
          const xMin = dividerDaltonActive ? half + R : R;
          if (p.x < xMin) { p.x = xMin; implB += 2 * Math.abs(p.vx); p.vx = -p.vx; }
        }
      });

      for (let i = 0; i < particlesDalton.length; i++) {
        for (let j = i + 1; j < particlesDalton.length; j++) {
          const a = particlesDalton[i], b = particlesDalton[j];
          const dx = b.x - a.x, dy = b.y - a.y;
          const d2 = dx * dx + dy * dy;
          const minD = 2 * R;
          if (d2 < minD * minD && d2 > 1e-6) {
            const d = Math.sqrt(d2);
            const nx = dx / d, ny = dy / d;
            const overlap = minD - d;
            a.x -= nx * overlap / 2; a.y -= ny * overlap / 2;
            b.x += nx * overlap / 2; b.y += ny * overlap / 2;
            const relVx = b.vx - a.vx, relVy = b.vy - a.vy;
            const relN = relVx * nx + relVy * ny;
            if (relN < 0) {
              a.vx += relN * nx; a.vy += relN * ny;
              b.vx -= relN * nx; b.vy -= relN * ny;
            }
          }
        }
      }

      impulseA.push(implA); if (impulseA.length > DALTON_WINDOW) impulseA.shift();
      impulseB.push(implB); if (impulseB.length > DALTON_WINDOW) impulseB.shift();
    }

    function pDaltonMeasured(arr) {
      if (!arr.length) return 0;
      const meanImpulse = arr.reduce((a, b) => a + b, 0) / arr.length;
      return DISPLAY_K * meanImpulse / (2 * DALTON_H); // deux parois comptées, cf. stepDalton
    }
    function pDaltonAttendue(nParticules) { return DISPLAY_K * nParticules * DALTON_T / daltonArea(); }

    function drawDalton() {
      if (!daltonCtx) return;
      daltonCtx.clearRect(0, 0, CANVAS_W, DALTON_H);
      daltonCtx.fillStyle = '#1d1a14';
      daltonCtx.fillRect(0, 0, CANVAS_W, DALTON_H);
      daltonCtx.strokeStyle = '#6b6354';
      daltonCtx.lineWidth = 2;
      daltonCtx.strokeRect(1, 1, CANVAS_W - 2, DALTON_H - 2);
      if (dividerDaltonActive) {
        daltonCtx.fillStyle = '#A6512B';
        daltonCtx.fillRect(daltonDividerX() - 2, 0, 4, DALTON_H);
      }
      particlesDalton.forEach(p => {
        daltonCtx.fillStyle = p.species === 'A' ? '#E8DCC0' : '#7FB3D5';
        daltonCtx.beginPath();
        daltonCtx.arc(p.x, p.y, R, 0, Math.PI * 2);
        daltonCtx.fill();
      });
    }

    function updateDaltonReadouts() {
      const el = (id) => mount.querySelector(id);
      const pAnow = pDaltonMeasured(impulseA), pBnow = pDaltonMeasured(impulseB);
      if (el('#dalton-pa-maintenant')) el('#dalton-pa-maintenant').textContent = pAnow.toFixed(2);
      if (el('#dalton-pb-maintenant')) el('#dalton-pb-maintenant').textContent = pBnow.toFixed(2);
      if (el('#dalton-ptot-maintenant')) el('#dalton-ptot-maintenant').textContent = (pAnow + pBnow).toFixed(2);
      if (frozenDalton) {
        if (el('#dalton-pa-avant')) el('#dalton-pa-avant').textContent = frozenDalton.PA.toFixed(2);
        if (el('#dalton-pb-avant')) el('#dalton-pb-avant').textContent = frozenDalton.PB.toFixed(2);
        // Avant le retrait, chaque compartiment occupait seul son propre
        // volume à la même pression : c'est CETTE valeur commune (pas leur
        // somme) qui se compare à la pression totale après mélange.
        if (el('#dalton-ptot-avant')) el('#dalton-ptot-avant').textContent = ((frozenDalton.PA + frozenDalton.PB) / 2).toFixed(2);
      }
      const btn = el('#dalton-ouvrir');
      if (btn) btn.textContent = dividerDaltonActive ? 'Retirer la cloison' : 'Recommencer';
    }

    function initParticles() {
      particles = [];
      for (let i = 0; i < N; i++) {
        const speed = Math.sqrt(2 * input.T) * (0.5 + Math.random());
        const angle = Math.random() * Math.PI * 2;
        particles.push({
          x: R + Math.random() * (pistonX - 2 * R),
          y: R + Math.random() * (CANVAS_H - 2 * R),
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed
        });
      }
    }

    function areaPx() { return pistonX * CANVAS_H; }
    function vDisplay() { return areaPx() / (N * DISPLAY_K); }
    function pMeasuredRaw(windowLen) {
      const arr = windowLen ? forceHistory.slice(-windowLen) : forceHistory;
      if (!arr.length) return 0;
      const meanImpulse = arr.reduce((a, b) => a + b, 0) / arr.length;
      return meanImpulse / CANVAS_H;
    }
    function pMeasuredDisplay(windowLen) { return DISPLAY_K * pMeasuredRaw(windowLen); }
    // Force moyenne attendue par la loi des gaz parfaits (N·T/A, exacte,
    // sans bruit de comptage) : sert de repère fixe sur la jauge, comme
    // ⟨v⟩ sur l'histogramme des vitesses est une moyenne sur les 150
    // particules à l'instant présent, pas une mesure accumulée au cours
    // du temps.
    function forceAttendueRaw() { return N * input.T / areaPx() * CANVAS_H; }
    // Pression attendue par la loi des gaz parfaits (N·T/A, exacte) : utilisée
    // pour le point du diagramme de Clapeyron, qui doit rester fixe (comme la
    // jauge de force), pas suivre la mesure bruitée par les chocs.
    function pAttendueDisplay() { return DISPLAY_K * N * input.T / areaPx(); }

    function step() {
      // Thermostat : force <v^2> = 2T à chaque image (équipartition 2D, k=1).
      let sumSq = 0;
      particles.forEach(p => { sumSq += p.vx * p.vx + p.vy * p.vy; });
      const msq = sumSq / particles.length;
      if (msq > 1e-9) {
        const factor = Math.sqrt(2 * input.T / msq);
        particles.forEach(p => { p.vx *= factor; p.vy *= factor; });
      }

      pistonX = fractionToPistonX(input.fraction);
      let pistonImpulse = 0;

      particles.forEach(p => {
        p.x += p.vx; p.y += p.vy;
        if (p.x < R) { p.x = R; p.vx = -p.vx; }
        if (p.y < R) { p.y = R; p.vy = -p.vy; }
        else if (p.y > CANVAS_H - R) { p.y = CANVAS_H - R; p.vy = -p.vy; }
        if (p.x > pistonX - R) {
          p.x = pistonX - R;
          pistonImpulse += 2 * Math.abs(p.vx);
          p.vx = -p.vx;
        }
      });

      // Collisions élastiques disque-disque (masses égales : on échange la
      // composante de vitesse portée par la ligne des centres). C'est ce qui
      // thermalise réellement l'ensemble : sans elles, le thermostat ne fait
      // que rééchelonner globalement les vitesses, sans jamais reformer leur
      // distribution — celle-ci resterait figée à sa forme initiale.
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const a = particles[i], b = particles[j];
          const dx = b.x - a.x, dy = b.y - a.y;
          const d2 = dx * dx + dy * dy;
          const minD = 2 * R;
          if (d2 < minD * minD && d2 > 1e-6) {
            const d = Math.sqrt(d2);
            const nx = dx / d, ny = dy / d;
            const overlap = minD - d;
            a.x -= nx * overlap / 2; a.y -= ny * overlap / 2;
            b.x += nx * overlap / 2; b.y += ny * overlap / 2;
            const relVx = b.vx - a.vx, relVy = b.vy - a.vy;
            const relN = relVx * nx + relVy * ny;
            if (relN < 0) {
              a.vx += relN * nx; a.vy += relN * ny;
              b.vx -= relN * nx; b.vy -= relN * ny;
            }
          }
        }
      }

      forceHistory.push(pistonImpulse);
      if (forceHistory.length > WINDOW_FRAMES) forceHistory.shift();
    }

    function drawFrame() {
      canvasCtx.clearRect(0, 0, CANVAS_W, CANVAS_H);
      canvasCtx.fillStyle = '#1d1a14';
      canvasCtx.fillRect(0, 0, CANVAS_W, CANVAS_H);
      canvasCtx.strokeStyle = '#6b6354';
      canvasCtx.lineWidth = 2;
      canvasCtx.beginPath();
      canvasCtx.moveTo(1, CANVAS_H - 1);
      canvasCtx.lineTo(1, 1);
      canvasCtx.lineTo(pistonX, 1);
      canvasCtx.moveTo(1, CANVAS_H - 1);
      canvasCtx.lineTo(pistonX, CANVAS_H - 1);
      canvasCtx.stroke();
      canvasCtx.fillStyle = '#A6512B';
      canvasCtx.fillRect(pistonX - 3, 0, 6, CANVAS_H);
      canvasCtx.fillStyle = '#E8DCC0';
      particles.forEach(p => {
        canvasCtx.beginPath();
        canvasCtx.arc(p.x, p.y, R, 0, Math.PI * 2);
        canvasCtx.fill();
      });
    }

    function drawHistogram() {
      if (!histCanvasCtx) return;
      const speeds = window.SpeedHistogram.speedsOf(particles);
      const { mean, std } = window.SpeedHistogram.draw(histCanvasCtx, speeds, { w: HIST_W, h: HIST_H, bins: HIST_BINS, vMax: HIST_VMAX });
      const txt = mount.querySelector('#gp-hist-stats');
      if (txt) txt.innerHTML = `<span style="color:#A6512B;font-weight:600;">⟨v⟩ = ${mean.toFixed(2)}</span> · écart-type σ = ${std.toFixed(2)} (u.a.)`;
    }

    function updateForceGauge() {
      const instant = pMeasuredRaw(GAUGE_WINDOW) * CANVAS_H; // revient en unités de force brute
      const mean = forceAttendueRaw(); // repère fixe (loi des gaz parfaits), pas une moyenne mesurée
      const fillEl = mount.querySelector('#gp-gauge-fill');
      const meanEl = mount.querySelector('#gp-gauge-mean');
      if (fillEl) fillEl.style.height = Math.min(100, Math.max(0, instant / FORCE_YMAX * 100)) + '%';
      if (meanEl) meanEl.style.bottom = Math.min(100, Math.max(0, mean / FORCE_YMAX * 100)) + '%';
      const txt = mount.querySelector('#gp-force-stats');
      if (txt) txt.innerHTML = `<span style="color:#A6512B;font-weight:600;">Force moyenne attendue</span> ≈ ${mean.toFixed(2)} u.a. (loi des gaz parfaits)`;
    }

    function updateReadouts() {
      const pm = pMeasuredDisplay();
      const txtVn = mount.querySelector('#gp-txt-vn');
      if (txtVn) txtVn.textContent = vDisplay().toFixed(2);
      const combined = mount.querySelector('#gp-combined-value');
      if (combined) combined.textContent = ((pm * vDisplay()) / input.T).toFixed(2);
    }

    function renderClapeyron() {
      if (!clapMount) return;
      const Vmax = 12, Pmax = 1.6;
      const isothermTs = [0.3, 1.0, 1.5, 2.2, 3.0];
      const elements = isothermTs.map(T => {
        const vStart = Math.max(0.5, T / Pmax);
        return { type: 'curve', points: isothermPoints(T, vStart, Vmax, 40), cls: 'gp-isotherm-bg' };
      });
      elements.push({ type: 'point', V: Math.min(Vmax, vDisplay()), P: Math.min(Pmax, pAttendueDisplay()), label: 'État actuel', cls: 'gp-point-actuel' });
      Clapeyron.render(clapMount, { width: 380, height: 280, Vmax, Pmax, elements, unitV: 'u.a.', unitP: 'u.a.' });
    }

    function loop() {
      if (destroyed) return;
      step();
      drawFrame();
      drawHistogram();
      updateForceGauge();
      updateReadouts();
      frameCount++;
      if (frameCount % 6 === 0) renderClapeyron();
      stepDalton();
      drawDalton();
      updateDaltonReadouts();
      rafId = requestAnimationFrame(loop);
    }

    function quizSummaryHtml(nbOk, total) {
      return `
        <div class="card">
          <h3>Quizz terminé</h3>
          <p>${nbOk} / ${total} bonnes réponses du premier coup.</p>
          <button type="button" class="btn ghost" id="gp-quiz-restart">Recommencer le quizz</button>
        </div>`;
    }

    function renderQuiz() {
      const quizMount = mount.querySelector('#gp-quiz-mount');
      if (!quizMount) return;
      const quiz = STATE.atelier0.quiz;
      const questions = window.THERMO_QUIZ_GAZ_PARFAIT;
      if (quiz.index >= questions.length) {
        const nbOk = quiz.results.filter(r => r.correct).length;
        quizMount.innerHTML = quizSummaryHtml(nbOk, questions.length);
        quizMount.querySelector('#gp-quiz-restart').addEventListener('click', () => {
          STATE.atelier0.quiz = { index: 0, results: [] };
          persist();
          renderQuiz();
        });
        return;
      }
      quizMount.innerHTML = `<p class="m-meta">Question ${quiz.index + 1} / ${questions.length}</p>`;
      const exoMount = document.createElement('div');
      quizMount.appendChild(exoMount);
      window.QuestionUI.renderPracticeExercise(exoMount, questions[quiz.index], (result) => {
        STATE.atelier0.quiz.results.push(result);
        STATE.atelier0.quiz.index++;
        persist();
        renderQuiz();
      });
      if (window.MathRender) window.MathRender.render(quizMount);
    }

    function draw() {
      mount.innerHTML = `
        <div class="pont">
          <span class="pont-tag">Déjà vu au lycée</span>
          <span class="pont-lycee">Tu as déjà manipulé, séparément, l'effet d'une compression, d'un chauffage ou d'un changement de pression sur un gaz.</span>
          <b>Ici</b>, ces trois lois se révèlent être des cas particuliers d'une seule équation : l'équation d'état du gaz parfait.
        </div>

        <div class="card">
          <h3>L'équation d'état</h3>
          <p>Pour $n$ moles de gaz parfait, à l'équilibre : $$PV = nRT$$ où $R$ est la constante des gaz parfaits. Cette unique relation contient les trois lois particulières ci-dessous, chacune obtenue en bloquant l'une des trois grandeurs P, V, T.</p>
          <div class="gp-law-grid">
            <div class="gp-law-card">
              <h4>Boyle-Mariotte — T bloquée</h4>
              <p>$$PV = \\text{cste}$$ Curseur T immobile, fais varier Volume/N : P mesurée et V/N varient en sens contraire.</p>
            </div>
            <div class="gp-law-card">
              <h4>Gay-Lussac — V bloqué</h4>
              <p>$$\\dfrac{P}{T} = \\text{cste}$$ Curseur Volume/N immobile, fais varier T : P mesurée suit T.</p>
            </div>
            <div class="gp-law-card">
              <h4>Charles — P bloquée</h4>
              <p>$$\\dfrac{V}{T} = \\text{cste}$$ Essaie de trouver un autre réglage (V/N, T) donnant la même pression mesurée : le rapport V/T s'y retrouve inchangé.</p>
            </div>
            <div class="gp-law-card">
              <h4>Loi générale</h4>
              <p>$$\\dfrac{PV}{T} = \\text{cste}$$ Toujours vraie, quels que soient tes réglages : cette constante, c'est $nR$, et elle ne peut changer que si $n$ change. PV/T constant traduit donc la conservation de la matière (aucune particule n'entre ni ne sort de l'enceinte).</p>
            </div>
          </div>
          <p class="m-meta">Exemple numérique (unités du reste du module) : à $P_0=1{,}00\\times10^5$ Pa, $V_0=1{,}00$ L, $T_0=300$ K, on vérifie $P_0 V_0 = ${(Physics.P0 * Physics.V0).toFixed(2)}$ J $= nR\\,T_0 = ${(Physics.NR * Physics.T0).toFixed(2)}$ J.</p>
        </div>

        <div class="predict-box">
          <h4>Avant de manipuler — prédis</h4>
          <p style="font-size:13.5px;margin:0 0 4px;"><b>À température fixée, si tu augmentes le volume par particule (V/N), la pression mesurée va…</b></p>
          <div class="predict-row" data-key="T">
            <button data-val="augmenter">Augmenter</button>
            <button data-val="diminuer">Diminuer</button>
            <button data-val="stable">Rester stable</button>
          </div>
        </div>

        <div class="card">
          <h3>Commandes</h3>
          <div class="ctrl-row">
            <label>T (température, u.a.) : <span class="ctrl-value" id="gp-val-T">${input.T.toFixed(1)}</span></label>
            <input type="range" id="gp-T" min="0.3" max="3.0" step="0.1" value="${input.T}">
          </div>
          <div class="ctrl-row">
            <label>Volume/N (position du piston) : <span class="ctrl-value" id="gp-val-fraction">${vDisplay().toFixed(2)}</span></label>
            <input type="range" id="gp-fraction" min="0.1" max="1.0" step="0.02" value="${input.fraction}">
          </div>
        </div>

        <div class="gaz-canvas-row">
          <div class="gaz-canvas-wrap"><canvas id="gp-canvas" width="${CANVAS_W}" height="${CANVAS_H}"></canvas></div>
          <div class="gaz-canvas-wrap gaz-hist-wrap"><canvas id="gp-hist-canvas" width="${HIST_W}" height="${HIST_H}"></canvas></div>
        </div>
        <p class="m-meta" id="gp-hist-stats" style="margin-top:-4px;">⟨v⟩ = — · écart-type σ = —</p>

        <div class="card">
          <h3>Force sur le piston</h3>
          <div class="gp-gauge-row">
            <div class="gp-gauge-track"><div class="gp-gauge-mean" id="gp-gauge-mean"></div><div class="gp-gauge-fill" id="gp-gauge-fill"></div></div>
            <div class="gp-gauge-label">
              <p class="m-meta">La barre fluctue, choc par choc, autour de sa valeur moyenne (trait).</p>
              <p class="m-meta" id="gp-force-stats">Force moyenne ≈ — u.a.</p>
            </div>
          </div>
        </div>

        <div class="card">
          <h3>Pression mesurée</h3>
          <p class="m-meta">Volume/N = <span id="gp-txt-vn">—</span> u.a.</p>
          <div class="gp-combined">$\\dfrac{P\\cdot (V/N)}{R\\,T}$ = <span id="gp-combined-value">—</span></div>
          <p class="m-meta">Cette quantité doit rester proche de 1, aux fluctuations statistiques près (~1/√150 ≈ 8 %), quels que soient tes réglages — c'est la loi des gaz parfaits.</p>
        </div>

        <div class="card">
          <h3>Diagramme de Clapeyron</h3>
          <div id="gp-clapeyron"></div>
          <p class="m-meta">Les courbes tracées en arrière-plan sont des hyperboles, une par valeur de $T$ (0,3 / 1,0 / 1,5 / 2,2 / 3,0 u.a.). Le point marque l'état courant (V/N, pression attendue par la loi des gaz parfaits) — il ne fluctue pas.</p>
        </div>

        <div class="card">
          <h3>Un mélange de gaz : la loi de Dalton</h3>
          <p>Dans un mélange de plusieurs gaz parfaits qui n'interagissent pas chimiquement, chaque gaz se comporte comme s'il occupait seul tout le volume disponible, à la même température : sa <b>pression partielle</b> $P_i$ vaut $$P_i = \\dfrac{n_i R T}{V}$$ et la pression totale du mélange est leur somme : $$P_{totale} = \\sum_i P_i$$ — c'est la loi de Dalton.</p>
        </div>

        <div class="predict-box">
          <h4>Avant de manipuler — prédis</h4>
          <p style="font-size:13.5px;margin:0 0 4px;"><b>On retire la cloison qui sépare deux gaz différents (même température, même pression initiale de chaque côté). La pression de chacun des deux gaz, prise séparément, va…</b></p>
          <div class="predict-row" data-key="dalton">
            <button data-val="augmenter">Augmenter</button>
            <button data-val="diminuer">Diminuer</button>
            <button data-val="stable">Rester stable</button>
          </div>
        </div>

        <div class="card">
          <h3>Mélanger deux gaz : le modèle de la cloison retirée</h3>
          <p class="m-meta">Deux gaz différents (disques ocre et bleus), même température, même nombre de particules de chaque côté d'une cloison fixe — donc même pression initiale des deux côtés. En la retirant, les deux gaz se mélangent par diffusion (mêmes collisions élastiques qu'ailleurs dans ce module) : aucun travail n'est fourni (pas de piston) et l'enceinte reste isolée, donc ΔU = 0 — exactement le modèle de la détente de Joule–Gay-Lussac.</p>
          <div class="gaz-canvas-row">
            <div class="gaz-canvas-wrap"><canvas id="dalton-canvas" width="${CANVAS_W}" height="${DALTON_H}"></canvas></div>
          </div>
          <button type="button" class="btn ghost" id="dalton-ouvrir">Retirer la cloison</button>
          <div class="etat-grid" style="margin-top:10px;">
            <div class="etat-card"><div class="e-label">P (ocre) avant</div><div class="e-value" id="dalton-pa-avant">—</div></div>
            <div class="etat-card"><div class="e-label">P (ocre) maintenant</div><div class="e-value" id="dalton-pa-maintenant">—</div></div>
            <div class="etat-card"><div class="e-label">P (bleu) avant</div><div class="e-value" id="dalton-pb-avant">—</div></div>
            <div class="etat-card"><div class="e-label">P (bleu) maintenant</div><div class="e-value" id="dalton-pb-maintenant">—</div></div>
          </div>
          <div class="gp-combined">P totale : avant (= pression commune de chaque compartiment isolé) = <span id="dalton-ptot-avant">—</span> · maintenant (= P(ocre) + P(bleu) mélangées) = <span id="dalton-ptot-maintenant">—</span></div>
          <p class="m-meta">Chaque pression partielle est divisée par deux (le volume accessible à chaque gaz double), mais leur somme — la pression totale — ne change pas : c'est la loi de Dalton, $P_{totale} = P_{ocre} + P_{bleu}$.</p>
        </div>

        <div class="card">
          <h3>Quizz</h3>
          <div id="gp-quiz-mount"></div>
        </div>
      `;

      canvas = mount.querySelector('#gp-canvas');
      canvasCtx = canvas.getContext('2d');
      histCanvas = mount.querySelector('#gp-hist-canvas');
      histCanvasCtx = histCanvas.getContext('2d');
      clapMount = mount.querySelector('#gp-clapeyron');
      daltonCanvas = mount.querySelector('#dalton-canvas');
      daltonCtx = daltonCanvas.getContext('2d');
      wire();
      renderClapeyron();
      renderQuiz();
      if (window.MathRender) window.MathRender.render(mount);
    }

    function wire() {
      mount.querySelectorAll('.predict-row').forEach(row => {
        row.querySelectorAll('button').forEach(b => {
          if (input.predictions[row.dataset.key] === b.dataset.val) b.classList.add('selected');
          b.addEventListener('click', () => {
            input.predictions[row.dataset.key] = b.dataset.val;
            persist();
            row.querySelectorAll('button').forEach(x => x.classList.remove('selected'));
            b.classList.add('selected');
          });
        });
      });

      mount.querySelector('#gp-T').addEventListener('input', (ev) => {
        input.T = parseFloat(ev.target.value);
        mount.querySelector('#gp-val-T').textContent = input.T.toFixed(1);
        persist();
      });

      mount.querySelector('#gp-fraction').addEventListener('input', (ev) => {
        input.fraction = parseFloat(ev.target.value);
        mount.querySelector('#gp-val-fraction').textContent = vDisplay().toFixed(2);
        persist();
      });

      mount.querySelector('#dalton-ouvrir').addEventListener('click', () => {
        if (dividerDaltonActive) {
          frozenDalton = { PA: pDaltonMeasured(impulseA), PB: pDaltonMeasured(impulseB) };
          dividerDaltonActive = false;
        } else {
          initDalton();
        }
      });
    }

    function startLoopIfNeeded() {
      if (rafId === null) loop();
    }

    draw();
    initParticles();
    initDalton();
    startLoopIfNeeded();

    return function destroy() {
      destroyed = true;
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }

  window.ThermoAteliers = window.ThermoAteliers || {};
  window.ThermoAteliers['atelier-0'] = { id: 'atelier-0', titre: 'Découvrir la loi des gaz parfaits', render };
})();

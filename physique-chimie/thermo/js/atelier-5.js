/*
 * Atelier 5 — « D'où vient l'énergie interne ? ». Ouvre la boîte noire U des
 * ateliers 1 à 4 : U est une somme d'énergies cinétiques microscopiques,
 * U = Σ (1/2) m v² (disques durs, mêmes collisions élastiques que les
 * ateliers 0 et 4). En 2D (2 degrés de liberté de translation), l'équipartition
 * donne U = N·k_B·T exactement (k_B = 1, m = 1 dans les unités du simulateur) ;
 * le texte fait explicitement le pont vers le résultat 3D du programme
 * (C_v = 3R/2 pour un monoatomique, déjà utilisé dans les ateliers 1 à 3).
 *
 * Trois simulations indépendantes, trois rôles différents pour T :
 *  1. Compression à T fixée : un thermostat impose ⟨v²⟩ = 2T à chaque image
 *     (T est un réglage, comme dans l'atelier 0) — on vérifie que U mesurée
 *     ne dépend que de T, pas de V/N.
 *  2. Détente de Joule–Gay-Lussac : AUCUN thermostat. T n'est plus un
 *     réglage mais une grandeur mesurée (via l'énergie cinétique réelle des
 *     particules). Une cloison fixe est retirée (pas déplacée : aucun
 *     travail), l'enceinte reste isolée (aucun transfert thermique) : U
 *     mesurée après ouverture reste donc égale à U mesurée juste avant.
 *  3. Chauffage isochore (calorimétrie) : AUCUN thermostat non plus. Un
 *     dispositif (résistance) délivre une puissance CONSTANTE, connue, de
 *     signe positif en chauffage et négatif en refroidissement ; c'est
 *     l'élève qui démarre et arrête le dispositif, donc qui fixe la durée du
 *     cycle — et donc Q = puissance × durée, réellement délivré. La paroi
 *     est fixe (pas de piston, W = 0) donc ΔU = Q exactement. Chaque cycle
 *     (démarrer → arrêter) ajoute un point (ΔT mesurée, Q) sur un graphe :
 *     l'alignement des points sur la droite Q = N·ΔT (pente théorique 2D,
 *     N = C_v extensif en unités du simulateur) est la mesure de C_v, plutôt
 *     qu'un unique rapport Q/ΔT affiché en texte.
 */
(function () {
  const N = 100;
  const R = 4;
  const DIM_W = 480, DIM_H = 260;
  const HIST_W = 300, HIST_H = 190, HIST_BINS = 14, HIST_VMAX = 8;
  const U_BAR_MAX = 400, T_BAR_MAX = 3.5; // échelles fixes des barres U mesurée / T
  const POWER_PER_FRAME = 0.5; // puissance constante du dispositif (u.a. d'énergie par image), signée (+chauffage/−refroidissement)
  const GRAPH_W = 300, GRAPH_H = 190;
  const GRAPH_DT_MAX = 2.0; // échelle fixe de l'axe ΔT (u.a.)
  const GRAPH_Q_MAX = 220; // échelle fixe de l'axe Q (u.a.) ; cohérente avec N = 100 (pente théorique Q = N·ΔT)

  function defaultInput() {
    return { T: 1.5, fraction: 1.0, predictions: { compression: null, detente: null, chauffage: null } };
  }

  // ---------------------------------------------------------------- utilitaires communs
  function makeParticles(n, xMin, xMax, yMin, yMax, T) {
    const arr = [];
    for (let i = 0; i < n; i++) {
      const speed = Math.sqrt(2 * T) * (0.5 + Math.random());
      const angle = Math.random() * Math.PI * 2;
      arr.push({
        x: xMin + R + Math.random() * (xMax - xMin - 2 * R),
        y: yMin + R + Math.random() * (yMax - yMin - 2 * R),
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed
      });
    }
    return arr;
  }

  function boundsBounce(particles, xMin, xMax, yMin, yMax) {
    particles.forEach(p => {
      p.x += p.vx; p.y += p.vy;
      if (p.x < xMin + R) { p.x = xMin + R; p.vx = -p.vx; }
      else if (p.x > xMax - R) { p.x = xMax - R; p.vx = -p.vx; }
      if (p.y < yMin + R) { p.y = yMin + R; p.vy = -p.vy; }
      else if (p.y > yMax - R) { p.y = yMax - R; p.vy = -p.vy; }
    });
  }

  // Collisions élastiques disque-disque (masses égales : on échange la
  // composante de vitesse portée par la ligne des centres) — code identique
  // à celui des ateliers 0 et 4.
  function resolveCollisions(particles) {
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
  }

  function kineticEnergyTotal(particles) {
    let s = 0;
    particles.forEach(p => { s += p.vx * p.vx + p.vy * p.vy; });
    return s / 2; // m = 1
  }

  function drawBox(ctx2d, w, h, particles, dividerX) {
    ctx2d.clearRect(0, 0, w, h);
    ctx2d.fillStyle = '#1d1a14';
    ctx2d.fillRect(0, 0, w, h);
    ctx2d.strokeStyle = '#6b6354';
    ctx2d.lineWidth = 2;
    ctx2d.strokeRect(1, 1, w - 2, h - 2);
    if (dividerX !== null && dividerX !== undefined) {
      ctx2d.fillStyle = '#A6512B';
      ctx2d.fillRect(dividerX - 2, 0, 4, h);
    }
    ctx2d.fillStyle = '#E8DCC0';
    particles.forEach(p => {
      ctx2d.beginPath();
      ctx2d.arc(p.x, p.y, R, 0, Math.PI * 2);
      ctx2d.fill();
    });
  }

  // Dispositif de chauffage/refroidissement : zigzag de résistance dessiné au
  // centre de l'enceinte, noir (couleur du fond) au repos, rouge pendant un
  // chauffage, bleu pendant un refroidissement — jamais coloré en dehors du
  // transfert thermique lui-même.
  function drawResistor(ctx2d, w, h, mode) {
    const color = mode === 'chauffage' ? '#D1453B' : mode === 'refroidissement' ? '#3B82C4' : '#1d1a14';
    const cx = w / 2;
    const zigTop = 36, zigBot = h - 36, segs = 7, amp = 11;
    const segH = (zigBot - zigTop) / segs;
    ctx2d.strokeStyle = color;
    ctx2d.lineWidth = 3;
    ctx2d.beginPath();
    ctx2d.moveTo(cx, 0);
    ctx2d.lineTo(cx, zigTop);
    for (let i = 0; i < segs; i++) {
      const y0 = zigTop + i * segH, y1 = y0 + segH;
      const x = cx + (i % 2 === 0 ? amp : -amp);
      ctx2d.lineTo(x, (y0 + y1) / 2);
    }
    ctx2d.lineTo(cx, zigBot);
    ctx2d.lineTo(cx, h);
    ctx2d.stroke();
  }

  // Met à jour la paire de barres horizontales U mesurée / T (échelles fixes
  // U_BAR_MAX / T_BAR_MAX), partagée par les simulations 1 et 3.
  function updateUTBars(mount, idSuffix, Um, Tm) {
    const el = (sel) => mount.querySelector(sel);
    const barU = el('#ei-bar-u-' + idSuffix), barT = el('#ei-bar-t-' + idSuffix);
    if (barU) barU.style.width = Math.min(100, Math.max(0, Um / U_BAR_MAX * 100)) + '%';
    if (barT) barT.style.width = Math.min(100, Math.max(0, Tm / T_BAR_MAX * 100)) + '%';
    const txtU = el('#ei-txt-u-' + idSuffix), txtT = el('#ei-txt-t-' + idSuffix);
    if (txtU) txtU.textContent = Um.toFixed(1);
    if (txtT) txtT.textContent = Tm.toFixed(2);
  }

  function utBarsHtml(idSuffix) {
    return `
      <div class="gaz-mesure" style="flex-direction:column;">
        <div style="width:100%;">
          <p class="m-meta">U mesurée = Σ ½mv² : <span id="ei-txt-u-${idSuffix}">—</span> u.a.</p>
          <div style="height:14px;border-radius:7px;background:var(--parchment-deep);"><div id="ei-bar-u-${idSuffix}" style="height:100%;border-radius:7px;background:var(--rust);width:0%;"></div></div>
        </div>
        <div style="width:100%;margin-top:8px;">
          <p class="m-meta">T mesurée : <span id="ei-txt-t-${idSuffix}">—</span> u.a.</p>
          <div style="height:14px;border-radius:7px;background:var(--parchment-deep);"><div id="ei-bar-t-${idSuffix}" style="height:100%;border-radius:7px;background:var(--moss);width:0%;"></div></div>
        </div>
      </div>`;
  }

  function render(mount, ctx) {
    const { persist, STATE, Physics } = ctx;
    if (!STATE.atelier5.input) STATE.atelier5.input = defaultInput();
    if (!STATE.atelier5.quiz) STATE.atelier5.quiz = { index: 0, results: [] };
    if (!STATE.atelier5.sim3Points) STATE.atelier5.sim3Points = [];
    const input = STATE.atelier5.input;
    const points3 = STATE.atelier5.sim3Points;

    let rafId = null, destroyed = false;

    // ---- Sim 1 : compression à T fixée (thermostat actif, T = réglage) ----
    let p1 = [];
    let canvas1, ctx1, hist1, histCtx1;
    function pistonX1() { return DIM_W * input.fraction; }
    function initSim1() { p1 = makeParticles(N, 0, pistonX1(), 0, DIM_H, input.T); }
    function stepSim1() {
      let sumSq = 0;
      p1.forEach(p => { sumSq += p.vx * p.vx + p.vy * p.vy; });
      const msq = sumSq / p1.length;
      if (msq > 1e-9) {
        const f = Math.sqrt(2 * input.T / msq);
        p1.forEach(p => { p.vx *= f; p.vy *= f; });
      }
      boundsBounce(p1, 0, pistonX1(), 0, DIM_H);
      resolveCollisions(p1);
    }

    // ---- Sim 2 : détente de Joule–Gay-Lussac (pas de thermostat) ----
    const T2_INIT = 1.5;
    let p2 = [], divider2Active = true, frozen2 = null;
    let canvas2, ctx2, hist2, histCtx2;
    function initSim2() {
      p2 = makeParticles(N, 0, DIM_W / 2, 0, DIM_H, T2_INIT);
      divider2Active = true;
      frozen2 = null;
    }
    function stepSim2() {
      const xMax = divider2Active ? DIM_W / 2 : DIM_W;
      boundsBounce(p2, 0, xMax, 0, DIM_H);
      resolveCollisions(p2);
    }

    // ---- Sim 3 : chauffage isochore (pas de thermostat, puissance constante,
    // l'élève démarre/arrête le dispositif — c'est lui qui fixe la durée) ----
    const T3_INIT = 1.0;
    let p3 = [];
    let mode3 = 'idle'; // 'idle' | 'chauffage' | 'refroidissement'
    let runStartT3 = null, runQ3 = 0;
    let canvas3, ctx3, hist3, histCtx3, graph3, graphCtx3;
    // Réinitialise seulement les particules (appelé au montage : ne doit pas
    // effacer l'historique persistant des points du graphe Q / ΔT).
    function resetParticles3() {
      p3 = makeParticles(N, 0, DIM_W, 0, DIM_H, T3_INIT);
      mode3 = 'idle'; runStartT3 = null; runQ3 = 0;
    }
    // Réinitialisation complète (bouton « Réinitialiser ») : efface aussi
    // l'historique des points du graphe.
    function initSim3() {
      resetParticles3();
      points3.length = 0;
      persist();
    }
    function stepSim3() {
      boundsBounce(p3, 0, DIM_W, 0, DIM_H);
      resolveCollisions(p3);
      if (mode3 !== 'idle') {
        const sign = mode3 === 'chauffage' ? 1 : -1;
        const Ucur = kineticEnergyTotal(p3);
        let Unew = Ucur + sign * POWER_PER_FRAME;
        Unew = Math.max(N * 0.1, Unew); // T ne descend pas sous 0,1 u.a.
        const factor = Math.sqrt(Unew / Ucur);
        p3.forEach(p => { p.vx *= factor; p.vy *= factor; });
        runQ3 += (Unew - Ucur); // transfert thermique réellement délivré (borné si on a saturé)
      }
    }
    function toggleRun3(which) {
      if (mode3 === 'idle') {
        mode3 = which;
        runStartT3 = kineticEnergyTotal(p3) / N;
        runQ3 = 0;
      } else if (mode3 === which) {
        const tEnd = kineticEnergyTotal(p3) / N;
        points3.push({ dT: tEnd - runStartT3, Q: runQ3 });
        persist();
        mode3 = 'idle'; runStartT3 = null; runQ3 = 0;
      }
      updateSim3Buttons();
    }
    function updateSim3Buttons() {
      const bC = mount.querySelector('#ei-chauffer'), bR = mount.querySelector('#ei-refroidir');
      if (bC) {
        bC.textContent = mode3 === 'chauffage' ? 'Arrêter' : 'Chauffer';
        bC.classList.toggle('active', mode3 === 'chauffage');
        bC.disabled = mode3 === 'refroidissement';
      }
      if (bR) {
        bR.textContent = mode3 === 'refroidissement' ? 'Arrêter' : 'Refroidir';
        bR.classList.toggle('active', mode3 === 'refroidissement');
        bR.disabled = mode3 === 'chauffage';
      }
    }

    function drawHistInto(histCtxEl, particles, idSuffix) {
      if (!histCtxEl) return;
      const speeds = window.SpeedHistogram.speedsOf(particles);
      const { mean, std } = window.SpeedHistogram.draw(histCtxEl, speeds, { w: HIST_W, h: HIST_H, bins: HIST_BINS, vMax: HIST_VMAX });
      const txt = mount.querySelector('#ei-hist-stats-' + idSuffix);
      if (txt) txt.innerHTML = `⟨v⟩ = ${mean.toFixed(2)} · σ = ${std.toFixed(2)} (u.a.)`;
    }

    function updateSim1Readouts() {
      const Um = kineticEnergyTotal(p1);
      updateUTBars(mount, '1', Um, Um / N);
    }

    function updateSim2Readouts() {
      const Unow = kineticEnergyTotal(p2);
      const elAvant = mount.querySelector('#ei-u-avant');
      const elApres = mount.querySelector('#ei-u-apres');
      const elDelta = mount.querySelector('#ei-delta-u2');
      if (elApres) elApres.textContent = Unow.toFixed(2);
      if (frozen2 === null) {
        if (elAvant) elAvant.textContent = '—';
        if (elDelta) elDelta.textContent = '—';
      } else {
        if (elAvant) elAvant.textContent = frozen2.toFixed(2);
        if (elDelta) elDelta.textContent = (Unow - frozen2 >= 0 ? '+' : '') + (Unow - frozen2).toFixed(3);
      }
      const btn = mount.querySelector('#ei-ouvrir');
      if (btn) btn.textContent = divider2Active ? 'Retirer la cloison' : 'Recommencer';
    }

    function updateSim3Readouts() {
      const Um = kineticEnergyTotal(p3);
      const Tnow = Um / N;
      updateUTBars(mount, '3', Um, Tnow);
      const cycleEl = mount.querySelector('#ei-cycle-3');
      if (cycleEl) {
        if (mode3 === 'idle') {
          cycleEl.textContent = 'Aucun cycle en cours — clique sur « Chauffer » ou « Refroidir » pour en démarrer un.';
        } else {
          const dT = Tnow - runStartT3;
          cycleEl.textContent = `Cycle en cours (${mode3}) : Q = ${runQ3.toFixed(1)} u.a. · ΔT = ${(dT >= 0 ? '+' : '') + dT.toFixed(2)} u.a.`;
        }
      }
    }

    function drawGraph3() {
      if (!graphCtx3) return;
      const w = GRAPH_W, h = GRAPH_H;
      const padL = 10, padR = 10, padT = 20, padB = 18;
      const plotW = w - padL - padR, plotH = h - padT - padB;
      const cx = padL + plotW / 2, cy = padT + plotH / 2;
      const sx = (plotW / 2) / GRAPH_DT_MAX, sy = (plotH / 2) / GRAPH_Q_MAX;
      function toXY(dT, Q) {
        return {
          x: cx + Math.max(-GRAPH_DT_MAX, Math.min(GRAPH_DT_MAX, dT)) * sx,
          y: cy - Math.max(-GRAPH_Q_MAX, Math.min(GRAPH_Q_MAX, Q)) * sy
        };
      }
      graphCtx3.clearRect(0, 0, w, h);
      graphCtx3.fillStyle = '#1d1a14';
      graphCtx3.fillRect(0, 0, w, h);

      graphCtx3.strokeStyle = '#6b6354';
      graphCtx3.lineWidth = 1;
      graphCtx3.beginPath();
      graphCtx3.moveTo(padL, cy); graphCtx3.lineTo(w - padR, cy);
      graphCtx3.moveTo(cx, padT); graphCtx3.lineTo(cx, h - padB);
      graphCtx3.stroke();

      const refA = toXY(-GRAPH_DT_MAX, -N * GRAPH_DT_MAX), refB = toXY(GRAPH_DT_MAX, N * GRAPH_DT_MAX);
      graphCtx3.strokeStyle = '#6b8f57';
      graphCtx3.setLineDash([4, 3]);
      graphCtx3.beginPath();
      graphCtx3.moveTo(refA.x, refA.y); graphCtx3.lineTo(refB.x, refB.y);
      graphCtx3.stroke();
      graphCtx3.setLineDash([]);

      graphCtx3.fillStyle = '#C89B3C';
      points3.forEach(pt => {
        const { x, y } = toXY(pt.dT, pt.Q);
        graphCtx3.beginPath();
        graphCtx3.arc(x, y, 4, 0, Math.PI * 2);
        graphCtx3.fill();
      });

      graphCtx3.fillStyle = '#E8DCC0';
      graphCtx3.font = '11px "IBM Plex Mono", monospace';
      graphCtx3.textAlign = 'left';
      graphCtx3.fillText('Q (u.a.)', padL, 14);
      graphCtx3.textAlign = 'right';
      graphCtx3.fillText('ΔT (u.a.) →', w - padR, h - 4);
    }

    function loop() {
      if (destroyed) return;
      stepSim1(); drawBox(ctx1, DIM_W, DIM_H, p1, pistonX1()); drawHistInto(histCtx1, p1, '1'); updateSim1Readouts();
      stepSim2(); drawBox(ctx2, DIM_W, DIM_H, p2, divider2Active ? DIM_W / 2 : null); drawHistInto(histCtx2, p2, '2'); updateSim2Readouts();
      stepSim3(); drawBox(ctx3, DIM_W, DIM_H, p3, null); drawResistor(ctx3, DIM_W, DIM_H, mode3); drawHistInto(histCtx3, p3, '3'); updateSim3Readouts(); drawGraph3();
      rafId = requestAnimationFrame(loop);
    }

    function quizSummaryHtml(nbOk, total) {
      return `
        <div class="card">
          <h3>Quizz terminé</h3>
          <p>${nbOk} / ${total} bonnes réponses du premier coup.</p>
          <button type="button" class="btn ghost" id="ei-quiz-restart">Recommencer le quizz</button>
        </div>`;
    }

    function renderQuiz() {
      const quizMount = mount.querySelector('#ei-quiz-mount');
      if (!quizMount) return;
      const quiz = STATE.atelier5.quiz;
      const questions = window.THERMO_QUIZ_ENERGIE_INTERNE;
      if (quiz.index >= questions.length) {
        const nbOk = quiz.results.filter(r => r.correct).length;
        quizMount.innerHTML = quizSummaryHtml(nbOk, questions.length);
        quizMount.querySelector('#ei-quiz-restart').addEventListener('click', () => {
          STATE.atelier5.quiz = { index: 0, results: [] };
          persist();
          renderQuiz();
        });
        return;
      }
      quizMount.innerHTML = `<p class="m-meta">Question ${quiz.index + 1} / ${questions.length}</p>`;
      const exoMount = document.createElement('div');
      quizMount.appendChild(exoMount);
      window.QuestionUI.renderPracticeExercise(exoMount, questions[quiz.index], (result) => {
        STATE.atelier5.quiz.results.push(result);
        STATE.atelier5.quiz.index++;
        persist();
        renderQuiz();
      });
      if (window.MathRender) window.MathRender.render(quizMount);
    }

    function draw() {
      mount.innerHTML = `
        <div class="pont">
          <span class="pont-tag">Déjà vu au lycée</span>
          <span class="pont-lycee">L'énergie interne U était une grandeur abstraite du système, qui n'apparaissait que dans le premier principe ΔU = W + Q.</span>
          <b>Ici</b>, on l'ouvre : U est une somme d'énergies cinétiques microscopiques.
        </div>

        <div class="card">
          <h3>Une somme d'énergies cinétiques</h3>
          <p>Pour un gaz parfait, sans interaction entre particules, $$U = \\sum_i \\frac12 m v_i^2$$ Dans les trois simulations ci-dessous (disques durs, mêmes collisions élastiques que les ateliers 0 et 4), on la mesure directement en sommant l'énergie cinétique des 100 particules.</p>
          <p class="m-meta">En 2D (2 degrés de liberté de translation), l'équipartition de l'énergie donne exactement $U = N k_B T$ (avec $m=1$, $k_B=1$ dans les unités du simulateur). En 3D (3 degrés de liberté), le même raisonnement donne $U = \\frac32 nRT$ pour une mole de monoatomique, d'où $C_v = \\frac32 R$ — la formule déjà utilisée dans les ateliers 1 à 3 (avec $nR = ${Physics.NR.toFixed(2)}$ J/K, cela donne $C_v = ${Physics.CV_MONO.toFixed(2)}$ J/K).</p>
        </div>

        <div class="predict-box">
          <h4>Avant de manipuler — prédis</h4>
          <p style="font-size:13.5px;margin:0 0 4px;"><b>Si tu comprimes le gaz (V/N diminue) à température fixée, son énergie interne U va…</b></p>
          <div class="predict-row" data-key="compression">
            <button data-val="augmenter">Augmenter</button>
            <button data-val="diminuer">Diminuer</button>
            <button data-val="stable">Rester stable</button>
          </div>
        </div>

        <div class="card">
          <h3>Simulation 1 — comprimer à température fixée</h3>
          <p class="m-meta">Un thermostat impose ici $\\langle v^2\\rangle = 2T$ à chaque image (comme dans l'atelier 0) : T est un réglage, pas une mesure.</p>
          <div class="ctrl-row">
            <label>T (température, u.a.) : <span class="ctrl-value" id="ei-val-T">${input.T.toFixed(1)}</span></label>
            <input type="range" id="ei-T" min="0.3" max="3.0" step="0.1" value="${input.T}">
          </div>
          <div class="ctrl-row">
            <label>Volume/N (position du piston) : <span class="ctrl-value" id="ei-val-fraction">${(input.fraction * 100).toFixed(0)} %</span></label>
            <input type="range" id="ei-fraction" min="0.2" max="1.0" step="0.02" value="${input.fraction}">
          </div>
          <div class="gaz-canvas-row">
            <div class="gaz-canvas-wrap"><canvas id="ei-canvas1" width="${DIM_W}" height="${DIM_H}"></canvas></div>
            <div class="gaz-canvas-wrap gaz-hist-wrap"><canvas id="ei-hist1" width="${HIST_W}" height="${HIST_H}"></canvas></div>
          </div>
          <p class="m-meta" id="ei-hist-stats-1">⟨v⟩ = — · σ = —</p>
          ${utBarsHtml('1')}
          <p class="m-meta">La barre T reste à la hauteur fixée par le thermostat, quoi que tu fasses. Regarde si la barre U mesurée bouge, elle, quand tu changes Volume/N : si elle ne bouge pas non plus, c'est que U ne dépend que de T.</p>
        </div>

        <div class="predict-box">
          <h4>Avant de manipuler — prédis</h4>
          <p style="font-size:13.5px;margin:0 0 4px;"><b>Lors d'une détente dans le vide (Joule–Gay-Lussac), sans paroi mobile ni échange avec l'extérieur, l'énergie interne va…</b></p>
          <div class="predict-row" data-key="detente">
            <button data-val="augmenter">Augmenter</button>
            <button data-val="diminuer">Diminuer</button>
            <button data-val="stable">Rester stable</button>
          </div>
        </div>

        <div class="card">
          <h3>Simulation 2 — détente de Joule–Gay-Lussac</h3>
          <p class="m-meta">Aucun thermostat ici : T n'est plus un réglage, c'est une grandeur mesurée. Les particules sont d'abord confinées par une cloison fixe (pas un piston : elle ne bouge pas). En la retirant, aucun travail n'est fourni (W = 0) et l'enceinte reste isolée (Q = 0).</p>
          <div class="gaz-canvas-row">
            <div class="gaz-canvas-wrap"><canvas id="ei-canvas2" width="${DIM_W}" height="${DIM_H}"></canvas></div>
            <div class="gaz-canvas-wrap gaz-hist-wrap"><canvas id="ei-hist2" width="${HIST_W}" height="${HIST_H}"></canvas></div>
          </div>
          <p class="m-meta" id="ei-hist-stats-2">⟨v⟩ = — · σ = —</p>
          <button type="button" class="btn ghost" id="ei-ouvrir">Retirer la cloison</button>
          <div class="etat-grid" style="margin-top:10px;">
            <div class="etat-card"><div class="e-label">U avant l'ouverture</div><div class="e-value" id="ei-u-avant">—</div></div>
            <div class="etat-card"><div class="e-label">U mesurée maintenant</div><div class="e-value" id="ei-u-apres">—</div></div>
            <div class="etat-card"><div class="e-label">ΔU</div><div class="e-value" id="ei-delta-u2">—</div></div>
          </div>
          <p class="m-meta">W = 0 (la cloison a disparu, elle n'a pas été déplacée) et Q = 0 (parois isolées) ⇒ ΔU = W + Q = 0, confirmé par la mesure ci-dessus.</p>
        </div>

        <div class="predict-box">
          <h4>Avant de manipuler — prédis</h4>
          <p style="font-size:13.5px;margin:0 0 4px;"><b>On chauffe le gaz à volume constant (paroi fixe, pas de piston). Son énergie interne va…</b></p>
          <div class="predict-row" data-key="chauffage">
            <button data-val="augmenter">Augmenter</button>
            <button data-val="diminuer">Diminuer</button>
            <button data-val="stable">Rester stable</button>
          </div>
        </div>

        <div class="card">
          <h3>Simulation 3 — chauffage isochore (calorimétrie)</h3>
          <p class="m-meta">Enceinte rigide, aucun piston : le volume ne peut pas changer, donc W = 0 quoi qu'il arrive. Une résistance (visible au centre de l'enceinte) délivre une puissance <b>constante</b>, connue — rouge pendant un chauffage, bleue pendant un refroidissement, noire (invisible) sinon. C'est toi qui démarres et arrêtes le dispositif : c'est donc toi qui fixes la durée du cycle, et donc $Q$ = puissance × durée réellement délivrée.</p>
          <div class="gaz-canvas-row">
            <div class="gaz-canvas-wrap"><canvas id="ei-canvas3" width="${DIM_W}" height="${DIM_H}"></canvas></div>
            <div class="gaz-canvas-wrap gaz-hist-wrap"><canvas id="ei-hist3" width="${HIST_W}" height="${HIST_H}"></canvas></div>
          </div>
          <p class="m-meta" id="ei-hist-stats-3">⟨v⟩ = — · σ = —</p>
          ${utBarsHtml('3')}
          <div class="mode-toggle" style="margin-top:10px;">
            <button type="button" id="ei-chauffer">Chauffer</button>
            <button type="button" id="ei-refroidir">Refroidir</button>
            <button type="button" class="btn ghost" id="ei-reinit3">Réinitialiser</button>
          </div>
          <p class="m-meta" id="ei-cycle-3">Aucun cycle en cours.</p>
          <div class="gaz-canvas-wrap" style="max-width:${GRAPH_W}px;">
            <canvas id="ei-graph3" width="${GRAPH_W}" height="${GRAPH_H}"></canvas>
          </div>
          <p class="m-meta">Chaque cycle (démarrer → arrêter) ajoute un point (ΔT mesurée, Q délivré). La droite en pointillés est la prédiction théorique $Q = N\\cdot\\Delta T$ (pente $N$, la valeur 2D de $C_v$ extensif) : si les points s'alignent dessus, c'est la loi $\\Delta U = Q = C_v\\Delta T$ qui est vérifiée. Comme W = 0 ici (paroi fixe), ΔU = Q : c'est bien $C_v$ qui est mesuré, pas $C_p$ (contrairement à une calorimétrie à l'air libre, où P est fixée et c'est ΔH = Q).</p>
        </div>

        <div class="card">
          <h3>Quizz</h3>
          <div id="ei-quiz-mount"></div>
        </div>
      `;

      canvas1 = mount.querySelector('#ei-canvas1'); ctx1 = canvas1.getContext('2d');
      hist1 = mount.querySelector('#ei-hist1'); histCtx1 = hist1.getContext('2d');
      canvas2 = mount.querySelector('#ei-canvas2'); ctx2 = canvas2.getContext('2d');
      hist2 = mount.querySelector('#ei-hist2'); histCtx2 = hist2.getContext('2d');
      canvas3 = mount.querySelector('#ei-canvas3'); ctx3 = canvas3.getContext('2d');
      hist3 = mount.querySelector('#ei-hist3'); histCtx3 = hist3.getContext('2d');
      graph3 = mount.querySelector('#ei-graph3'); graphCtx3 = graph3.getContext('2d');
      wire();
      updateSim3Buttons();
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

      mount.querySelector('#ei-T').addEventListener('input', (ev) => {
        input.T = parseFloat(ev.target.value);
        mount.querySelector('#ei-val-T').textContent = input.T.toFixed(1);
        persist();
      });
      mount.querySelector('#ei-fraction').addEventListener('input', (ev) => {
        input.fraction = parseFloat(ev.target.value);
        mount.querySelector('#ei-val-fraction').textContent = (input.fraction * 100).toFixed(0) + ' %';
        persist();
      });

      mount.querySelector('#ei-ouvrir').addEventListener('click', () => {
        if (divider2Active) {
          frozen2 = kineticEnergyTotal(p2);
          divider2Active = false;
        } else {
          initSim2();
        }
      });

      mount.querySelector('#ei-chauffer').addEventListener('click', () => toggleRun3('chauffage'));
      mount.querySelector('#ei-refroidir').addEventListener('click', () => toggleRun3('refroidissement'));
      mount.querySelector('#ei-reinit3').addEventListener('click', () => initSim3());
    }

    function startLoopIfNeeded() {
      if (rafId === null) loop();
    }

    draw();
    initSim1(); initSim2(); resetParticles3();
    startLoopIfNeeded();

    return function destroy() {
      destroyed = true;
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }

  window.ThermoAteliers = window.ThermoAteliers || {};
  window.ThermoAteliers['atelier-5'] = { id: 'atelier-5', titre: "D'où vient l'énergie interne ?", render };
})();

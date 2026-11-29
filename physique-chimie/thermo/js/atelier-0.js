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
 * (pression totale) ne change pas — c'est la loi de Dalton. Une question
 * de réflexion suit : un retour spontané à l'état séparé, par le seul jeu
 * des collisions, n'est pas impossible en mécanique (les chocs élastiques
 * sont réversibles) mais statistiquement vertigineusement improbable —
 * premier aperçu qualitatif de l'irréversibilité.
 *
 * Troisième simulation (mélange réglable) : les deux gaz, mélangés en
 * permanence (pas de cloison), avec un thermostat qui impose T (comme la
 * première simulation). T, le volume et les nombres de particules n_ocre
 * et n_bleu sont des réglages ; les fractions molaires x_ocre, x_bleu et
 * les pressions partielles P_ocre, P_bleu (mesurées indépendamment, sur
 * les parois gauche et mobile) sont affichées en direct, ainsi que leur
 * somme P_totale — et la vérification P_ocre/P_totale = x_ocre.
 *
 * Quatrième simulation (« Gaz microscopique ») : fusionnée depuis l'ancien
 * atelier 5 (fichier `atelier-4.js`, supprimé), explicitement qualitative —
 * curseurs agitation/volume (pas T/Volume-N), option d'interaction
 * attractive simplifiée (Lennard-Jones), comparaison à la tendance
 * P ∝ T/V plutôt qu'à la loi exacte (déjà vérifiée par la première
 * simulation de cet atelier).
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
  const DALTON_SETTLE_FRAMES = 900; // 15 s à 60 fps : délai laissé à la diffusion avant de figer la pression « après »

  const MIX_H = 300;
  const MIX_WINDOW = 600; // moyenne sur 10 s : beaucoup plus long que DALTON_WINDOW pour afficher des pressions stables (pas de bouton de mélange ici, la simulation tourne en continu)
  const MIX_DISPLAY_EVERY = 30; // ne rafraîchit l'affichage qu'une fois toutes les 0,5 s, pour que le nombre ne tremble pas à l'image près

  const MIC_WINDOW_FRAMES = 40; // fenêtre glissante pour la pression qualitative (~0,66 s à 60 fps)
  const MIC_HIST_VMAX = 9; // échelle fixe de l'histogramme qualitatif (curseur agitation : 0,3 à 3,0)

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
    if (!STATE.atelier0.micro) STATE.atelier0.micro = defaultMicInput();
    if (!STATE.atelier0.mix) STATE.atelier0.mix = defaultMixInput();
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
    let afterDalton = null; // { PA, PB } figées une fois le mélange équilibré (pas de valeur qui fluctue)
    let framesSinceOpen = 0;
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
      afterDalton = null;
      framesSinceOpen = 0;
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

      // Après le retrait, on laisse le temps à la diffusion de s'établir
      // avant de figer une mesure « après » stable (pas de valeur qui
      // fluctue en continu, comme demandé) — un nombre affiché trop tôt
      // sous-estimerait la pression réelle (le mélange n'est pas encore
      // homogène près des parois mesurées).
      if (!dividerDaltonActive && !afterDalton) {
        framesSinceOpen++;
        if (framesSinceOpen >= DALTON_SETTLE_FRAMES) {
          afterDalton = { PA: pDaltonMeasured(impulseA), PB: pDaltonMeasured(impulseB) };
        }
      }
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
      const noteEl = el('#dalton-wait-note');
      if (afterDalton) {
        if (el('#dalton-pa-maintenant')) el('#dalton-pa-maintenant').textContent = afterDalton.PA.toFixed(2);
        if (el('#dalton-pb-maintenant')) el('#dalton-pb-maintenant').textContent = afterDalton.PB.toFixed(2);
        if (el('#dalton-ptot-maintenant')) el('#dalton-ptot-maintenant').textContent = (afterDalton.PA + afterDalton.PB).toFixed(2);
        if (noteEl) noteEl.textContent = '';
      } else if (!dividerDaltonActive) {
        // Le mélange est en cours : on n'affiche pas de nombre qui
        // fluctuerait en continu, seulement un compte à rebours, le temps
        // que la diffusion homogénéise le mélange.
        const remaining = Math.max(0, Math.ceil((DALTON_SETTLE_FRAMES - framesSinceOpen) / 60));
        if (el('#dalton-pa-maintenant')) el('#dalton-pa-maintenant').textContent = '…';
        if (el('#dalton-pb-maintenant')) el('#dalton-pb-maintenant').textContent = '…';
        if (el('#dalton-ptot-maintenant')) el('#dalton-ptot-maintenant').textContent = '…';
        if (noteEl) noteEl.textContent = `Mélange en cours : mesure dans ${remaining} s (le temps que la diffusion homogénéise les deux gaz).`;
      } else {
        if (el('#dalton-pa-maintenant')) el('#dalton-pa-maintenant').textContent = '—';
        if (el('#dalton-pb-maintenant')) el('#dalton-pb-maintenant').textContent = '—';
        if (el('#dalton-ptot-maintenant')) el('#dalton-ptot-maintenant').textContent = '—';
        if (noteEl) noteEl.textContent = '';
      }
      if (frozenDalton) {
        if (el('#dalton-pa-avant')) el('#dalton-pa-avant').textContent = frozenDalton.PA.toFixed(2);
        if (el('#dalton-pb-avant')) el('#dalton-pb-avant').textContent = frozenDalton.PB.toFixed(2);
        // Avant le retrait, chaque compartiment occupait seul son propre
        // volume à la même pression : c'est CETTE valeur commune (pas leur
        // somme) qui se compare à la pression totale après mélange.
        if (el('#dalton-ptot-avant')) el('#dalton-ptot-avant').textContent = ((frozenDalton.PA + frozenDalton.PB) / 2).toFixed(2);
      } else {
        if (el('#dalton-pa-avant')) el('#dalton-pa-avant').textContent = '—';
        if (el('#dalton-pb-avant')) el('#dalton-pb-avant').textContent = '—';
        if (el('#dalton-ptot-avant')) el('#dalton-ptot-avant').textContent = '—';
      }
      const btn = el('#dalton-ouvrir');
      if (btn) btn.textContent = dividerDaltonActive ? 'Retirer la cloison' : 'Recommencer';
    }

    // ---- Mélange réglable de deux gaz (loi de Dalton, régime stationnaire) ----
    function defaultMixInput() {
      return { T: 1.5, volume: 1.0, nOcre: 60, nBleu: 40, predictions: { mixNOcre: null } };
    }
    let particlesMix = [];
    let impulseOcreMix = [], impulseBleuMix = [];
    let frameCountMix = 0;
    let mixDisplayCache = { pOcre: 0, pBleu: 0, pTotal: 0, verif: null };
    let mixCanvas, mixCtx;

    function pistonXMix() { return CANVAS_W * STATE.atelier0.mix.volume; }

    function initMix() {
      const mixInput = STATE.atelier0.mix;
      particlesMix = [];
      const w = pistonXMix();
      [['ocre', mixInput.nOcre], ['bleu', mixInput.nBleu]].forEach(([species, n]) => {
        for (let i = 0; i < n; i++) {
          const speed = Math.sqrt(2 * mixInput.T) * (0.5 + Math.random());
          const angle = Math.random() * Math.PI * 2;
          particlesMix.push({
            x: R + Math.random() * (w - 2 * R),
            y: R + Math.random() * (MIX_H - 2 * R),
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            species
          });
        }
      });
      impulseOcreMix = []; impulseBleuMix = [];
      frameCountMix = 0;
      mixDisplayCache = { pOcre: 0, pBleu: 0, pTotal: 0, verif: null };
    }

    function mixArea() { return pistonXMix() * MIX_H; }

    function stepMix() {
      const mixInput = STATE.atelier0.mix;
      // Thermostat : T est ici un réglage (comme dans la première
      // simulation de l'atelier), pas une grandeur mesurée.
      let sumSq = 0;
      particlesMix.forEach(p => { sumSq += p.vx * p.vx + p.vy * p.vy; });
      const msq = sumSq / (particlesMix.length || 1);
      if (msq > 1e-9) {
        const factor = Math.sqrt(2 * mixInput.T / msq);
        particlesMix.forEach(p => { p.vx *= factor; p.vy *= factor; });
      }

      const w = pistonXMix();
      let implOcre = 0, implBleu = 0;
      particlesMix.forEach(p => {
        p.x += p.vx; p.y += p.vy;
        if (p.y < R) { p.y = R; p.vy = -p.vy; }
        else if (p.y > MIX_H - R) { p.y = MIX_H - R; p.vy = -p.vy; }
        let impulse = 0;
        if (p.x < R) { p.x = R; impulse = 2 * Math.abs(p.vx); p.vx = -p.vx; }
        else if (p.x > w - R) { p.x = w - R; impulse = 2 * Math.abs(p.vx); p.vx = -p.vx; }
        if (impulse > 0) { if (p.species === 'ocre') implOcre += impulse; else implBleu += impulse; }
      });

      for (let i = 0; i < particlesMix.length; i++) {
        for (let j = i + 1; j < particlesMix.length; j++) {
          const a = particlesMix[i], b = particlesMix[j];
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

      impulseOcreMix.push(implOcre); if (impulseOcreMix.length > MIX_WINDOW) impulseOcreMix.shift();
      impulseBleuMix.push(implBleu); if (impulseBleuMix.length > MIX_WINDOW) impulseBleuMix.shift();
    }

    function pMixMeasured(arr) {
      if (!arr.length) return 0;
      const meanImpulse = arr.reduce((a, b) => a + b, 0) / arr.length;
      return DISPLAY_K * meanImpulse / (2 * MIX_H); // deux parois comptées (gauche + piston), comme pour la loi de Dalton
    }
    function pMixAttendue(n) { return DISPLAY_K * n * STATE.atelier0.mix.T / mixArea(); }

    function drawMix() {
      if (!mixCtx) return;
      const w = pistonXMix();
      mixCtx.clearRect(0, 0, CANVAS_W, MIX_H);
      mixCtx.fillStyle = '#1d1a14';
      mixCtx.fillRect(0, 0, CANVAS_W, MIX_H);
      mixCtx.strokeStyle = '#6b6354';
      mixCtx.lineWidth = 2;
      mixCtx.strokeRect(1, 1, w - 2, MIX_H - 2);
      particlesMix.forEach(p => {
        mixCtx.fillStyle = p.species === 'ocre' ? '#E8DCC0' : '#7FB3D5';
        mixCtx.beginPath();
        mixCtx.arc(p.x, p.y, R, 0, Math.PI * 2);
        mixCtx.fill();
      });
    }

    function updateMixReadouts() {
      const mixInput = STATE.atelier0.mix;
      const el = (id) => mount.querySelector(id);
      const nTotal = mixInput.nOcre + mixInput.nBleu;
      const xOcre = mixInput.nOcre / nTotal, xBleu = mixInput.nBleu / nTotal;
      if (el('#mix-n-ocre-val')) el('#mix-n-ocre-val').textContent = mixInput.nOcre;
      if (el('#mix-n-bleu-val')) el('#mix-n-bleu-val').textContent = mixInput.nBleu;
      if (el('#mix-x-ocre')) el('#mix-x-ocre').textContent = xOcre.toFixed(2);
      if (el('#mix-x-bleu')) el('#mix-x-bleu').textContent = xBleu.toFixed(2);
      if (el('#mix-x-ocre-bis')) el('#mix-x-ocre-bis').textContent = xOcre.toFixed(2);

      // Les pressions ne sont recalculées et réaffichées qu'une fois toutes
      // les MIX_DISPLAY_EVERY images (la moyenne glissante, elle, continue
      // d'être mise à jour à chaque image dans stepMix) : avec une fenêtre
      // de 10 s, l'écart d'une image à l'autre est de toute façon
      // négligeable, mais rafraîchir le texte moins souvent évite tout
      // tremblement visuel du nombre affiché.
      frameCountMix++;
      if (frameCountMix % MIX_DISPLAY_EVERY === 0) {
        const pOcre = pMixMeasured(impulseOcreMix), pBleu = pMixMeasured(impulseBleuMix);
        mixDisplayCache = {
          pOcre, pBleu, pTotal: pOcre + pBleu,
          verif: (pOcre + pBleu) > 1e-6 ? pOcre / (pOcre + pBleu) : null
        };
      }
      if (el('#mix-p-ocre')) el('#mix-p-ocre').textContent = mixDisplayCache.pOcre.toFixed(2);
      if (el('#mix-p-bleu')) el('#mix-p-bleu').textContent = mixDisplayCache.pBleu.toFixed(2);
      if (el('#mix-p-total')) el('#mix-p-total').textContent = mixDisplayCache.pTotal.toFixed(2);
      if (el('#mix-verif')) el('#mix-verif').textContent = mixDisplayCache.verif === null ? '—' : mixDisplayCache.verif.toFixed(2);
    }

    // ---- Gaz microscopique (qualitatif, fusionné depuis l'ancien atelier 5) ----
    function defaultMicInput() {
      return { agitation: 1.5, volume: 1.0, lj: false, predictions: { agitation: null, volume: null } };
    }
    let particlesMic = [];
    let impulseBufferMic = [];
    let micCanvas, micCanvasCtx, micHistCanvas, micHistCanvasCtx;

    function boxWidthMic() { return CANVAS_W * (0.35 + 0.65 * STATE.atelier0.micro.volume); }

    function initParticlesMic() {
      const micInput = STATE.atelier0.micro;
      particlesMic = [];
      const w = boxWidthMic();
      for (let i = 0; i < N; i++) {
        const speed = micInput.agitation * (0.5 + Math.random());
        const angle = Math.random() * Math.PI * 2;
        particlesMic.push({
          x: R + Math.random() * (w - 2 * R),
          y: R + Math.random() * (CANVAS_H - 2 * R),
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed
        });
      }
    }

    function rescaleSpeedsMic(factor) {
      particlesMic.forEach(p => { p.vx *= factor; p.vy *= factor; });
    }

    function stepMic() {
      const micInput = STATE.atelier0.micro;
      const w = boxWidthMic();
      let frameImpulse = 0;
      let potentielPaires = 0;

      // Interaction attractive simplifiée (Lennard-Jones, partie attractive
      // seulement — la répulsion à courte distance est assurée par la
      // collision élastique dure).
      if (micInput.lj) {
        const cutoff = 26;
        for (let i = 0; i < particlesMic.length; i++) {
          for (let j = i + 1; j < particlesMic.length; j++) {
            const a = particlesMic[i], b = particlesMic[j];
            const dx = b.x - a.x, dy = b.y - a.y;
            const d2 = dx * dx + dy * dy;
            if (d2 < cutoff * cutoff && d2 > (2 * R) * (2 * R)) {
              const d = Math.sqrt(d2);
              const force = 0.0025; // intensité arbitraire, qualitative
              const ax = (dx / d) * force, ay = (dy / d) * force;
              a.vx += ax; a.vy += ay; b.vx -= ax; b.vy -= ay;
              potentielPaires++;
            }
          }
        }
      }

      particlesMic.forEach(p => {
        p.x += p.vx; p.y += p.vy;
        if (p.x < R) { p.x = R; p.vx = -p.vx; frameImpulse += Math.abs(p.vx); }
        else if (p.x > w - R) { p.x = w - R; p.vx = -p.vx; frameImpulse += Math.abs(p.vx); }
        if (p.y < R) { p.y = R; p.vy = -p.vy; frameImpulse += Math.abs(p.vy); }
        else if (p.y > CANVAS_H - R) { p.y = CANVAS_H - R; p.vy = -p.vy; frameImpulse += Math.abs(p.vy); }
      });

      for (let i = 0; i < particlesMic.length; i++) {
        for (let j = i + 1; j < particlesMic.length; j++) {
          const a = particlesMic[i], b = particlesMic[j];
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

      impulseBufferMic.push(frameImpulse);
      if (impulseBufferMic.length > MIC_WINDOW_FRAMES) impulseBufferMic.shift();

      return { potentielPaires };
    }

    function perimeterMic() { return 2 * (boxWidthMic() + CANVAS_H); }

    function pressionMesureeMic() {
      const sum = impulseBufferMic.reduce((a, b) => a + b, 0);
      return sum / (impulseBufferMic.length * perimeterMic() / 1000 || 1);
    }

    function pressionAttendueRelativeMic() {
      // P ∝ T/V : agitation sert de proxy à T, boxWidthMic (à hauteur fixe) sert de proxy à V
      return STATE.atelier0.micro.agitation / (boxWidthMic() / CANVAS_W);
    }

    function drawFrameMic() {
      if (!micCanvasCtx) return;
      micCanvasCtx.clearRect(0, 0, CANVAS_W, CANVAS_H);
      micCanvasCtx.fillStyle = '#1d1a14';
      micCanvasCtx.fillRect(0, 0, CANVAS_W, CANVAS_H);
      const w = boxWidthMic();
      micCanvasCtx.strokeStyle = '#C89B3C';
      micCanvasCtx.lineWidth = 2;
      micCanvasCtx.strokeRect(1, 1, w - 2, CANVAS_H - 2);
      micCanvasCtx.fillStyle = '#E8DCC0';
      particlesMic.forEach(p => {
        micCanvasCtx.beginPath();
        micCanvasCtx.arc(p.x, p.y, R, 0, Math.PI * 2);
        micCanvasCtx.fill();
      });
    }

    function drawHistogramMic() {
      if (!micHistCanvasCtx) return;
      const speeds = window.SpeedHistogram.speedsOf(particlesMic);
      const { mean, std } = window.SpeedHistogram.draw(micHistCanvasCtx, speeds, { w: HIST_W, h: HIST_H, bins: HIST_BINS, vMax: MIC_HIST_VMAX });
      const txt = mount.querySelector('#mic-hist-stats');
      if (txt) txt.innerHTML = `<span style="color:#A6512B;font-weight:600;">⟨v⟩ = ${mean.toFixed(2)}</span> · écart-type σ = ${std.toFixed(2)} (unités arbitraires ; bande claire = [⟨v⟩−σ, ⟨v⟩+σ])`;
    }

    function updateJaugesMic(diag) {
      const micInput = STATE.atelier0.micro;
      const pm = pressionMesureeMic();
      const pa = pressionAttendueRelativeMic();
      const maxJauge = Math.max(pm, pa, 1) * 1.15;
      const elPm = mount.querySelector('#mic-jauge-pm');
      const elPa = mount.querySelector('#mic-jauge-pa');
      if (elPm) elPm.style.width = Math.min(100, pm / maxJauge * 100) + '%';
      if (elPa) elPa.style.width = Math.min(100, pa / maxJauge * 100) + '%';
      const txtPm = mount.querySelector('#mic-txt-pm');
      if (txtPm) txtPm.textContent = pm.toFixed(2);
      const elEp = mount.querySelector('#mic-jauge-ep');
      if (elEp && micInput.lj) elEp.style.width = Math.min(100, diag.potentielPaires / 3) + '%';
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
      const micDiag = stepMic();
      drawFrameMic();
      drawHistogramMic();
      updateJaugesMic(micDiag);
      stepMix();
      drawMix();
      updateMixReadouts();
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
          <p class="m-meta" id="dalton-wait-note"></p>
          <div class="etat-grid" style="margin-top:10px;">
            <div class="etat-card"><div class="e-label">P (ocre) avant</div><div class="e-value" id="dalton-pa-avant">—</div></div>
            <div class="etat-card"><div class="e-label">P (ocre) après</div><div class="e-value" id="dalton-pa-maintenant">—</div></div>
            <div class="etat-card"><div class="e-label">P (bleu) avant</div><div class="e-value" id="dalton-pb-avant">—</div></div>
            <div class="etat-card"><div class="e-label">P (bleu) après</div><div class="e-value" id="dalton-pb-maintenant">—</div></div>
          </div>
          <div class="gp-combined">P totale : avant (= pression commune de chaque compartiment isolé) = <span id="dalton-ptot-avant">—</span> · après mélange (= P(ocre) + P(bleu)) = <span id="dalton-ptot-maintenant">—</span></div>
          <p class="m-meta">Chaque pression partielle est divisée par deux (le volume accessible à chaque gaz double), mais leur somme — la pression totale — ne change pas : c'est la loi de Dalton, $P_{totale} = P_{ocre} + P_{bleu}$. Les valeurs « avant » et « après » sont des moyennes figées, pas des mesures qui fluctuent en continu.</p>
        </div>

        <div class="predict-box">
          <h4>Après le mélange — réfléchis</h4>
          <p style="font-size:13.5px;margin:0 0 4px;"><b>Si tu laissais la simulation tourner indéfiniment, par le seul jeu des collisions élastiques (sans intervention extérieure), un retour à l'état initial — tout l'ocre à gauche, tout le bleu à droite — serait…</b></p>
          <div class="predict-row" data-key="irreversibilite">
            <button data-val="impossible">Impossible</button>
            <button data-val="possible">Possible</button>
            <button data-val="improbable">Très peu probable</button>
          </div>
        </div>

        <div class="card">
          <h3>Un mélange ne se « démélange » pas tout seul</h3>
          <p>Les lois du choc élastique sont parfaitement réversibles : rien, en mécanique, n'interdit qu'une suite de collisions ramène exactement chaque disque ocre à gauche et chaque disque bleu à droite — ce n'est donc pas <i>impossible</i>, au sens strict. Mais avec ${DALTON_N * 2} particules, le nombre de configurations « mélangées » est si vertigineusement plus grand que le nombre de configurations « séparées » que l'attendre reviendrait à attendre un temps bien plus long que l'âge de l'Univers. En pratique, un mélange ne se « démélange » jamais spontanément : c'est un premier aperçu de ce qui deviendra, plus tard dans tes études, le second principe de la thermodynamique et la notion d'irréversibilité.</p>
        </div>

        <div class="card">
          <h3>Régler un mélange de deux gaz</h3>
          <p>Ici, les deux gaz sont mélangés en permanence dans une même enceinte (pas de cloison). Règle leur nombre de particules, le volume et la température : la simulation affiche en direct la fraction molaire et la pression partielle de chacun, ainsi que la pression totale.</p>
        </div>

        <div class="predict-box">
          <h4>Avant de manipuler — prédis</h4>
          <p style="font-size:13.5px;margin:0 0 4px;"><b>Si tu augmentes le nombre de particules ocre (V, T et le nombre de particules bleu restant fixés), la pression partielle du bleu $P_{bleu}$ va…</b></p>
          <div class="predict-row" data-key="mixNOcre">
            <button data-val="augmenter">Augmenter</button>
            <button data-val="diminuer">Diminuer</button>
            <button data-val="stable">Rester stable</button>
          </div>
        </div>

        <div class="card">
          <h3>Commandes</h3>
          <div class="ctrl-row">
            <label>T (température, u.a.) : <span class="ctrl-value" id="mix-val-T">${STATE.atelier0.mix.T.toFixed(1)}</span></label>
            <input type="range" id="mix-T" min="0.3" max="3.0" step="0.1" value="${STATE.atelier0.mix.T}">
          </div>
          <div class="ctrl-row">
            <label>Volume (paroi mobile) : <span class="ctrl-value" id="mix-val-volume">${(STATE.atelier0.mix.volume * 100).toFixed(0)} %</span></label>
            <input type="range" id="mix-volume" min="0.2" max="1.0" step="0.02" value="${STATE.atelier0.mix.volume}">
          </div>
          <div class="ctrl-row">
            <label>Nombre de particules ocre, $n_{ocre}$ : <span class="ctrl-value" id="mix-val-n-ocre">${STATE.atelier0.mix.nOcre}</span></label>
            <input type="range" id="mix-n-ocre" min="10" max="100" step="5" value="${STATE.atelier0.mix.nOcre}">
          </div>
          <div class="ctrl-row">
            <label>Nombre de particules bleu, $n_{bleu}$ : <span class="ctrl-value" id="mix-val-n-bleu">${STATE.atelier0.mix.nBleu}</span></label>
            <input type="range" id="mix-n-bleu" min="10" max="100" step="5" value="${STATE.atelier0.mix.nBleu}">
          </div>
        </div>

        <div class="gaz-canvas-row">
          <div class="gaz-canvas-wrap"><canvas id="mix-canvas" width="${CANVAS_W}" height="${MIX_H}"></canvas></div>
        </div>

        <div class="card">
          <h3>Mesures</h3>
          <div class="etat-grid">
            <div class="etat-card"><div class="e-label">$n_{ocre}$</div><div class="e-value" id="mix-n-ocre-val">—</div></div>
            <div class="etat-card"><div class="e-label">$n_{bleu}$</div><div class="e-value" id="mix-n-bleu-val">—</div></div>
            <div class="etat-card"><div class="e-label">$x_{ocre}$</div><div class="e-value" id="mix-x-ocre">—</div></div>
            <div class="etat-card"><div class="e-label">$x_{bleu}$</div><div class="e-value" id="mix-x-bleu">—</div></div>
          </div>
          <div class="etat-grid" style="margin-top:10px;">
            <div class="etat-card"><div class="e-label">$P_{ocre}$</div><div class="e-value" id="mix-p-ocre">—</div></div>
            <div class="etat-card"><div class="e-label">$P_{bleu}$</div><div class="e-value" id="mix-p-bleu">—</div></div>
            <div class="etat-card"><div class="e-label">$P_{totale}$</div><div class="e-value" id="mix-p-total">—</div></div>
          </div>
          <div class="gp-combined">$P_{ocre}/P_{totale}$ = <span id="mix-verif">—</span> — à comparer à $x_{ocre}$ = <span id="mix-x-ocre-bis">—</span> (ci-dessus) : la loi de Dalton prévoit qu'ils sont égaux.</div>
          <p class="m-meta">T et le volume sont des réglages (comme dans la première simulation de cet atelier) ; $x_{ocre}$, $x_{bleu}$, $P_{ocre}$, $P_{bleu}$ et $P_{totale}$ sont mesurés.</p>
        </div>

        <div class="card">
          <h3>Gaz microscopique : une tendance qualitative</h3>
          <p>Cette troisième simulation complète les deux précédentes avec une interaction optionnelle entre particules (attraction de type Lennard-Jones), au prix d'une comparaison seulement qualitative à la loi des gaz parfaits (une tendance, pas une égalité exacte).</p>
        </div>

        <div class="pont">
          <span class="pont-tag">Déjà vu au lycée</span>
          <span class="pont-lycee">La pression d'un gaz a été présentée comme une grandeur macroscopique, sans lien explicite avec le mouvement des entités microscopiques.</span>
          <b>Ici</b>, la pression apparaît comme la conséquence directe des chocs répétés des particules sur les parois : plus elles vont vite ou plus elles sont confinées, plus les chocs sont fréquents et violents.
        </div>

        <div class="reco"><b>Simulation qualitative</b><br>Ce modèle 2D à ~150 disques ne donne pas une vraie pression en pascals : seule la <b>tendance</b> (la direction dans laquelle la pression varie) est comparable à la relation $P \\propto T/V$ d'un gaz parfait — déjà vérifiée exactement par la première simulation de cet atelier.</div>

        <div class="predict-box">
          <h4>Avant de manipuler — prédis</h4>
          <p style="font-size:13.5px;margin:0 0 4px;"><b>Si on augmente l'agitation (la température) à volume constant, la pression mesurée va…</b></p>
          <div class="predict-row" data-key="mic-agitation">
            <button data-val="augmenter">Augmenter</button>
            <button data-val="diminuer">Diminuer</button>
            <button data-val="stable">Rester stable</button>
          </div>
          <p style="font-size:13.5px;margin:8px 0 4px;"><b>Si on diminue le volume à agitation constante, la pression mesurée va…</b></p>
          <div class="predict-row" data-key="mic-volume">
            <button data-val="augmenter">Augmenter</button>
            <button data-val="diminuer">Diminuer</button>
            <button data-val="stable">Rester stable</button>
          </div>
        </div>

        <div class="card">
          <h3>Gaz microscopique : commandes</h3>
          <div class="ctrl-row">
            <label>Agitation (∝ température) : <span class="ctrl-value" id="mic-val-agitation">${STATE.atelier0.micro.agitation.toFixed(1)}</span></label>
            <input type="range" id="mic-agitation" min="0.3" max="3.0" step="0.1" value="${STATE.atelier0.micro.agitation}">
          </div>
          <div class="ctrl-row">
            <label>Volume (paroi mobile) : <span class="ctrl-value" id="mic-val-volume">${(STATE.atelier0.micro.volume * 100).toFixed(0)} %</span></label>
            <input type="range" id="mic-volume" min="0.3" max="1.0" step="0.02" value="${STATE.atelier0.micro.volume}">
          </div>
          <div class="mode-toggle">
            <button id="mic-toggle-lj" class="${STATE.atelier0.micro.lj ? 'active' : ''}">Interaction attractive (Lennard-Jones) : ${STATE.atelier0.micro.lj ? 'activée' : 'désactivée'}</button>
          </div>
        </div>

        <div class="gaz-canvas-row">
          <div class="gaz-canvas-wrap"><canvas id="mic-canvas" width="${CANVAS_W}" height="${CANVAS_H}"></canvas></div>
          <div class="gaz-canvas-wrap gaz-hist-wrap"><canvas id="mic-hist-canvas" width="${HIST_W}" height="${HIST_H}"></canvas></div>
        </div>
        <p class="m-meta" id="mic-hist-stats" style="margin-top:-4px;">⟨v⟩ = — · écart-type σ = —</p>

        <div class="card">
          <h3>Pression mesurée par les chocs</h3>
          <div class="gaz-mesure" style="flex-direction:column;">
            <div style="width:100%;">
              <p class="m-meta">Pression mesurée (unités arbitraires) : <span id="mic-txt-pm">—</span></p>
              <div class="comp-bar-bg" style="height:14px;border-radius:7px;background:var(--parchment-deep);"><div id="mic-jauge-pm" style="height:100%;border-radius:7px;background:var(--rust);width:0%;"></div></div>
            </div>
            <div style="width:100%;margin-top:8px;">
              <p class="m-meta">Tendance attendue, $P\\propto T/V$ (mêmes réglages)</p>
              <div class="comp-bar-bg" style="height:14px;border-radius:7px;background:var(--parchment-deep);"><div id="mic-jauge-pa" style="height:100%;border-radius:7px;background:var(--moss);width:0%;"></div></div>
            </div>
            ${STATE.atelier0.micro.lj ? `<div style="width:100%;margin-top:8px;">
              <p class="m-meta">Interaction attractive active : nombre de paires proches (indicateur qualitatif que l'énergie interne dépend aussi de V/N)</p>
              <div class="comp-bar-bg" style="height:14px;border-radius:7px;background:var(--parchment-deep);"><div id="mic-jauge-ep" style="height:100%;border-radius:7px;background:var(--slate);width:0%;"></div></div>
            </div>` : ''}
          </div>
          <p class="m-meta">Si les deux premières barres montent et descendent ensemble quand tu bouges les curseurs, c'est cohérent avec $P\\propto T/V$.</p>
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
      micCanvas = mount.querySelector('#mic-canvas');
      micCanvasCtx = micCanvas.getContext('2d');
      micHistCanvas = mount.querySelector('#mic-hist-canvas');
      micHistCanvasCtx = micHistCanvas.getContext('2d');
      mixCanvas = mount.querySelector('#mix-canvas');
      mixCtx = mixCanvas.getContext('2d');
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
          afterDalton = null;
          framesSinceOpen = 0;
        } else {
          initDalton();
        }
      });

      mount.querySelector('#mic-agitation').addEventListener('input', (ev) => {
        const micInput = STATE.atelier0.micro;
        const nv = parseFloat(ev.target.value);
        const factor = nv / micInput.agitation;
        micInput.agitation = nv;
        mount.querySelector('#mic-val-agitation').textContent = nv.toFixed(1);
        rescaleSpeedsMic(factor);
        persist();
      });
      mount.querySelector('#mic-volume').addEventListener('input', (ev) => {
        const micInput = STATE.atelier0.micro;
        micInput.volume = parseFloat(ev.target.value);
        mount.querySelector('#mic-val-volume').textContent = (micInput.volume * 100).toFixed(0) + ' %';
        const w = boxWidthMic();
        particlesMic.forEach(p => { if (p.x > w - R) p.x = w - R; });
        persist();
      });
      mount.querySelector('#mic-toggle-lj').addEventListener('click', () => {
        STATE.atelier0.micro.lj = !STATE.atelier0.micro.lj;
        persist();
        draw();
        initParticlesMic();
      });

      mount.querySelector('#mix-T').addEventListener('input', (ev) => {
        STATE.atelier0.mix.T = parseFloat(ev.target.value);
        mount.querySelector('#mix-val-T').textContent = STATE.atelier0.mix.T.toFixed(1);
        // On repart d'une moyenne vide : sinon la fenêtre de 10 s mélangerait
        // encore longtemps l'ancien et le nouveau réglage, et l'affichage
        // (déjà peu rafraîchi) donnerait une impression de valeur figée au
        // mauvais réglage pendant plusieurs secondes.
        impulseOcreMix = []; impulseBleuMix = [];
        persist();
      });
      mount.querySelector('#mix-volume').addEventListener('input', (ev) => {
        const mixInput = STATE.atelier0.mix;
        mixInput.volume = parseFloat(ev.target.value);
        mount.querySelector('#mix-val-volume').textContent = (mixInput.volume * 100).toFixed(0) + ' %';
        const w = pistonXMix();
        particlesMix.forEach(p => { if (p.x > w - R) p.x = w - R; });
        impulseOcreMix = []; impulseBleuMix = [];
        persist();
      });
      mount.querySelector('#mix-n-ocre').addEventListener('input', (ev) => {
        STATE.atelier0.mix.nOcre = parseInt(ev.target.value, 10);
        mount.querySelector('#mix-val-n-ocre').textContent = STATE.atelier0.mix.nOcre;
        persist();
        initMix();
      });
      mount.querySelector('#mix-n-bleu').addEventListener('input', (ev) => {
        STATE.atelier0.mix.nBleu = parseInt(ev.target.value, 10);
        mount.querySelector('#mix-val-n-bleu').textContent = STATE.atelier0.mix.nBleu;
        persist();
        initMix();
      });
    }

    function startLoopIfNeeded() {
      if (rafId === null) loop();
    }

    draw();
    initParticles();
    initDalton();
    initMix();
    initParticlesMic();
    startLoopIfNeeded();

    return function destroy() {
      destroyed = true;
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }

  window.ThermoAteliers = window.ThermoAteliers || {};
  window.ThermoAteliers['atelier-0'] = { id: 'atelier-0', titre: 'Découvrir la loi des gaz parfaits', render };
})();

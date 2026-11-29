# Thermodynamique : travail, transfert thermique et bilans — BCPST1

Application web interactive, nouvelle page du site [Strates](../../index.html),
pour une étudiante de BCPST1 préparant le thème E du programme officiel
(système thermodynamique, gaz parfait, premier principe, enthalpie — codes
**E.1, E.2**). Elle accompagne une série de vidéos de cours enregistrées par
l'enseignant : elle sert à **manipuler, prédire et comparer**, pas à
remplacer le cours.

Elle **prolonge** le module de révision de Terminale
[`physique-chimie/premier-principe.html`](../premier-principe.html) (gabarit
Cours/QCM/Applications/Carte mentale) sans le dupliquer : ce dernier pointe
vers ce module en fin de page, pour qui veut aller au niveau BCPST1.

## Vocabulaire

Le mot « chaleur » n'est jamais utilisé : conformément au vocabulaire du
programme, on écrit systématiquement « transfert thermique » (le symbole `Q`
reste `Q`).

## Hypothèses physiques (valables dans tout le module)

- Système fermé {gaz + piston}, cylindre horizontal, frottements négligés,
  ΔU du piston négligée, ΔE_c = 0 entre deux états de repos.
- Convention de signe : W et Q comptés positivement quand le système les
  reçoit. Premier principe : ΔU = W + Q.
- Gaz parfait, monoatomique par défaut (C_v = 3nR/2), diatomique en option
  (C_v = 5nR/2). Relation de Mayer : C_p − C_v = nR.
- Pas d'entropie, pas de diagramme (T, s). La loi de Laplace (P·V^γ =
  constante) n'est **jamais démontrée** : elle apparaît uniquement dans un
  encadré « formule fournie ».
- Évolution **brutale** (monobare) : la pression du gaz n'est pas définie
  pendant le mouvement du piston. Le diagramme de Clapeyron n'affiche alors
  jamais de chemin, seulement l'état initial, l'état final, la droite
  P = P_a et l'aire du rectangle −P_a·ΔV.
- Évolution **quasi-statique** : P est définie à chaque instant,
  W = −∫P dV est l'aire sous la courbe.
- ΔH = Q seulement si P_i = P_f = P_a ; affiché uniquement dans ce cas, avec
  la condition rappelée.
- Valeurs par défaut : P₀ = 1,00·10⁵ Pa, V₀ = 1,00 L, T₀ = 300 K, d'où
  nR = P₀V₀/T₀ = 1/3 J/K et nRT₀ = 100 J.

## Organisation du code

```
physique-chimie/thermo/
  index.html              Page unique (SPA), routeur à hash, lien « ← Retour à Strates »
  css/thermo.css          Styles propres, réutilisent assets/css/strates.css (accent ocre, PC)
  js/
    physics.js              Fonctions pures de thermodynamique, sans DOM (toute la physique)
    storage.js               Persistance locale, clé thermo:state:v1 (distincte des autres modules)
    clapeyron.js               Diagramme de Clapeyron en SVG responsive (viewBox), générique
    speed-histogram.js          Histogramme des vitesses (canvas), partagé par les ateliers 0 et 4
    videos.js                     Composant « Vidéo associée » et page « Vidéos »
    grading-engine.js               Moteur de correction QCM/numérique (copié depuis ir/, cf. atelier 0)
    ui-components.js                 Composants de question/exercice d'entraînement (copié depuis ir/)
    app.js                             Routeur (hash) et orchestration
    atelier-0.js, atelier-1.js, …         Un fichier par atelier, enregistré dans window.ThermoAteliers
                                            (pas de atelier-4.js : fusionné dans atelier-0.js, cf. plus bas)
  data/videos.js           Catalogue des vidéos pédagogiques (seul fichier à modifier pour un lien)
  data/quiz-gaz-parfait.js Questions du quizz de l'atelier 0
  data/quiz-energie-interne.js Questions du quizz de l'atelier 5
  tests/index.html          Suite de tests exécutée dans le navigateur, comme ir/tests/
```

Scripts classiques (pas de module ES, pas de framework, pas de bundler),
avec `?v=1` en paramètre de cache. Formules en KaTeX via CDN (`$...$` et
`$$...$$`), rendu via `window.MathRender.render(container)` après chaque
injection de HTML. Aucun appel réseau autre que polices et KaTeX ; aucune
API, aucune donnée personnelle, aucune statistique. Pas de PWA.

### `js/physics.js` — le moteur physique

Fonctions pures (aucun accès au DOM), toutes testées numériquement dans
`tests/index.html` : loi des gaz parfaits, détente isotherme quasi-statique,
évolutions brutales monobares (Q imposé ou thermostat), segments
quasi-statiques (isobare, isochore, adiabatique réversible avec loi de
Laplace fournie), détente de Joule–Gay-Lussac, chemin libre par sommation de
travaux élémentaires (méthode des trapèzes). C'est le seul fichier qui
« sait » faire de la thermodynamique — tous les ateliers l'appellent, aucun
ne recalcule une formule par lui-même.

### `js/clapeyron.js` — le diagramme

Composant de dessin pur : il place des éléments déclaratifs (`point`,
`segment`, `curve`, `hline`, `rect`) dans un repère (V, P) à origine P = 0,
sans connaître la physique sous-jacente. Réutilisé à l'identique par les
ateliers 0, 1 et 2.

### Atelier 0 — Découvrir la loi des gaz parfaits

Précède les ateliers 1 à 5 (qui utilisent déjà PV = nRT sans l'avoir
introduite) : équation d'état, et les trois lois particulières
(Boyle-Mariotte, Gay-Lussac, Charles) obtenues en bloquant tour à tour une
des trois grandeurs. Simulation de disques durs en collision élastique les
uns avec les autres (même modèle que l'atelier 5) et avec les parois, dont
un piston positionné directement par un curseur Volume/N — pas de mode
« piston libre ». Ce sont les collisions particule-particule qui
thermalisent réellement l'ensemble (la distribution des vitesses se reforme
vers une vraie maxwellienne, quelle que soit la condition initiale) ; un
thermostat rééchelonne en plus ⟨v²⟩ vers 2T à chaque image (équipartition
2D, k_B = 1) pour corriger toute dérive numérique et garder T fiable comme
paramètre d'entrée, jamais comme une mesure bruitée. Avec m = 1 et k_B = 1
(unités choisies pour que R = 1 aussi), la théorie cinétique donne
exactement P·A = N·T — un résultat qui ne dépend pas des collisions entre
particules (seul le flux aux parois compte). Affichages : histogramme des vitesses (composant
partagé avec l'atelier 5), jauge verticale de la force sur le piston
(fluctue choc par choc autour d'un repère fixe : la force attendue par la
loi des gaz parfaits, pas une moyenne glissante des chocs mesurés),
diagramme de Clapeyron avec
plusieurs isothermes et un point d'état fixe (pression attendue par la loi
des gaz parfaits, pas la mesure bruitée par les chocs), et la vérification
$P\cdot(V/N)/(RT)$ ≈ 1 aux
fluctuations statistiques près (~1/√150). Un quizz de 6 questions clôt
l'atelier, avec la même mécanique socratique (indices progressifs puis
explication) que les modules IR et RMN : `js/grading-engine.js` et
`js/ui-components.js` y sont copiés tels quels depuis `ir/js/` (même
convention de duplication que le reste du site : chaque module reste
autonome), questions dans `data/quiz-gaz-parfait.js`.

**Deuxième simulation : loi de Dalton, pressions partielles.** Deux gaz
différents (disques ocre et bleus, 80 particules chacun, mêmes collisions
élastiques), d'abord séparés par une cloison fixe (chaque compartiment a le
même volume et la même pression initiale). Un bouton « Retirer la cloison »
déclenche le mélange (modèle identique à la détente de Joule–Gay-Lussac :
aucun travail, aucun transfert thermique, ΔU = 0) ; chaque pression
partielle, mesurée indépendamment par les chocs des disques de sa propre
couleur, est alors divisée par deux (le volume accessible double), mais leur
somme — la pression totale — reste inchangée, ce qui illustre la loi de
Dalton $P_{totale} = \sum_i P_i$. Un encadré « prédis » précède le retrait
de la cloison. Mesure des pressions partielles sur **les deux parois** qui
confinent chaque gaz (pas une seule, contrairement à la pression principale
de l'atelier) : avec seulement 80 particules par gaz, se limiter à une
paroi rendait la mesure bien trop bruitée pour que la division par deux
soit lisible. Les valeurs « avant » et « après » affichées sont des
**moyennes figées**, pas des mesures qui fluctuent en continu : « avant »
se fige au clic sur « Retirer la cloison », et « après » ne s'affiche
(remplaçant un compte à rebours, « Mélange en cours : mesure dans Xs ») que
15 secondes plus tard, le temps que la diffusion homogénéise réellement le
mélange — un nombre affiché trop tôt sous-estimerait la pression (la
densité n'est pas encore uniforme près des parois mesurées). Une question
de réflexion suit le mélange : un retour spontané à l'état séparé, par le
seul jeu des collisions élastiques (réversibles en mécanique), n'est pas
impossible mais statistiquement vertigineusement improbable — un premier
aperçu qualitatif de l'irréversibilité, avant le second principe.

**Troisième simulation : mélange réglable de deux gaz.** Les deux gaz
restent mélangés en permanence dans la même enceinte (pas de cloison), avec
un thermostat qui impose T comme dans la première simulation. Quatre
réglages indépendants — T, le volume, et les nombres de particules
$n_{ocre}$ et $n_{bleu}$ — pilotent une mesure en direct : fractions
molaires $x_{ocre}$, $x_{bleu}$ (calcul direct) et pressions partielles
$P_{ocre}$, $P_{bleu}$ (mesurées indépendamment par les chocs de chaque
couleur sur les parois gauche et mobile), plus leur somme $P_{totale}$ et
la vérification $P_{ocre}/P_{totale} = x_{ocre}$. Un encadré « prédis »
illustre l'indépendance des pressions partielles : augmenter $n_{ocre}$ à
$V$, $T$ et $n_{bleu}$ fixés ne change pas $P_{bleu}$ (vérifié en session :
$P_{bleu}$ reste à 0,06 u.a. quand $n_{ocre}$ passe de 60 à 100). Les
pressions affichées sont des **moyennes stables**, pas des mesures qui
tremblent à l'image près : fenêtre glissante de 10 s (bien plus longue que
dans les deux premières simulations, qui ont chacune un repère fixe —
« attendue » ou un retrait de cloison — pour donner du sens à une mesure
bruitée ; ici la simulation tourne en continu, sans un tel repère) et
texte réaffiché seulement deux fois par seconde. Un changement de curseur
T ou Volume vide d'abord cette fenêtre, pour ne pas mélanger un moment
l'ancien et le nouveau réglage dans la même moyenne.

**Quatrième simulation : gaz microscopique, fusionnée depuis l'ancien
atelier « Gaz microscopique » (fichier `js/atelier-4.js`, supprimé).**
Explicitement qualitative (curseurs agitation/volume plutôt que T et
Volume/N, ~150 disques durs) : option d'interaction attractive simplifiée
(Lennard-Jones), pression mesurée par les chocs comparée à la seule
**tendance** P ∝ T/V (pas à l'égalité exacte, déjà vérifiée par la première
simulation de cet atelier), histogramme des vitesses à échelle fixe. Un
atelier séparé n'avait plus de justification pédagogique propre une fois
l'atelier 0 doté de sa propre mesure quantitative de pression.

### Atelier 1 — D'où vient l'énergie interne ?

(Fichier `js/atelier-5.js`, enregistré sous l'id interne `atelier-5` — seul
son rang d'affichage a changé, pas son nom de fichier ni sa clé de
persistance `STATE.atelier5`.) Ouvre la boîte noire U des ateliers 2 à 5 : U
est une somme d'énergies cinétiques microscopiques, $U = \sum_i \frac12 m
v_i^2$ (disques durs, mêmes collisions élastiques que les ateliers 0 et 5).
Trois simulations indépendantes, chacune donnant un rôle différent à T :

1. **Compression à T fixée** — un thermostat impose ⟨v²⟩ = 2T à chaque image
   (T est un réglage, comme dans l'atelier 0) : un graphe à échelle fixe
   (ΔT en abscisse, ΔU en ordonnée, variations par rapport à l'état de
   départ de la simulation) affiche un point qui reste à l'origine tant
   qu'on ne bouge que Volume/N, et se déplace le long de la droite théorique
   ΔU = N·ΔT dès qu'on bouge T — U ne dépend que de T (première loi de
   Joule).
2. **Détente de Joule–Gay-Lussac** — aucun thermostat : T n'est plus un
   réglage mais une grandeur mesurée. Une cloison fixe (pas un piston : elle
   ne bouge pas) sépare initialement le gaz du vide ; en la retirant, aucun
   travail n'est fourni (W = 0) et l'enceinte reste isolée (Q = 0). U mesurée
   juste avant et après l'ouverture sont affichées côte à côte pour confirmer
   ΔU = 0.
3. **Chauffage isochore (calorimétrie)** — enceinte rigide sans piston
   (W = 0 quoi qu'il arrive). Une résistance, dessinée comme un simple
   rectangle au centre de l'enceinte (noir au repos, rouge pendant un
   chauffage, bleu pendant un refroidissement), délivre une puissance
   **constante** et connue ; c'est l'élève qui démarre et arrête le
   dispositif, donc qui fixe la durée du cycle, et donc Q = puissance ×
   durée réellement délivrée. Le graphe (ΔT, ΔU), partagé avec la
   simulation 1, affiche un point mesurant la dérive cumulée depuis l'état
   de départ de la simulation (sur tous les cycles de chauffage/
   refroidissement, pas seulement le dernier) : s'il reste sur la droite
   théorique ΔU = N·ΔT quels que soient les cycles, c'est $\Delta U =
   C_v\Delta T$ qui est vérifié (le volume étant fixé, ΔU = Q ; aucune
   mention de l'enthalpie dans cette simulation). La distinction avec une
   calorimétrie à l'air libre (pression fixée, où c'est ΔH = Q) reste
   abordée dans le quizz.

En 2D (2 degrés de liberté de translation), l'équipartition donne exactement
U = N·k_B·T (k_B = 1, m = 1) ; le texte fait le pont vers le résultat 3D du
programme (3 degrés de liberté, C_v = 3R/2 pour un monoatomique, déjà utilisé
dans les ateliers 2 à 4). Un quizz de 6 questions (`data/quiz-energie-interne.js`)
clôt l'atelier, même mécanique socratique que les autres quizz du module.
Cet atelier et l'atelier 5 (ci-dessous) sont les deux seuls à avoir une
boucle `requestAnimationFrame` : leur `render()` retourne une fonction
`destroy()` que `js/app.js` appelle avant de changer de page, pour éviter
toute double boucle.

### Les ateliers 2 à 4

2. **Piston, gaz et chemins** (fichier `js/atelier-1.js`) — état initial
   réglable, choix du gaz, évolution brutale (Q imposé ou thermostat) ou
   quasi-statique (isotherme/isobare/isochore/adiabatique réversible), bilan
   écrit en LaTeX.
3. **Tracer son chemin de A à B** (fichier `js/atelier-2.js`) — cinq chemins
   quasi-statiques prédéfinis (A = P₀,V₀,T₀ ; B = P₀/2,2V₀,T₀) + un chemin
   libre à main levée (pointer events sur le diagramme, calcul par
   trapèzes). Tableau comparatif cumulatif : W et Q dépendent du chemin, ΔU
   jamais.
4. **Frontières et bilan** (fichier `js/atelier-3.js`) — explorateur
   système/frontières (mobile ? diatherme ? perméable à la matière ?
   conducteur électrique pour un fil), classification isolé/fermé/ouvert,
   forme dynamique du premier principe, puis 3 exercices guidés corrigés.

L'ancien atelier « Gaz microscopique » (fichier `js/atelier-4.js`) a été
**fusionné dans l'atelier 0** (troisième simulation, voir plus haut) et le
fichier supprimé : son contenu qualitatif (curseurs agitation/volume,
interaction attractive Lennard-Jones, comparaison à la tendance P ∝ T/V)
complète naturellement la vérification exacte de PV = nRT faite par la
première simulation de cet atelier, sans justifier une page à part.

Les noms de fichiers restants (`atelier-0.js`, `atelier-1.js`, `atelier-2.js`,
`atelier-3.js`, `atelier-5.js` — plus de `atelier-4.js`), les clés internes
(`id: 'atelier-N'`) et les clés de persistance (`STATE.atelierN`) **ne
correspondent plus au numéro affiché** depuis que l'atelier énergie interne
(fichier `atelier-5.js`) a été déplacé en position 1 : seul le tableau
`ATELIERS` de `js/app.js` (champ `n`) détermine l'ordre et le numéro
affichés, par une simple réorganisation de ce tableau — aucun fichier n'a
été renommé.

Chaque atelier commence par un encadré « pont » (ce que l'étudiante a vu au
lycée → ce qu'elle retrouvera en BCPST1) et suit la pédagogie
prédire/observer/expliquer : avant de lancer une simulation, elle prédit
(signe de W, de Q…), puis compare au résultat calculé.

## Vidéos pédagogiques

`data/videos.js` définit la playlist et le catalogue. **C'est le seul
fichier à modifier pour renseigner un lien** :

```js
window.THERMO_VIDEOS = {
  playlistUrl: null,
  videos: [
    { id: 'v1', ordre: 1, titre: "...", resume: "...", duree: "...", url: null, ateliers: ['atelier-1'], chapitres: [] },
    // ...
  ]
};
```

### Ajouter un lien de vidéo

1. Ouvrir `data/videos.js`.
2. Remplacer le `url: null` de la vidéo concernée par son adresse, par
   exemple `url: "https://youtu.be/XXXXXXXXXXX"`.
3. Enregistrer et pousser sur GitHub : le site se met à jour sans autre
   modification.

Une adresse qui ne commence pas par `https://www.youtube.com/` ou
`https://youtu.be/` fait échouer `tests/index.html` (voir la section
« VIDÉOS » de la suite de tests). Si `url` vaut `null`, le composant affiche
un bouton visuellement inactif (« Vidéo bientôt disponible »,
`aria-disabled="true"`, non focalisable, aucun `href`) ; si `url` est
renseignée, un bouton « Regarder sur YouTube » (`target="_blank"`,
`rel="noopener noreferrer"`) apparaît. Aucune vidéo n'est jamais intégrée en
iframe. Le champ `chapitres` (vide pour l'instant) servira plus tard à des
repères horodatés (`{t:125, titre:"…"}`), ajoutant `?t=<secondes>` à
l'adresse de la vidéo.

## Tests

`tests/index.html` exécute, dans le navigateur, le code réel de l'application
(`js/physics.js` et le composant vidéos) : tous les cas numériques du cahier
des charges (détente isotherme, détentes/compressions brutales, chauffages
isochore/isobare, segments adiabatiques avec vérification numérique
−∫P dV ≈ C_v·ΔT, cohérence ΔU = W + Q, indépendance de ΔU au chemin dans
l'atelier 3) ainsi que l'intégrité du catalogue de vidéos et des questions des
quizz des ateliers 0 et 1 (via `GradingEngine`). **149/149 tests réussis** lors de
la dernière exécution.

## Instructions pour lancer localement l'application

Aucune étape de build n'est nécessaire. Depuis la racine du dépôt :

```bash
python3 -m http.server 8000
```

puis ouvrir `http://localhost:8000/physique-chimie/thermo/index.html`
(ou, depuis un téléphone sur le même réseau Wi-Fi,
`http://<IP-locale-de-l'ordinateur>:8000/physique-chimie/thermo/index.html`).
Lancer les tests : ouvrir `tests/index.html` de la même façon.

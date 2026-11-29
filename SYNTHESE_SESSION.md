# Synthèse de session — Strates (site de révisions BCPST1)

> **À lire en premier dans tout nouveau fil de discussion sur ce projet.**
> Ce fichier documente l'état réel du projet, les arbitrages pris en cours de route (au-delà du cahier des charges initial) et les consignes à respecter pour continuer sans rupture. Le cahier des charges complet et stable est dans [`CAHIER_DES_CHARGES.md`](CAHIER_DES_CHARGES.md) (copie verbatim du brief initial, ne pas le modifier). **Ce fichier-ci doit être mis à jour à la fin de chaque session de travail** (nouveaux modules construits, nouvelles décisions, nouveaux points en attente).

Dernière mise à jour : **2026-11-29** (mélange réglable : pressions stables au lieu de bruitées, cf. §16 ci-dessous ; question d'irréversibilité et simulation « mélange réglable », cf. §15 ; loi de Dalton : mesure « après » figée au lieu de continue, cf. §14 ; fusion de l'ancien atelier « Gaz microscopique » dans l'atelier 0, cf. §13 ; loi de Dalton ajoutée à l'atelier 0, cf. §12 ; réordonnancement des ateliers, cf. §11 ; ajout de l'atelier 5 le 2026-11-26, cf. §10 ; atelier 0 ajouté le même jour, cf. §9 ; le module lui-même a été ajouté le 2026-11-24, cf. §8 — ce fichier n'avait pas été mis à jour depuis la fin de la Phase 2 PC le 2026-08-22 avant cela, alors que `git log` montre que plusieurs modules ont été construits entre-temps sans mise à jour correspondante de ce fichier : RMN du proton, Spectroscopie infrarouge, 60 exercices de nomenclature, identification par prénom. **Se fier à `git log --oneline` et à `assets/js/modules-registry.js` pour l'état réel du dépôt, pas uniquement à ce fichier**, tant que ces modules n'auront pas été documentés ici rétroactivement.).

---

## 0. État actuel en un coup d'œil (résumé rapide pour reprendre vite)

- **Phase 1 SVT intégralement terminée : 13 modules construits, testés et en ligne** — tous les chapitres et bonus de la feuille de route §2/§4 sont faits : Ch.5, Ch.6, Ch.7, Ch.8, Ch.9, Ch.11, Ch.17, Ch.18, Ch.1, Ch.12, Ch.14 (chapitres du manuel) + p1 (Génétique de base) et p2 (Géologie interne), les deux modules "Première" sans manuel. Tous validés (rendu, QCM/score, flashcards, carte mentale, aucune erreur console, `localStorage` de test vidé, commit + push + déploiement GitHub Pages confirmé).
- **Ch.17 et Ch.18 complétés à la structure réelle du manuel (2026-08-04)** — cf. décision #15 (résolue) et décision #18 ci-dessous : Ch.17 est passé de 4 à **7 fiches** (p.424-436) et Ch.18 de 4 à **6 fiches** (p.452-462), avec flashcards et QCM proportionnellement étoffés. Plus aucun écart de structure connu entre les modules construits et le sommaire réel du manuel.
- **🎉 Phase 2 (Physique-Chimie) intégralement terminée : 9/9 modules construits, testés et en ligne** (2026-08-04 → 2026-08-22) : Boîte à outils, Analyse dimensionnelle (décisions #19/#20), Chimie (décision #21), Premier principe de la thermodynamique (décision #22), Charge et décharge d'un condensateur (décision #23, schémas redessinés en décision #24), **Mouvement dans un champ de force uniforme** (décision #26, ex-"Mouvement dans le champ de pesanteur", renommé), **Cinétique chimique** (décision #28, avec fiche d'analogie condensateur↔ordre 1), **Oxydants/réducteurs, demi-équations** (décision #29), **Acides et bases, Henderson-Hasselbalch** (décision #30). Plus aucun module PC en `status:'soon'`.
- **Point bloquant de la session précédente résolu (2026-08-14, décision #24)** : l'utilisateur a fourni un vrai fichier `RC.pdf` (schémas circuitikz) sur le disque — les 4 SVG du module Condensateur ont été redessinés à l'identique en en extrayant les tracés vectoriels exacts via `pdftocairo` (poppler installé via brew). Puis (décision #25) deux nouveaux schémas de circuit (`schema1.svg`/`schema2.svg`, à partir d'un fichier `.tex`+`.pdf` fourni) ont servi de support à 5 nouvelles questions de raisonnement QCM sur la loi des nœuds, ajoutées à `condensateur.html`.
- **Prochaine action à définir avec l'utilisateur : aucune tâche PC en attente.** Les pistes possibles, aucune engagée : attaquer la **Phase 3 (Mathématiques)**, jamais démarrée (cf. `CAHIER_DES_CHARGES.md` §4, gabarit Maths — "Entraînement calculatoire"/"Cartes-méthode" — pas encore implémenté, cf. §3 ci-dessous) ; ou construire des modules PC/SVT hors feuille de route officielle (ex. Ch.4 SVT, jamais fait, cf. §5) ; ou approfondir un module PC existant vers le niveau BCPST1 complet (plusieurs modules ont volontairement laissé du contenu BCPST1 "pour plus tard" dans leur bloc `bridge.to`, ex. potentiel de Nernst en oxydoréduction, diagrammes de prédominance chiffrés en acide-base). **Ne pas décider seul par quoi continuer — demander à l'utilisateur.**
- **Site public** : https://fvandenbrouck.github.io/BCPST/ — à jour au dernier commit `c845822`, déploiement vérifié `"state":"success"`.
- **⚠️ Nouveau piège de rendu texte découvert et corrigé (2026-08-14, décision #27), à ne jamais réintroduire** : le caractère Unicode de flèche combinée U+20D7 (`⃗`, pour noter par ex. "a⃗" en texte brut) ne s'affiche pas correctement hors contexte KaTeX — utilisé une fois dans les chaînes brutes de QCM/carte mentale du module Mécanique, il produisait des glyphes cassés (tofu) à l'écran. **Pour noter un vecteur dans une chaîne JS destinée à être affichée telle quelle (q/options/hint/labels de carte mentale, jamais passée par `MathRender`), ne jamais utiliser ce caractère combinant — écrire le nom de la grandeur seul (`a`, `F`, `v0`) et laisser le contexte/la formulation lever l'ambiguïté.** Dans le Cours (rendu via KaTeX, `$\vec{a}$`), aucun problème : la macro LaTeX `\vec{}` fonctionne parfaitement.
- **Avant de vérifier ou d'attendre un déploiement GitHub Pages, lire le point de vigilance de la décision #23** (files d'attente `queued` anormalement longues rencontrées ponctuellement, jusqu'à 20-25 minutes, avec un run qui reste bloqué sans jamais aboutir ni pouvoir être annulé) — un nouveau commit (même trivial) débloque généralement la situation mieux qu'une relance du run existant. Non reproduit lors des déploiements de cette session (tous en moins de 40 secondes).
- **Répétition espacée réelle + autoexplication ajoutées aux moteurs partagés (2026-08-04)**, cf. décision #17 : les flashcards utilisent désormais un vrai algorithme de planification (SM-2 simplifié), la page d'accueil affiche un bandeau "cartes à réviser aujourd'hui" toutes matières confondues, et chaque question de QCM propose une note d'autoexplication facultative après correction. Aucun fichier `svt/*.html` n'a été touché — tout est dans les 4 moteurs partagés (`flashcards-engine.js`, `qcm-engine.js`, `module-page.js`, `progress-gauge.js`) + `strates.css`, donc valable pour les 13 modules existants sans rien reconstruire.
- Lire dans l'ordre pour un contexte complet : ce fichier en entier, puis [`CAHIER_DES_CHARGES.md`](CAHIER_DES_CHARGES.md) §0/§2/§6, puis un module existant comme référence de code — [`svt/ch05-datation-relative.html`](svt/ch05-datation-relative.html) pour un module SVT avec manuel à 4 unités, [`svt/ch01-origine-phenotype.html`](svt/ch01-origine-phenotype.html) ou [`svt/ch18-controle-flux-glucose.html`](svt/ch18-controle-flux-glucose.html) pour un module SVT avec manuel à 6 unités, [`svt/ch17-cellule-musculaire-atp.html`](svt/ch17-cellule-musculaire-atp.html) pour un module SVT à 7 unités, [`svt/p2-geologie-interne.html`](svt/p2-geologie-interne.html) pour un module SVT **sans** manuel (`mod.noManual`, cf. décision #14), [`physique-chimie/analyse-dimensionnelle.html`](physique-chimie/analyse-dimensionnelle.html) pour le gabarit **PC** avec onglet Applications numériques (cf. décision #19), [`physique-chimie/boite-a-outils.html`](physique-chimie/boite-a-outils.html) pour le gabarit **PC** avec onglet Flashcards (cf. décision #20).
- **Avant de vérifier un déploiement GitHub Pages, lire la décision #16** : l'API `/pages/builds` classique s'est révélée peu fiable dans cette session (ne se met pas à jour de façon fiable) — utiliser `/deployments` à la place. Ne pas réutiliser l'ancienne méthode documentée en §7 d'une version antérieure de ce fichier.

---

## 1. Contexte en une phrase

Site de révisions statique (HTML/CSS/JS vanilla, pas de framework, pas de build) pour une élève qui entre en BCPST1 sans avoir suivi la spécialité SVT en Terminale. Trois matières à terme (SVT, Physique-Chimie, Mathématiques), déployé en autonome sur GitHub Pages.

## 2. Décisions actées en session (au-delà du cahier des charges)

Le cahier des charges laissait plusieurs points ouverts. Voici comment ils ont été tranchés, avec l'utilisateur, le 2026-08-03 :

1. **Stockage persistant** : `localStorage` via [`assets/js/storage.js`](assets/js/storage.js), avec un contrat d'API volontairement identique à l'ancien `window.storage` (`await Storage.get(key)` → `{value}` ou `null`, `await Storage.set(key, value)`). Le site est déployé de façon autonome sur GitHub Pages, donc pas d'artifact Claude.ai ni de `window.storage` disponible.
2. **Sources de référence** (`references/`) : toutes jugées suffisantes par l'utilisateur. Pas de fichier `BCPST.pdf` séparé — son contenu est déjà couvert par `ensecsup111_annexes_1407948.pdf`, qui regroupe tous les programmes officiels BCPST1. Le dossier `references/` est **gitignoré** : jamais poussé sur GitHub, mais reste sur la machine locale pour que Claude Code puisse vérifier l'exactitude scientifique du contenu.
3. **Dépôt GitHub** : [`fvandenbrouck/BCPST`](https://github.com/fvandenbrouck/BCPST), **public**. Créé et poussé le 2026-08-03. `gh` CLI installé en session (`brew install gh`), authentifié par l'utilisateur via `gh auth login --web` (compte `fvandenbrouck`).
4. **GitHub Pages : ACTIVÉ le 2026-08-03**, sur demande explicite de l'utilisateur ("active le site et donne-moi le lien"), avant la fin de la Phase 1 SVT (contrairement au plan initial qui prévoyait d'attendre la fin de la Phase 1). Activé via `gh api repos/fvandenbrouck/BCPST/pages` (branche `main`, racine `/`). **URL publique : https://fvandenbrouck.github.io/BCPST/** — le site est donc visible publiquement dès maintenant, y compris les modules pas encore construits qui resteront simplement grisés ("À venir") sur la page d'accueil. Pas besoin de redemander confirmation pour republier après chaque nouveau commit sur `main` : GitHub Pages se redéploie automatiquement.
5. **QCM — mélange des options** : bug identifié le 2026-08-03 par l'utilisateur — dans les données rédigées à la main pour Ch.5 et Ch.6, la bonne réponse tombait presque systématiquement en position 2 (index 1). Corrigé **au niveau du moteur** ([`assets/js/qcm-engine.js`](assets/js/qcm-engine.js)) plutôt qu'en réécrivant les données : à chaque première tentative (et à chaque clic sur "Refaire le QCM"), l'ordre d'affichage des options de chaque question est mélangé aléatoirement (Fisher-Yates), indépendamment de l'ordre du tableau `options` dans les données du module. **Conséquence pour la suite : les auteurs de futurs modules (PC, Maths, prochains chapitres SVT) n'ont pas besoin de se soucier de la position de la bonne réponse dans les données — le moteur s'en charge automatiquement. Ne pas réintroduire de logique de mélange ou de rééquilibrage manuel dans les fichiers de module.**
6. **Manuel de référence : Belin Éducation, pas Hachette.** Correction de l'utilisateur le 2026-08-03 : le manuel réel est *Belin Éducation* (https://www.belin-education.com/svt-terminale), pas *Planète SVT Tle spécialité* (Hachette) comme indiqué par erreur dans le cahier des charges initial. Le sommaire déjà utilisé (photos calameo.com fournies en tout début de projet) reste valable tel quel pour les pages/chapitres — seul le nom de l'éditeur affiché a été corrigé (`index.html`, `assets/js/module-page.js`). Titre précis de l'édition Belin non communiqué : ne pas en inventer un, rester sur la formulation générique "manuel de SVT Terminale (Belin Éducation)".
7. **Illustrations dans les QCM** : demande de l'utilisateur le 2026-08-03 — ajouter des illustrations/schémas "lorsque cela apporte une plus-value". Implémenté comme un champ optionnel `question.image: {src, alt, credit?}` dans `assets/js/qcm-engine.js` (rendu en `<figure>` au-dessus de l'énoncé). Deux sources utilisées, à reproduire pour les futurs modules :
   - **Photos d'objets réels** : cherchées sur Wikimedia Commons (licence CC vérifiée sur la page du fichier avant usage), hotlinkées directement via l'URL `upload.wikimedia.org` (pas de téléchargement local), avec `credit` obligatoire au format "Photo : Auteur, Wikimedia Commons, licence". Exemples déjà utilisés : fossile d'ammonite (Ch.5 q9, CC BY 2.0, James St. John) et cristal de zircon (Ch.6 q10, CC BY-SA 3.0, Rob Lavinsky/iRocks.com).
   - **Schémas de scénarios fictifs ou abstraits** (coupes géologiques inventées pour une question, diagrammes isochrone/concordia) : dessinés à la main en SVG original, stockés dans `assets/img/chXX/*.svg`, référencés en `src` relatif, sans `credit` (contenu 100% original, pas de problème de droit d'auteur). Palette de couleurs reprise en dur (hex, pas de `var(--...)` — un SVG chargé via `<img src>` n'hérite pas des variables CSS de la page). Exemples : `assets/img/ch05/r1-coupe-faille.svg`, `r4-inclusion-recoupement.svg`, `assets/img/ch06/r2-isochrone.svg`, `r4-concordia-discordance.svg`.
   - Ne pas illustrer systématiquement toutes les questions : seulement quand un visuel apporte une réelle clarté (objet concret identifiable, ou scénario géométrique/graphique difficile à se représenter par le texte seul).
8. **GitHub Pages activé** (cf. décision #4) — mise à jour a posteriori : contrairement à ce que disait la première version de ce fichier, l'utilisateur a explicitement demandé l'activation immédiate le 2026-08-03 ("active le site et donne-moi le lien"), avant la fin de la Phase 1. C'est fait, cf. décision #4 ci-dessus qui a été mise à jour en conséquence. Ne pas re-proposer d'attendre la fin de Phase 1 pour ça.
9. **Quatrième type de module : "Carnet de terrain"** (2026-08-03), sur spécification complète fournie par l'utilisateur — voir [`CARNET_DE_TERRAIN.md`](CARNET_DE_TERRAIN.md) (copie verbatim, même traitement que `CAHIER_DES_CHARGES.md`). Contrairement aux modules SVT/PC/Maths : pas de score, pas de bonne réponse, observation libre horodatée + éclairage révélé après coup. Implémenté dans `carnet-de-terrain/` (`index.html` sélecteur + `chenaillet.html` + `lautaret.html`) et `assets/js/carnet-engine.js` (moteur volontairement séparé de `qcm-engine.js`, réutilise `storage.js` avec les clés `carnet:chenaillet` / `carnet:lautaret`). Accessible depuis la page d'accueil via une carte dédiée hors registre/jauge ("Avant la rentrée"), **volontairement exclu de `modules-registry.js`** et de la jauge en strates (ce n'est pas un module noté). Testé dans le navigateur : saisie, activation du bouton éclairage après texte, persistance après rechargement — OK sur les deux sites.
10. **Cahier des charges mis à jour par l'utilisateur (2026-08-03)** : deux ajouts propagés dans `CAHIER_DES_CHARGES.md` et `assets/js/modules-registry.js`.
    - **Pagination confirmée** : l'utilisateur a fourni une capture du sommaire réel (Ch.5, Unités 1-4, Bilan p.136, Exercices p.138, Objectif BAC p.141) qui correspond exactement au tableau §2 déjà utilisé. Seul le nom de l'éditeur était faux (cf. décision #6) — la pagination de Ch.6 à Ch.18 peut être utilisée sans réserve, à corriger au cas par cas si un écart apparaît en construisant un chapitre précis.
    - **Ch.12 (Le climat au Cénozoïque, p.292-315) et Ch.14 (Le changement climatique actuel, p.342-366)** ajoutés à la feuille de route SVT en rangs 12-13, marqués **"bonus tertiaire"** : hors périmètre des recommandations officielles Berthelot, ajoutés uniquement parce que le carnet de terrain du Jardin du Lautaret y fait référence. Aucun engagement de calendrier — à construire seulement après les modules 1 à 11. Déjà ajoutés à `modules-registry.js` avec `status:'soon'`. Ça résout le point qui restait ouvert au §5 (badges de renvoi Ch.12/Ch.14 sans module correspondant).
11. **Badge "🏔️ Vu sur le terrain" implémenté** (2026-08-03, en construisant Ch.7) : champ optionnel `fiche.terrainBadge: {href, label}` dans le contrat de données d'une fiche de cours, rendu par `module-page.js` (`renderCours`) sous forme de petit lien pastille (classe CSS `.terrain-badge`) après les puces de la fiche concernée. Utilisé pour la première fois sur Ch.7 (Unité 2 → observation de la séquence ophiolitique au Chenaillet, Unité 3 → traces d'obduction au sommet). À réutiliser telle quelle sur Ch.8 (renvoi Lautaret) et, plus tard, Ch.12/Ch.14 — pas besoin de réinventer un mécanisme.
12. **Patch Ch.6 — fiche « Zoom » sans renvoi de page** (2026-08-03) : ajout, sur demande de l'utilisateur, d'une fiche interdisciplinaire justifiant le calcul complet de la méthode de l'isochrone (résolution de dN/dt = −λN, loi N₀e^(−λt), équation de la droite isochrone Y=a+bX, âge t=ln(1+b)/λ). Justification : le programme SVT renvoie explicitement ce calcul au programme de Terminale spécialité physique-chimie, qui l'exige (équation différentielle du premier ordre appliquée à la datation). **Nouveau champ `fiche.badge` (chaîne libre, ex. `"PC Term."`) dans le contrat de données d'une fiche**, alternative à `fiche.page` quand il n'y a pas de renvoi de page — `module-page.js` (`renderCours`) affiche `badge` tel quel dans le même badge monospace si `page` est absent. **Réutilisable pour tout futur contenu sans renvoi de page dans le manuel** (ex. futurs zooms interdisciplinaires SVT↔PC↔Maths). Ch.6 passe ainsi à 20 questions QCM (12 connaissance + 8 raisonnement, toujours dans la fourchette 15-20), 14 flashcards, et une branche supplémentaire dans la carte mentale modèle sous "Rubidium — Strontium".
13. **Rendu LaTeX des formules (KaTeX)** (2026-08-03), demande explicite de l'utilisateur. Choix technique : **KaTeX** plutôt que MathJax (plus léger, pas de build, cohérent avec un site 100% statique). Infrastructure :
    - Nouveau fichier [`assets/js/math-render.js`](assets/js/math-render.js) : expose `MathRender.render(container)`, qui appelle `renderMathInElement` (extension auto-render de KaTeX) si elle est chargée. Ne fait rien si KaTeX n'est pas présent sur la page (safe no-op).
    - KaTeX (CSS + `katex.min.js` + `contrib/auto-render.min.js`) chargé via CDN jsdelivr (`katex@0.16.11`), **en `<head>`, sans `async`/`defer`** : ça bloque volontairement le parsing le temps du chargement, pour garantir que `window.renderMathInElement` existe déjà quand les scripts du `<body>` s'exécutent — pas de gestion de promesse/race condition nécessaire.
    - `MathRender.render(...)` appelé à la fin de chaque fonction `render()` qui fait un `target.innerHTML = html` : dans `module-page.js` (`renderShell` et `renderCours`), `qcm-engine.js`, `flashcards-engine.js`, `mindmap-engine.js`. **`carnet-engine.js` n'y touche pas** (pas de contenu mathématique dans le carnet de terrain, inutile d'y charger KaTeX).
    - **Convention d'écriture** : `$...$` pour une formule en ligne, `$$...$$` pour une formule isolée, directement dans les chaînes de texte des données de module (`paragraphs`, `bullets`, `bridge.from/to`, `q`, `options`, `hint`, `recto`/`verso`, labels de `mindmapModel`). Ces chaînes passent déjà par `esc()` (échappement HTML) avant insertion — sans risque pour les délimiteurs `$` ni les commandes LaTeX (`\`, `^`, `_`, `{`, `}` ne sont pas touchés par `esc()`).
    - Isotopes en exposant : écrire `^{87}\text{Rb}` plutôt que `87Rb` en LaTeX quand la notation apparaît dans une équation ; garder `87Rb` en texte simple dans la prose courante (pas la peine de tout mettre en LaTeX, seulement les vraies formules/équations).
    - Nombres décimaux français dans une formule : utiliser `0{,}700` (pas `0,700` ni `0.700`) pour que la virgule ne soit pas interprétée comme séparateur de liste par KaTeX.
    - **Déjà appliqué à Ch.6** (fiche Zoom, ses flashcards, son QCM, sa branche de carte mentale, `bridge`). Ch.5 et Ch.7 chargent aussi KaTeX pour rester cohérents (aucune formule actuellement, mais prêt si un futur ajout en a besoin) — vérifié : aucune régression, aucune erreur console.
    - **Pour tout futur module (SVT, PC, Maths)** : inclure le même boilerplate `<head>` (KaTeX CDN) + `<script src="../assets/js/math-render.js">` juste après `storage.js`. PC et Maths en auront un usage massif (analyse dimensionnelle, cinétique, fonctions, dérivées...).
14. **Modules sans manuel (`mod.noManual`)** (2026-08-04), nécessaire pour construire p1 (Génétique de base) et p2 (Géologie interne) — les deux modules "Première" du cahier des charges §2 (rangs 9-10), qui n'ont par nature aucun renvoi de page dans le manuel Belin Éducation. Deux petites extensions **rétrocompatibles** des moteurs partagés, sans aucune régression sur les modules existants (vérifié) :
    - `module-page.js` (`renderShell`) : si `MODULE.noManual === true`, l'en-tête n'affiche plus le préfixe "Manuel Belin Éducation," devant `mod.pages` — `mod.pages` s'affiche seul, tel quel (ex. `"Contenu de Première spécialité SVT — sans manuel dédié"`). Sans ce flag (cas par défaut), le comportement est strictement inchangé.
    - `qcm-engine.js` (`buildDiagnostic`) : chaque étape de la "Stratégie de consolidation" qui référençait `d.bilanPage`/`d.exosPage`/`d.bacPage` (ex. "Relis le **Bilan p.444**") bascule sur une formulation générique équivalente (ex. "Relis chaque fiche une seconde fois") **si et seulement si** le champ correspondant est absent de `MODULE.diagnostic`. Pas de nouveau flag séparé : l'absence de `bilanPage`/`exosPage`/`bacPage` suffit à déclencher le fallback, pour ne pas dupliquer l'information avec `noManual`.
    - Chaque fiche de cours d'un module sans manuel utilise `fiche.badge:'Première'` (déjà existant, cf. décision #12) à la place de `fiche.page`.
    - **Réutilisable tel quel** pour tout futur module sans renvoi de page (ex. si d'autres modules "Première" s'ajoutent un jour à la feuille de route).
15. **Découverte (2026-08-04) : certains chapitres du manuel ont 6 unités, pas 4.** En construisant Ch.1, Ch.12 et Ch.14, les captures du sommaire réel (`references/IMG_9191.PNG`, `IMG_9192.PNG`, `IMG_9193.PNG` — photos calaméo du sommaire complet, à consulter en priorité pour toute pagination future plutôt que de deviner) ont révélé que ces trois chapitres comptent **6 unités** chacun (contre 4 pour Ch.5/6/7/8/9/11 déjà construits). Les trois modules ont donc été bâtis avec 6 fiches de cours chacun, en gardant les mêmes proportions relatives (12-14 flashcards, 20 questions QCM en général — 14 connaissance + 6 raisonnement — au lieu de 10-12/15-20, pour couvrir les 6 unités sans les sacrifier). Ces mêmes captures avaient aussi révélé que Ch.17 (7 unités réelles, p.422-447) et Ch.18 (6 unités réelles, p.450-473), déjà construits avec seulement 4 fiches simplifiées, ne suivaient pas la structure réelle du manuel — **point résolu le 2026-08-04, cf. décision #18 ci-dessous.**
16. **Vérification de déploiement GitHub Pages : l'API `/pages/builds` s'est montrée peu fiable (2026-08-04).** À plusieurs reprises en session, `gh api repos/fvandenbrouck/BCPST/pages/builds/latest` est resté bloqué sur un ancien commit pendant plus d'une minute après un push, alors que le déploiement réel avait déjà réussi. **Nouvelle méthode fiable, à utiliser désormais à la place de celle décrite en §7 d'une version antérieure de ce fichier :**
    ```bash
    gh api repos/fvandenbrouck/BCPST/deployments --jq '.[0]'   # récupère le sha et l'id du dernier déploiement
    gh api repos/fvandenbrouck/BCPST/deployments/<id>/statuses --jq '.[0] | {state, environment_url}'   # state doit valoir "success"
    ```
    Vérifier que le `sha` du premier élément de `/deployments` correspond bien au commit qu'on vient de pousser, puis que son `state` le plus récent vaut `"success"`. Ne plus utiliser `/pages/builds/latest` pour cette vérification.
17. **Répétition espacée, autoexplication et bandeau de révision** (2026-08-04), en réponse à une demande explicite de l'utilisateur d'ancrer le site sur des recommandations de psychologie cognitive de l'apprentissage (pratique de récupération, réactivation espacée, autoexplication). Un plan détaillé a été écrit, validé par un second passage de relecture (deux bugs réels identifiés et corrigés avant l'implémentation : piège de fuseau horaire sur `toISOString()`, piège `undefined <= string` qui aurait cassé la rétrocompatibilité annoncée), puis implémenté. **Aucun fichier `svt/*.html` n'a été modifié** — tout est additif dans les moteurs partagés :
    - **`assets/js/flashcards-engine.js`** : chaque note de carte stocke désormais `{rating, lastSeen, interval, ease, dueDate}` (algorithme type SM-2 simplifié — ease part de 2.5 ; "again" → interval=0, ease=max(1.3, ease-0.2) ; "good" → interval 0→1, 1→6, sinon round(interval·ease) ; "easy" → ease+=0.15, interval 0→4, sinon round(interval·ease·1.3) ; `dueDate` = aujourd'hui + interval jours, calculé en **date locale**, jamais `toISOString()`). Le mode "à revoir" (`state.flashOnlyDue`) filtre désormais sur `isDue()` (carte jamais notée, ou `dueDate` aujourd'hui/passée — une carte sans `dueDate`, c'est-à-dire notée avant ce changement, reste **toujours visible** par défaut, testé explicitement). `masteredCount` est redéfini sur `interval>=6` (a survécu à un vrai espacement) plutôt que "dernière note = good/easy" — un utilisateur ayant déjà des cartes notées verra ce compteur retomber à 0 le temps de les re-noter, effet de bord assumé.
    - **`assets/js/qcm-engine.js`** : après soumission, chaque question affiche un bouton facultatif "✎ Explique pourquoi, dans tes mots" qui déplie une note libre (`state.progress.selfExplanations[q.id]`), pré-remplie si déjà écrite, sauvegardée au `blur`, jamais notée ni évaluée (cohérent avec §0.3 du cahier des charges — pas d'appel API/IA).
    - **`assets/js/progress-gauge.js`** : la page d'accueil affiche un bandeau "🔁 N cartes à réviser aujourd'hui, réparties dans M modules" (avec liens), calculé à partir des `progress:<id>` déjà chargés pour tous les modules `available` — **ne compte que les cartes déjà notées au moins une fois** (jamais les cartes jamais vues, pour ne pas afficher un chiffre écrasant dès le premier jour). Masqué entièrement si le total est 0 (pas de bandeau vide).
    - **`assets/js/module-page.js`** : `selfExplanations:{}` ajouté aux deux définitions de `progress` par défaut (fallback de chargement + état initial), avec garde défensive pour les JSON déjà stockés sans cette clé ; `selfExpOpen:{}` ajouté à l'état éphémère.
    - **`assets/css/strates.css`** : `.revision-banner` (bandeau d'accueil) et `.selfexp-area`/`.selfexp-btn` (note d'autoexplication).
    - **Vérifié en session** (méthode : `ModulePage.init(MODULE)` / `ProgressGauge.init(...)` rappelés directement en console pour simuler un rechargement — le navigateur de prévisualisation de cette session ne re-exécute pas toujours le JS sur un `navigate` vers une URL déjà visitée, workaround à réutiliser si le même symptôme réapparaît) : planification correcte pour again/good/easy, filtrage "à revoir" correct par date, **rétrocompatibilité vérifiée explicitement** (carte ancien format sans `dueDate` injectée manuellement → reste visible, pas de disparition silencieuse), autoexplication sauvegardée et relue, bandeau d'accueil avec bon décompte et absence propre quand aucune carte due, aucune régression sur Ch.18 (QCM 18 questions complet) ni p1 (module sans manuel).
    - **Hors périmètre, documenté mais pas construit** : session de révision interclassée multi-modules (nécessiterait d'extraire les données `MODULE` des pages HTML vers des fichiers séparés, refactor plus lourd) ; alternance exemple résolu/résolution autonome (travail de contenu à refaire dans les 13 modules existants — recommandé comme convention pour les futurs modules PC/Maths plutôt qu'un retrofit).
18. **Ch.17 et Ch.18 complétés à la structure réelle du manuel** (2026-08-04), sur demande explicite de l'utilisateur, en résolution du point ouvert par la décision #15. Pagination détaillée relue directement dans `references/IMG_9193.PNG` (zoom sur les deux sommaires) plutôt que reconstruite de mémoire.
    - **Ch.17 — Le fonctionnement des cellules musculaires, 4→7 fiches** (p.422-447) : Unité 1 *Les muscles à l'origine des mouvements* (p.424, nouveau — anatomie fonctionnelle tendon/os, paires antagonistes type biceps/triceps), Unité 2 *La cellule musculaire, spécialisée dans la contraction* (p.426, contenu de l'ancienne fiche 1 repositionné), Unité 3 *ATP, Ca2+ et contraction musculaire* (p.428, ancienne fiche 2 inchangée), Unité 4 *Myopathies et matrice extracellulaire* (p.430, nouveau — dystrophine, lien cytosquelette-matrice, myopathie de Duchenne), Unité 5 *Le devenir du glucose dans le cytoplasme* (p.432, nouveau — glycolyse isolée du reste), Unité 6 *Le devenir du glucose en présence de dioxygène* (p.434, nouveau — devenir du pyruvate, mitochondrie vs fermentation lactique), Unité 7 *Différentes voies métaboliques en fonction du type d'effort* (p.436, fusion des anciennes fiches 3 et 4 : les 3 voies + fibres lentes/rapides). 18 flashcards (contre 12), 24 questions QCM — 16 connaissance + 8 raisonnement (contre 15). Deux nouvelles illustrations SVG originales : `assets/img/ch17/muscles-antagonistes.svg` (paire antagoniste biceps/triceps, flexion/extension) et `assets/img/ch17/glycolyse-mitochondrie.svg` (devenir du pyruvate selon la présence de O2) ; les deux illustrations déjà existantes (photo muscle strié Wikimedia, SVG filaments-glissants) conservées sur les questions correspondantes.
    - **Ch.18 — Le contrôle des flux de glucose, 4→6 fiches** (p.450-473) : Unité 1 *L'approvisionnement en glucose des cellules musculaires* (p.452, nouveau — transporteur GLUT4, diffusion facilitée, translocation par insuline ou par l'effort), Unité 2 *Origines du glucose plasmatique* (p.454, nouveau — origine intestinale post-prandiale vs origine hépatique par glycogénolyse/néoglucogenèse), Unité 3 *La glycémie, une grandeur régulée* (p.456, ancienne fiche 1 recentrée), Unité 4 *Le rôle du pancréas endocrine* (p.458, ancienne fiche 2 inchangée), Unité 5 *Les modalités d'action des hormones pancréatiques* (p.460, ancienne fiche 3 inchangée), Unité 6 *Les dysfonctionnements de la régulation glycémique* (p.462, ancienne fiche 4 inchangée, diabètes de type 1/2). 15 flashcards (contre 12), 20 questions QCM — 14 connaissance + 6 raisonnement (contre 18), exactement la même proportion que Ch.1/Ch.12/Ch.14 (modules à 6 unités). Une nouvelle illustration SVG originale : `assets/img/ch18/glut4-translocation.svg` (vésicules à GLUT4 au repos vs après insuline/effort) ; les deux illustrations déjà existantes (photo îlot de Langerhans Wikimedia, SVG régulation glycémie) conservées.
    - **Testé dans le navigateur** via un serveur HTTP local temporaire (`python3 -m http.server`, config `.claude/launch.json` créée puis supprimée après usage — ne pas la recréer sans besoin, un simple `python3 -m http.server` depuis la racine du dépôt suffit pour retester en local) : les 4 onglets des deux modules, décompte exact des flashcards/questions, soumission complète du QCM (score et diagnostic calculés sans erreur, pages Bilan/Exercices/BAC citées correctement dans la stratégie de consolidation), carte mentale modèle affichée sans erreur, aucune erreur console sur aucun des deux modules.
    - Aucune modification des moteurs partagés n'a été nécessaire : le contrat de données (`notion: 'u1'..'u7'`, `diagnostic.unitNames`, etc.) supportait déjà nativement un nombre variable d'unités, comme démontré par Ch.1/Ch.12/Ch.14.
19. **Phase 2 Physique-Chimie ouverte avec le module Analyse dimensionnelle** (2026-08-04), sur demande explicite de l'utilisateur de commencer par ce module (plutôt que par la "Boîte à outils" prévue en tête de la Phase 2 par le cahier des charges §3.1 — pas construite, reste en attente). Deux volets : le gabarit PC (nouveau) et le contenu du module lui-même.
    - **Statut particulier du document source** : `references/1819anadim.pdf` (cours d'analyse dimensionnelle, PC*2, licence CC BY-NC-SA visible en pied de page) — jusqu'ici traité comme une source tierce protégée (cf. §0.1 du cahier des charges, "ne jamais en recopier le texte"). L'utilisateur a précisé en être l'auteur et a explicitement demandé de "prendre largement appui" dessus et de "rester très fidèle" à sa structure, ses définitions et ses exemples. **Ce statut d'auteur ne s'applique qu'à ce document précis — ne pas l'étendre par défaut aux autres sources de `references/` sans confirmation équivalente.** Le PDF était protégé par un mot de passe propriétaire (lecture libre, restriction d'édition seulement) : décrypté localement avec `qpdf --decrypt` puis rendu en images via `pdftoppm` (xpdf) pour lecture page par page, aucun fichier déchiffré commis dans le dépôt (traitement dans le scratchpad de session uniquement).
    - **Gabarit PC implémenté** (cf. cahier des charges §3.2), première fois qu'un module PC est construit concrètement — la généralisation évoquée en §3 (note "Important pour Phase 2/3") est donc en partie faite :
      - Nouveau moteur [`assets/js/applications-engine.js`](assets/js/applications-engine.js) : onglet "Applications numériques" (remplace Flashcards) — exercices à réponse numérique saisie, tolérance `{type:'pct'|'abs', value}`, champ `methode` (indice, jamais le résultat), `correction` (tableau d'étapes affichées après validation). Score pondéré par difficulté sur le même principe que le QCM, mais restitué avec un feedback plus léger (pas de diagnostic à 4 paliers ni de stratégie de consolidation détaillée — **simplification volontaire assumée**, à réévaluer si un besoin d'intégration plus poussée avec le diagnostic QCM se fait sentir sur un futur module PC).
      - `module-page.js` : 2e onglet déterminé par détection de champ (`mod.flashcards` → "Flashcards", sinon `mod.applications` → "Applications numériques"), 4e onglet "Carte mentale" affiché seulement si `mod.mindmapModel` est fourni (facultatif pour les modules très calculatoires, cf. cahier des charges §3.2). Aucune régression sur les modules SVT existants (vérifié explicitement dans le navigateur sur Ch.5 et p1 après les changements).
      - `qcm-engine.js` (`buildDiagnostic`) : les formulations qui supposaient implicitement des flashcards ("Refais toutes les cartes...") ou une carte mentale toujours présente basculent désormais sur une formulation adaptée selon la présence de `mod.flashcards`/`mod.applications`/`mod.mindmapModel` — bug réel identifié et corrigé en cours de session.
      - Renvoi de page en PC pour ce module : pas de manuel, mais aussi pas de code de programme unique pour "conduire une analyse dimensionnelle" (capacité transversale confirmée en cherchant dans `ensecsup111_annexes_1407948.pdf` — elle apparaît dans la liste générale des compétences du champ "Réaliser", commune à toutes les parties du programme, pas rattachée à un code du type S.3/C.4). Utilisé `fiche.badge:'Capacité transversale'` (chaîne libre, cf. décision #12) plutôt que d'inventer un code — **à reproduire pour tout futur module PC dont le renvoi n'est pas localisable à une partie précise du programme** ; les futurs modules de "Révisions de Terminale" (§3.3c du cahier des charges), eux, ont bien un code dédié (S.3, C.4...) déjà listé dans `modules-registry.js`.
    - **Contenu du module** (`physique-chimie/analyse-dimensionnelle.html`, id `pc-analyse-dimensionnelle`, déjà présent dans `modules-registry.js` avec `status:'soon'`, passé à `'available'`) : 7 fiches de cours (grandeur/unité/dimension, équation aux dimensions, système international, règles d'homogénéité, retrouver une dimension, théorème de Vaschy-Buckingham, portée d'un tir parabolique), 21 questions QCM (14 connaissance + 7 raisonnement), 6 applications numériques, une carte mentale légère. Structuré fidèlement sur les sections I à V du PDF source — **la section VI (ordres de grandeur quantiques, rayon de Bohr) a été jugée hors périmètre pour une révision d'entrée en BCPST1** ; choix de scope fait sans redemander à l'utilisateur, à revoir s'il souhaite que ce contenu soit réintégré.
    - **Révisions demandées par l'utilisateur après une première version** (2026-08-04, avant tout commit) : la fiche 7 initiale (exemple de l'explosion atomique de G.I. Taylor, avec photo Wikimedia du nuage de Trinity) a été remplacée par l'exemple de la portée d'un tir parabolique (avec ajout d'une question QCM sur la flèche de la trajectoire) ; 5 questions du QCM (triangle/théorème π, moment de force/travail, sédimentation à dimensions arbitraires, explosion Taylor+photo, et l'ancienne q13) ont été retirées et remplacées par 5 nouvelles (constante de gravitation G, rayon de Schwarzschild, dimension d'une énergie puis d'une puissance, charge électrique via i=dq/dt, capacité/tension d'un condensateur) ; puis, dans un second passage, 3 exercices d'Applications numériques (dinde, explosion atomique, sédimentation) ont été retirés et remplacés par un seul exercice sur la portée d'un tir sur la Lune (g_Lune ≈ 1,62 m·s⁻²). Le schéma SVG du triangle et l'illustration Wikimedia de l'explosion, devenus orphelins, ont été supprimés. **Le contenu envoyé en commit est donc celui après ces deux passages de révision, pas la version initialement rédigée** — utile à savoir si une future session doit comprendre pourquoi le module ne correspond pas exactement à une éventuelle version antérieure vue en local.
    - **Point de vigilance découvert en session : cache navigateur du serveur de test local.** Après une modification de `qcm-engine.js`, un rechargement classique (`navigate force:true`, `Cmd+Maj+R`) n'a pas suffi à faire recharger le script par le navigateur de prévisualisation — un ancien texte de diagnostic continuait à s'afficher alors que le fichier sur disque était déjà correct (vérifié via `fetch` avec cache-busting `?t=Date.now()`, qui renvoyait bien la version à jour). **Solution qui a fonctionné : ajouter temporairement un paramètre `?v=xxx` à l'URL du `<script src>` concerné le temps de vérifier, puis le retirer avant de committer.** À réutiliser si un correctif sur un fichier `assets/js/*.js` semble ne pas s'appliquer alors que le fichier sur disque est pourtant correct.
    - **Testé dans le navigateur** (méthode identique à celle documentée en décision #18, `.claude/launch.json` temporaire + `python3 -m http.server`, supprimé après usage) : les 4 onglets, soumission complète du QCM (21 questions) et des Applications numériques (6 exercices, tolérances vérifiées avec les valeurs correctes calculées manuellement), rendu KaTeX correct sur toutes les nouvelles formules et options de QCM contenant du LaTeX, aucune erreur console, aucune régression sur Ch.5/p1.
20. **Module Boîte à outils construit** (2026-08-04), deuxième module PC, cf. cahier des charges §3.1 (`physique-chimie/boite-a-outils.html`, id `pc-boite-a-outils`, déjà présent dans `modules-registry.js` avec `status:'soon'`, passé à `'available'`).
    - **Contenu** : 4 fiches de cours (l'alphabet grec en physique, puissances de 10 et notation scientifique, préfixes du Système international, conversions d'unités), **24 flashcards** couvrant l'intégralité de l'alphabet grec (recto = lettre(s), verso = nom + prononciation si non évidente + usage typique en physique-chimie), 20 questions QCM (14 connaissance + 6 raisonnement), une carte mentale légère. Dernière fiche reliée explicitement au module précédent (une conversion d'unité est un changement d'échelle de l'unité, exactement la notion de dimension du module Analyse dimensionnelle).
    - **Choix d'onglet 2 — Flashcards plutôt qu'Applications numériques** : contrairement au module précédent, ce module utilise `mod.flashcards` (pas `mod.applications`). Ce n'est pas une incohérence : le cahier des charges §3.1 demande explicitement une "fiche mémo interactive... flashcards recto lettre / verso nom-prononciation-usage" pour l'alphabet grec — un besoin de mémorisation pure qui correspond mieux au format flashcards qu'à une réponse numérique. Le contenu « puissances de 10 / conversions », lui, a été couvert par des questions de QCM à choix numériques plutôt que par un onglet Applications numériques séparé, pour ne pas complexifier le gabarit (`module-page.js` ne gère qu'un seul onglet 2 par détection de champ, cf. décision #19) — **choix assumé, pas une limite technique découverte en cours de route** : le gabarit reste à un seul onglet 2 alternatif par module, chaque futur module PC choisira `flashcards` ou `applications` selon lequel convient le mieux à son contenu.
    - **Source de référence** : `references/Exercices entrainement PC Rentrée BCPST1.pdf` ("Cahier d'entraînement en physique-chimie", écrit collectivement par des professeurs de CPGE — **source tierce classique, contrairement au PDF d'analyse dimensionnelle de la décision #19** : pas de statut d'auteur ici, traité selon la règle par défaut du cahier des charges §0.1, consulté uniquement pour cadrer le périmètre de la fiche 1 ("Conversions" — unités, multiples, notation scientifique), aucun texte ni exercice recopié.
    - **Testé dans le navigateur** (même méthode) : les 4 onglets, décompte exact des flashcards (24) et des questions QCM (20), soumission complète du QCM sans erreur, carte mentale affichée, aucune erreur console, aucune régression.
21. **Module Chimie construit** (2026-08-06), sur demande explicite de l'utilisateur regroupant deux thèmes (géométrie VSEPR + nomenclature organique + types de réactions) — **renomme et remplace le module `pc-nomenclature` prévu par le cahier des charges** : id `pc-chimie`, `cat:'Chimie'` (nouvelle catégorie sur la page d'accueil, plus spécifique que "Notions transversales"), `physique-chimie/chimie.html`.
    - **Périmètre vérifié directement dans `references/Première PC.pdf`, `Terminale PC.pdf` et `ensecsup111_annexes_1407948.pdf`** (jamais deviné) : VSEPR limité aux molécules explicitement citées en Première (O₂, H₂, N₂, H₂O, CO₂, NH₃, CH₄, HCl, H₃O⁺, Na⁺, NH₄⁺, Cl⁻, OH⁻, O²⁻) et aux structures AXₙ (n≤4)/AXₚEq (p+q=3 ou 4) autorisées par le programme BCPST1 (code **C.1.2**) ; nomenclature organique Première (formules brutes/semi-développées, squelette saturé, alcools/aldéhydes/cétones/acides) puis Terminale (formule topologique, esters/amines/amides/halogénoalcanes, squelettes insaturés/cycliques, code **C.1.3**) ; types de réactions addition/substitution/élimination (code **C.5.1**, capacité exigible "identifier la nature d'une réaction"). 7 fiches, 32 questions QCM, carte mentale, pas d'onglet Applications numériques (contenu purement qualitatif/identification, pas de calcul).
    - **6 schémas de Lewis originaux en SVG** (`assets/img/pc-chimie/lewis-*.svg`) pour les questions de type "associer un schéma de Lewis au bon modèle AXₚEq" (H₂O, CO₂, NH₃, CH₄, NH₄⁺, méthanal — ce dernier choisi comme pont vers le groupe carbonyle des aldéhydes/cétones). **Convention capitale, corrigée à plusieurs reprises en session suite aux retours de l'utilisateur — à respecter pour tout futur schéma de Lewis sur ce site :**
      - Un doublet **liant** (une liaison) est un trait entre deux atomes.
      - Un doublet **non liant** est *aussi* un trait, pas deux points — porté par un seul atome, sans rejoindre aucun autre atome. Le point isolé est réservé à un électron célibataire (cas non rencontré dans ce module).
      - Un doublet non liant doit être dessiné **tangent à la lettre de l'atome, à 45° du côté opposé aux liaisons déjà présentes** (ex. pour CO₂, dont chaque O n'a qu'une liaison vers C : les deux doublets non liants de chaque O sont tangents en NO/SO ou NE/SE, du côté opposé à C — jamais un simple trait radial "en rayon" ni un trait horizontal/vertical plaqué au-dessus/en-dessous sans réflexion sur l'angle).
      - Cette règle a été appliquée rétroactivement à `lewis-h2o.svg`, `lewis-co2.svg` et `lewis-methanal.svg` (les seuls avec doublets non liants) après plusieurs itérations — **si un nouveau module a besoin d'un schéma de Lewis, repartir de ces fichiers comme référence de style, pas des versions à un seul trait/point du tout premier jet.**
22. **Module Premier principe de la thermodynamique construit** (2026-08-06), sur demande explicite de l'utilisateur, avec un périmètre plus large que ce que suggérait le cahier des charges (`pc-premier-principe`, déjà présent en `status:'soon'` avec `pages:"E.1, E.2, E.3"`) : grandeurs macroscopiques d'un fluide, gaz parfait, fluides incompressibles et statique des fluides, énergie interne, travail, transferts thermiques, bilan ΔU=W+Q.
    - **Consigne explicite respectée à la lettre** : décrire la distinction "grandeur définie en chaque point" / "grandeur qui dépend du volume considéré" **sans jamais utiliser les mots "intensive"/"extensive"** — une phrase du cours précise que ce vocabulaire arrivera formellement dès les premières semaines de BCPST1 (ce qui est vrai : ces termes sont bien utilisés explicitement dans `ensecsup111_annexes_1407948.pdf` au niveau BCPST1, mais absents des programmes de Première/Terminale).
    - **Codes corrigés par rapport à la fiche de départ du registre** : `pages` passe de "E.1, E.2, E.3" à **"E.1, E.2, E.4"** — E.3 (machines thermiques, cycles moteurs) est un contenu de BCPST1 second semestre bien plus avancé que ce que l'utilisateur a demandé, donc hors périmètre ; E.4 (statique des fluides) a été ajouté car explicitement demandé ("loi fondamentale de la statique des fluides"), vérifié dans `ensecsup111_annexes_1407948.pdf` — mais volontairement limité à la forme algébrique de Première ($P_2-P_1=\rho g(z_1-z_2)$), pas à la forme différentielle BCPST1 ($\mathrm{d}P=\pm\rho g\,\mathrm{d}z$), simplement mentionnée en aparté dans le bridge.
    - 6 fiches, 29 questions QCM, 6 applications numériques (`mod.applications`, pas `mod.flashcards` — contenu calculatoire), carte mentale. Aucun schéma (contrairement au module Chimie et au module Condensateur qui suivra) : le cours s'appuie uniquement sur KaTeX, jugé suffisant pour ce contenu.
    - **Deux bugs corrigés après coup, introduits par des modifications de l'utilisateur directement sur GitHub (édition web, 4 commits `Update premier-principe.html` entre la construction initiale et la suite de la session)** : deux occurrences de `\Delta` écrites avec un seul backslash dans une chaîne JavaScript (`"$\Delta U$"` au lieu de `"$\\Delta U$"`) — en JS, un backslash suivi d'un caractère sans signification d'échappement est silencieusement supprimé, donc KaTeX aurait reçu "Delta U" sans backslash et affiché les lettres au lieu du symbole Δ. **Point de vigilance pour toute édition future de formule via l'éditeur web GitHub (donc sans que Claude Code ne relise le rendu)** : bien doubler tous les backslash LaTeX dans les chaînes JS, la coquille est invisible à la simple lecture du texte source.
23. **Module Charge et décharge d'un condensateur construit** (2026-08-06), sur demande explicite et très détaillée de l'utilisateur (`pc-condensateur`, déjà présent en `status:'soon'` avec `pages:"S.3"`, passé à **"S.2, S.3"** — S.2 ajouté car la loi des nœuds/loi des mailles y est formellement nommée dans `ensecsup111_annexes_1407948.pdf`, bien qu'utilisée de façon informelle dès le collège).
    - **Contenu vérifié dans `Terminale PC.pdf`** (rien en Première sur ce sujet précis, uniquement le lien intensité/débit de charges) : $q=Cu$, $i=\mathrm{d}q/\mathrm{d}t=C\,\mathrm{d}u/\mathrm{d}t$, continuité de $u_C$, circuit RC série en charge ($RC\,u_C'+u_C=E$, solution $u_C(t)=E(1-e^{-t/\tau})$) et en décharge (solution $u_C(t)=E\,e^{-t/\tau}$), temps caractéristique $\tau=RC$ et ses deux méthodes de détermination graphique (tangente à l'origine, 63%/37%). 5 fiches, 26 questions QCM, 6 applications numériques, carte mentale.
    - **Nouvelle extension rétrocompatible de `module-page.js`** : le contrat de fiche de cours ne permettait aucune image (seul le QCM en avait, via `question.image`). Ajout de `fiche.images?: [{src, alt, credit?}]`, rendu après les puces sous forme de `<figure class="q-figure">` (même style que les illustrations QCM). **Vérifié explicitement sans régression** sur un module qui n'utilise pas ce champ (Chimie, dont les 7 fiches continuent de s'afficher à l'identique).
    - **Demande explicite de l'utilisateur, détaillée point par point** : illustrer la loi des nœuds (un nœud A, i₁ et i₂ entrants, i₃ sortant, équation $i_1+i_2-i_3=0$) et la loi des mailles (maille carrée à quatre dipôles D₁-D₄, sens de parcours arbitraire représenté par une flèche incurvée, tensions u₁-u₄ dont deux dans le sens du parcours et deux en sens opposé, équation $u_1-u_2+u_3-u_4=0$) ainsi que les deux circuits RC (avec et sans générateur E). **4 schémas SVG originaux produits** (`assets/img/pc-condensateur/loi-noeuds.svg`, `loi-mailles.svg`, `rc-charge.svg`, `rc-generic.svg`), avec une vraie difficulté résolue en session : pour que le schéma de la maille soit physiquement cohérent avec l'équation exacte demandée par l'utilisateur ($u_1-u_2+u_3-u_4=0$, u₁/u₃ dans le sens du parcours, u₂/u₄ à contre-sens), il a fallu **redériver soi-même l'orientation de chaque flèche de tension** plutôt que d'essayer de reproduire au pixel près les images de référence fournies par l'utilisateur en pièce jointe — un bug d'inversion u₁↔u₃ entre le dipôle et sa flèche a d'ailleurs été détecté et corrigé avant validation finale (vérifier la cohérence dipôle↔flèche↔signe à chaque nouveau schéma de ce type).
    - **⚠️ Point bloquant non résolu, cf. §0** : après livraison, l'utilisateur a jugé le rendu de ces 4 SVG "moche" et a demandé d'utiliser directement les images qu'il avait fournies en pièce jointe dans le chat, plutôt que des schémas redessinés. **Impossible à exécuter dans cette session** : une image envoyée en pièce jointe dans la conversation n'est pas accessible comme fichier (vérifié : absente de `~/Desktop`, `~/Downloads`, du scratchpad) — Claude Code peut la *voir* (multimodal) mais n'a aucun outil pour l'enregistrer sur disque depuis le chat. **Il faut que l'utilisateur dépose ces 4 images comme fichiers réels dans le projet** (glisser-déposer, export, ou toute méthode donnant un chemin de fichier) avant qu'une future session puisse les intégrer telles quelles.
    - **Point de vigilance GitHub Pages, rencontré à plusieurs reprises le 2026-08-06** : plusieurs déploiements sont restés bloqués en statut `queued` de façon anormalement longue (10 à plus de 25 minutes, contre 30-50s habituellement), y compris un run resté bloqué indéfiniment sans jamais passer `in_progress` ni pouvoir être annulé (`gh run cancel` → *"Cannot cancel a workflow run that is completed"* alors que l'API le donnait `queued` ; `gh api -X DELETE .../actions/runs/<id>` → 403 *"Could not delete the workflow run"*). Le déploiement associé (`gh api .../deployments/<id>/statuses`) finit par se marquer lui-même `failure` par timeout côté job (`##[error]Timeout reached, aborting!`), indépendamment de l'état affiché du run. **Ce qui a fonctionné : un nouveau commit** (`gh run rerun` sur le run bloqué n'a pas aidé) — dès qu'un nouveau commit est poussé, un run tout neuf démarre normalement en `in_progress` en quelques secondes, sans être gêné par les runs zombies précédents qui restent affichés mais inertes dans l'historique. Aucun incident officiel signalé sur githubstatus.com au moment des faits : probablement un aléa de queue côté GitHub, pas un problème du dépôt. **En cas de nouveau blocage similaire : ne pas s'acharner à débloquer le run existant, pousser un nouveau commit (même trivial) est plus efficace.**
24. **Blocage de la décision #23 résolu (2026-08-14) : les 4 schémas SVG du module Condensateur redessinés d'après un vrai fichier fourni sur le disque.** L'utilisateur a déposé `/Users/francoisvandenbrouck/Documents/FV/perso/alix/RC.pdf` (hors du dépôt Git, dans son dossier personnel) — un PDF généré depuis LaTeX/circuitikz, contenant les 4 schémas de référence (loi des nœuds, loi des mailles, charge/décharge RC) dans un style vectoriel propre. **Méthode utilisée, réutilisable pour tout futur besoin de reproduire fidèlement un schéma fourni en PDF plutôt qu'en image plate** : `brew install poppler` (conflit avec `xpdf` déjà installé, résolu par `brew unlink xpdf` — réversible via `brew link xpdf` si nécessaire) puis `pdftocairo -svg` pour extraire le SVG vectoriel exact du PDF, dont les coordonnées de chaque `<path>`/`<text>` ont été décodées à la main (matrices de transformation PDF, `stroke-dasharray` pour distinguer segments pleins/pointillés) pour recréer une version stylée Strates (palette ink/rust/moss, polices du site) géométriquement fidèle à l'original — pas une simple recoloration du SVG brut. Les 4 fichiers (`assets/img/pc-condensateur/loi-noeuds.svg`, `loi-mailles.svg`, `rc-charge.svg`, `rc-generic.svg`) ont été remplacés avec cette méthode. Commit `51a9f7f`.
25. **5 nouvelles questions de raisonnement QCM ajoutées à `condensateur.html` sur la loi des nœuds** (2026-08-14), à partir de deux nouveaux schémas de circuit fournis par l'utilisateur via un fichier `.tex` (circuitikz) accompagné de son `.pdf` compilé — cette fois les coordonnées exactes des composants ont été lues **directement dans le code source LaTeX** (bien plus fiable que redécoder un PDF compilé) pour générer `assets/img/pc-condensateur/schema1.svg` (5 nœuds A-E, deux générateurs, calcul d'intensité par la loi des nœuds) et `schema2.svg` (4 nœuds A-D, dénombrement nœuds/branches). Avant d'écrire les questions, chaque réponse numérique attendue par l'utilisateur (I₂=−1 A, U_CE=+5 V, 4 nœuds, 6 branches, I₄=+5 A) a été **recalculée indépendamment à la main** à partir de la topologie du circuit pour confirmer qu'elle était physiquement correcte avant de rédiger l'énoncé — méthode à reproduire systématiquement pour toute future question de raisonnement basée sur un schéma fourni par l'utilisateur, plutôt que de recopier des réponses sans les re-dériver. Commit `7fb61ee`.
26. **Module Mouvement dans un champ de force uniforme construit** (2026-08-14), sur demande explicite de l'utilisateur qui a **renommé** le module prévu par le cahier des charges ("Mouvement dans le champ de pesanteur", M.1/M.2) pour y intégrer une seconde situation physique : le mouvement d'une particule chargée dans un champ électrique uniforme (accélérateur linéaire / déviation type tube cathodique), en parallèle du mouvement dans le champ de pesanteur — les deux traités comme deux cas particuliers d'un même cadre mathématique (accélération vectorielle constante → trajectoire parabolique). Volet énergétique complet demandé explicitement : Ec, travail d'une force, théorème de l'énergie cinétique, Ep, Em=Ec+Ep, conservation de Em sans frottement.
    - **Périmètre vérifié dans `Première PC.pdf`, `Terminale PC.pdf` et `ensecsup111_annexes_1407948.pdf`** : la Terminale traite formellement "Mouvement dans un champ uniforme" (pesanteur ET électrique, y compris l'accélérateur linéaire et l'aspect énergétique) sous un même intitulé — le module suit donc fidèlement cette structure plutôt que de scinder les deux champs en modules séparés. BCPST1 M.1 (cinématique vectorielle) et M.2 (lois de Newton, mouvement dans le champ de pesanteur formalisé) restent les codes de renvoi ; le frottement fluide (également au programme M.2) est explicitement exclu du périmètre, comme demandé.
    - id `pc-mecanique` (déjà présent en `status:'soon'`, titre mis à jour dans `modules-registry.js`), `physique-chimie/mecanique.html`. 6 fiches, 32 questions QCM (20+12), 6 applications numériques, carte mentale. Commit `5e151f0`.
27. **Bug de rendu corrigé : caractère Unicode de flèche combinée dans le texte brut du QCM** (2026-08-14), signalé par l'utilisateur via capture d'écran (glyphes cassés/tofu dans les options du QCM du module Mécanique, ex. "m·a⃗ = ΣF⃗"). Diagnostic : le caractère combinant U+20D7 (flèche au-dessus, utilisé pour noter un vecteur en texte simple façon "a⃗") n'est pas correctement composé par la police du site dans ce contexte — **contrairement à la même notation vectorielle écrite en KaTeX (`\vec{a}`) dans le Cours, qui s'affiche parfaitement**, puisque KaTeX dessine son propre glyphe plutôt que de compter sur la composition Unicode du navigateur. Les 45 occurrences du caractère dans les chaînes brutes (`q`, `options`, `hint` du QCM, labels de la carte mentale — jamais passées par `MathRender`) ont été retirées par script Python, sans reformulation nécessaire (le sens restait clair sans l'annotation vectorielle dans ces contextes). **Règle à appliquer systématiquement pour tout futur module à contenu vectoriel (mécanique, champs, forces...) : ne jamais utiliser U+20D7 en dehors d'une formule KaTeX.** Commit `78885e8`.
28. **Module Cinétique chimique construit** (2026-08-22), avec une demande explicite et précise de l'utilisateur : une fiche dédiée à l'analogie entre l'évolution temporelle d'un système chimique du premier ordre et la charge/décharge d'un condensateur (module déjà construit, décision #23), en particulier le lien entre constante de temps τ, temps de demi-réaction t½ et constante de vitesse k.
    - **Périmètre vérifié dans `Terminale PC.pdf` et l'annexe BCPST1 (code C.4)** : contrairement aux autres modules "Révisions de Terminale", la cinétique chimique est un contenu **entièrement nouveau en Terminale** (pas de notions préalables en Première sur ce sujet précis) — le bloc `bridge.from` a donc été adapté en conséquence (rappel qu'aucune notion de vitesse de réaction n'a été vue avant). BCPST1 C.4 va beaucoup plus loin (ordres 0/2, méthode différentielle/intégrale, loi d'Arrhenius, mécanismes avec pré-équilibre rapide, catalyse enzymatique Michaelis-Menten) — laissé en aperçu dans `bridge.to`, hors périmètre du module.
    - **Fiche 4, "Analogie avec la charge et la décharge d'un condensateur"** (la demande explicite) : établit que $\mathrm{d}[A]/\mathrm{d}t=-[A]/\tau$ (ordre 1, τ=1/k) a exactement la même forme que l'équation de la **décharge** du condensateur ($\mathrm{d}u_C/\mathrm{d}t=-u_C/\tau$, τ=RC) — **et non la charge**, dont l'équation comporte un second membre (E) sans équivalent dans une réaction d'ordre 1 qui ne fait que disparaître. Correspondance explicite $[A](t)\leftrightarrow u_C(t)$, $[A]_0\leftrightarrow E$, $k=1/\tau\leftrightarrow 1/(RC)$, et transposition directe des méthodes graphiques déjà enseignées dans le module Condensateur (tangente à l'origine, méthode des 37%) pour déterminer τ à partir d'une courbe $[A](t)$. Cette nuance charge/décharge (et pas l'inverse) fait l'objet d'une question de raisonnement dédiée (r7) pour s'assurer qu'elle n'est pas prise pour acquise.
    - id `pc-cinetique` (déjà présent en `status:'soon'`, `pages:"C.4"`), `physique-chimie/cinetique.html`. 5 fiches, 32 questions QCM (20+12), 6 applications numériques (dont 2 exploitant directement l'analogie RC), carte mentale. Commit `9483415`.
29. **Module Oxydants/réducteurs, demi-équations construit** (2026-08-22), titre du cahier des charges conservé tel quel (pas de renommage cette fois, contrairement à la mécanique).
    - **Périmètre vérifié dans `Première PC.pdf` et `Terminale PC.pdf`** : contrairement à la cinétique, l'oxydoréduction **est** amorcée en Première (oxydant, réducteur, couple, demi-équation électronique, équation bilan à partir de deux couples donnés — utilisée pour les titrages) ; la Terminale ajoute les piles (demi-piles, pont salin, réactions aux électrodes, capacité électrique Q=n(e⁻)×F, usure), le critère d'évolution spontanée appliqué aux piles, et les électrolyseurs (sens forcé). BCPST1 C.2.3 (nombre d'oxydation, potentiel d'électrode, relation de Nernst, diagrammes de prédominance, dismutation/médiamutation) laissé en aperçu dans `bridge.to`, hors périmètre.
    - Exemple guidé filé sur tout le module (fiche 2 puis application a5) : le dosage de Fe²⁺ par MnO₄⁻ (équation bilan MnO₄⁻+8H⁺+5Fe²⁺=Mn²⁺+4H₂O+5Fe³⁺), pour ancrer concrètement la méthode d'équilibrage d'une demi-équation puis de combinaison de deux demi-équations.
    - id `pc-oxydoreduction` (déjà présent en `status:'soon'`, `pages:"C.2"`), `physique-chimie/oxydoreduction.html`. 5 fiches, 32 questions QCM (20+12), 6 applications numériques (capacité électrique, coefficients stœchiométriques, titrage), carte mentale. Commit `ec612e2`.
30. **Module Acides et bases, Henderson-Hasselbalch construit** (2026-08-22), dernier module de la Phase 2 — **clôture les 9 modules PC prévus.**
    - **Point de vigilance important, propre à ce module** : le programme BCPST1 (C.2.2) précise explicitement, texte à l'appui, **"Aucune formule de calcul de pH n'est exigible"** — l'approche y reste volontairement graphique (diagrammes de prédominance/distribution). Le titre du module dans le cahier des charges/`modules-registry.js` mentionne pourtant explicitement "Henderson-Hasselbalch" (demande implicite de longue date, jamais retirée). **Choix assumé et documenté en toute transparence dans le cours** (fiche 6, badge "Pont physique-chimie") : la relation $\mathrm{pH}=\mathrm{p}K_A+\log([A^-]/[AH])$ est présentée comme un outil complémentaire utile, se déduisant simplement de $K_A$, tout en précisant explicitement au fil du texte qu'elle n'est pas exigée par le programme BCPST1 lui-même — **ne pas présenter cette relation comme une capacité exigible officielle dans un futur module**, elle reste un raccourci pédagogique assumé.
    - **Périmètre vérifié dans `Terminale PC.pdf` et l'annexe BCPST1 (C.2.2)** : comme la cinétique (décision #28), l'acide-base est un contenu entièrement nouveau en Terminale (aucune trace en `Première PC.pdf`) — `bridge.from` s'appuie donc sur les notions qualitatives de collège/seconde (échelle de pH, indicateurs colorés type chou rouge), pas sur un contenu Première formel.
    - id `pc-acide-base` (déjà présent en `status:'soon'`, `pages:"C.2"`), `physique-chimie/acide-base.html`. 6 fiches, 32 questions QCM (20+12), 6 applications numériques, carte mentale. Commit `c845822`.

## 3. Architecture technique (résumé)

```
index.html                        page d'accueil : jauge en strates + navigation par matière
assets/css/strates.css            design system unique "Strates" (cf. cahier des charges §6)
assets/js/storage.js              Storage.get/set — wrapper localStorage
assets/js/modules-registry.js     registre UNIQUE de tous les modules (dispo + "à venir"), toutes matières
assets/js/progress-gauge.js       rendu jauge globale + liste modules + filtre par matière (page d'accueil)
assets/js/module-page.js          orchestrateur générique d'une page module (onglets, état, persistance)
assets/js/qcm-engine.js           moteur QCM : rendu, score pondéré, diagnostic 4 paliers, mélange des options
assets/js/flashcards-engine.js    moteur flashcards : recto/verso, notation, mode "à revoir" (onglet 2 SVT)
assets/js/applications-engine.js  moteur applications numériques : réponse chiffrée, tolérance, correction pas à pas (onglet 2 PC, cf. décision #19)
assets/js/mindmap-engine.js       moteur carte mentale : construction libre + comparaison carte modèle (onglet 4, facultatif si mod.mindmapModel absent)
svt/chXX-....html                 une page HTML autonome par module SVT (chapitre du manuel)
svt/pX-....html                   module SVT "Première" sans manuel (mod.noManual, cf. décision #14)
physique-chimie/....html          modules PC — 9/9 construits (Phase 2 terminée) : boite-a-outils (décision #20),
                                   analyse-dimensionnelle (décision #19), chimie (décision #21),
                                   premier-principe (décision #22), condensateur (décision #23, schémas refaits #24-25),
                                   mecanique (décision #26, ex-"champ de pesanteur"), cinetique (décision #28,
                                   fiche d'analogie condensateur), oxydoreduction (décision #29), acide-base (décision #30)
maths/....html                    (à venir, Phase 3)
carnet-de-terrain/                4e type de module : observation de terrain, pas de score (cf. §5 et CARNET_DE_TERRAIN.md)
  ├── index.html                  sélecteur de site (Chenaillet / Lautaret)
  ├── chenaillet.html
  └── lautaret.html
assets/js/carnet-engine.js         moteur dédié au carnet de terrain, séparé de qcm-engine.js
assets/js/math-render.js           rendu LaTeX (KaTeX) — MathRender.render(container), cf. décision #13
assets/img/chXX/*.svg              schémas originaux utilisés comme illustrations QCM (cf. décision #7)
references/                       PDFs sources — GITIGNORÉ, jamais poussé sur GitHub
CAHIER_DES_CHARGES.md             brief initial, verbatim, stable
CARNET_DE_TERRAIN.md              spec du module carnet de terrain, verbatim, stable
SYNTHESE_SESSION.md               ce fichier
```

**Comment fonctionne une page module :** chaque fichier `svt/chXX-....html` définit un objet JS `MODULE` (données pures : fiches de cours, flashcards, questions QCM, carte mentale modèle) puis appelle `ModulePage.init(MODULE)`. Le contrat de données exact est documenté en commentaire de tête dans chaque fichier `*-engine.js`. Pour un exemple de référence complet, voir [`svt/ch06-datation-absolue.html`](svt/ch06-datation-absolue.html).

**Important pour Phase 2/3 (PC, Maths) :** le gabarit à 4 onglets change de contenu selon la matière (cf. cahier des charges §3.2 et §4.2) : PC remplace Flashcards par "Applications numériques" (réponse numérique + tolérance), Maths remplace QCM par "Entraînement calculatoire" et Flashcards par "Cartes-méthode", avec un vocabulaire technique/compréhension au lieu de connaissance/raisonnement. **Le volet PC est fait, stable et éprouvé sur les 9 modules de la Phase 2, désormais intégralement terminée** (cf. décision #19, `applications-engine.js` + extensions rétrocompatibles de `module-page.js`/`qcm-engine.js`) — réutilisable tel quel pour tout futur module PC (ex. approfondissements BCPST1), pas besoin de généraliser à nouveau. **Le volet Maths (Entraînement calculatoire, Cartes-méthode, vocabulaire technique/compréhension) n'est pas encore implémenté** — à traiter selon le même principe (détection de champ sur `MODULE`, pas de flag de matière explicite) quand le premier module Maths sera attaqué concrètement, pas avant. **La Phase 3 (Mathématiques) n'a pas démarré** : aucun fichier `maths/*.html`, aucune décision de scope prise avec l'utilisateur au-delà de ce qui figure déjà dans `CAHIER_DES_CHARGES.md` §4.

**Champ `fiche.images` (optionnel, ajouté en décision #23) :** une fiche de cours (`MODULE.fiches[i]`) peut désormais porter `images:[{src, alt, credit?}, ...]`, rendu par `module-page.js` (fonction `renderCours`) sous forme de `<figure class="q-figure">` après les puces de la fiche, dans l'ordre du tableau — même contrat que `question.image` du QCM (`credit` obligatoire pour toute image sous licence externe, omis pour un schéma original dessiné pour le site). Utilisé pour l'instant uniquement par `physique-chimie/condensateur.html` (schémas loi des nœuds/mailles et circuits RC). Extension vérifiée rétrocompatible : les modules sans ce champ (ex. `chimie.html`) s'affichent à l'identique.

## 4. Avancement — Phase 1 (SVT)

**Fait et testé dans le navigateur (rendu, QCM, flashcards, carte mentale, persistance) :**
- ✅ Ch.5 — La datation relative (module pilote, réintégré tel quel depuis le prototype `references/revisions-bcpst.html`)
- ✅ Ch.6 — La datation absolue (nouveau, contenu original : décroissance radioactive, système clos, couples Rb-Sr/K-Ar/U-Pb, isochrone, concordance/discordance — vérifié scientifiquement par connaissance générale, pas de source dédiée dans `references/` pour ce sujet précis)
- ✅ Ch.7 — Traces du passé mouvementé de la Terre (nouveau, contenu original : plis/failles/nappes de charriage, séquence ophiolitique, cycle de Wilson, subduction/obduction, reconstitution d'une chaîne de montagnes — vérifié scientifiquement par connaissance générale. Deux badges "🏔️ Vu sur le terrain" vers `carnet-de-terrain/chenaillet.html`, cf. décision #11)
- ✅ Ch.8 — Organisation des plantes à fleurs (nouveau, contenu original : appareil végétatif/reproducteur, phytomère, méristèmes et croissance primaire/secondaire, structure florale, double fécondation, adaptation architecturale au milieu. Un badge "🏔️ Vu sur le terrain" vers `carnet-de-terrain/lautaret.html` sur l'Unité 4. Illustrations : photo de cernes de croissance (Wikimedia CC BY-SA 2.5) + schéma SVG original de coupe de fleur (`assets/img/ch08/fleur-coupe.svg`))
- ✅ Ch.9 — La plante productrice de matière organique (nouveau, contenu original : photosynthèse — principe général, phase photochimique (photolyse de l'eau, ATP/NADPH,H+), phase chimique/cycle de Calvin (RuBisCO), facteurs limitants et bilan matière/énergie à l'échelle du cycle du carbone. Illustrations : photo de chloroplaste au microscope électronique (Wikimedia CC BY-SA 2.0) + schéma SVG original du couplage des deux phases (`assets/img/ch09/deux-phases.svg`))
- ✅ Ch.11 — La domestication des plantes (nouveau, contenu original : sélection artificielle sur variabilité génétique préexistante, syndrome de domestication, exemple maïs/téosinte (gène architectural tb1), sélection empirique vs sélection variétale raisonnée et agrobiodiversité. Illustrations : tableau comparatif SVG original ancêtre sauvage/plante domestiquée (`assets/img/ch11/syndrome-domestication.svg`) + photo comparative téosinte/maïs (Wikimedia, domaine public NSF))
- ✅ Ch.17 — Cellule musculaire, ATP (nouveau, contenu original — ouvre le thème "corps humain et santé" ; **complété le 2026-08-04 à 7 unités réelles** (p.422-447, cf. décision #18) : anatomie fonctionnelle du mouvement (tendons, paires antagonistes), fibre musculaire et sarcomère, théorie des filaments glissants (rôle de l'ATP et du Ca2+/tropomyosine), myopathies et matrice extracellulaire (dystrophine), glycolyse cytoplasmique puis devenir du pyruvate avec/sans dioxygène, les 3 voies de renouvellement de l'ATP (anaérobie alactique, anaérobie lactique, aérobie) et types de fibres/adaptation à l'entraînement. Illustrations : photo histologique de muscle strié (Wikimedia CC BY-SA 3.0) + 3 schémas SVG originaux (`assets/img/ch17/filaments-glissants.svg`, `muscles-antagonistes.svg`, `glycolyse-mitochondrie.svg`))
- ✅ Ch.18 — Contrôle des flux de glucose (nouveau, contenu original — clôt le thème "corps humain et santé" côté chapitres du manuel priorisés ; **complété le 2026-08-04 à 6 unités réelles** (p.450-473, cf. décision #18) : entrée du glucose dans la cellule musculaire (transporteur GLUT4, diffusion facilitée), origines intestinale/hépatique du glucose plasmatique, glycémie et homéostasie, pancréas endocrine (îlots de Langerhans, cellules β/α), effets antagonistes de l'insuline et du glucagon (glycogénogenèse vs glycogénolyse/néoglucogenèse hépatiques, lien explicite avec Ch.17 sur le glycogène musculaire non libérable), diabètes de type 1 et de type 2. Illustrations : photo d'îlot de Langerhans en microscopie confocale montrant cellules β (vert, insuline) et α (rouge, glucagon) (Wikimedia CC BY-SA 3.0, auteur Masur) + 2 schémas SVG originaux (`assets/img/ch18/regulation-glycemie.svg`, `glut4-translocation.svg`))
- ✅ p1 — Génétique de base (transmission, mutations, ADN) (nouveau, module "Première" **sans manuel** — `mod.noManual`, cf. décision #14. Contenu original : ADN/gène/allèle/caryotype, mitose vs méiose (brassage interchromosomique, fécondation), génotype→phénotype (transcription/traduction, influence de l'environnement), mutations ponctuelles (silencieuse/faux-sens/non-sens, germinale/somatique) — dernier paragraphe relié explicitement à Ch.11 déjà construit (sélection sur variabilité génétique). Illustrations : caryotype humain masculin réel (Wikimedia, National Human Genome Research Institute/NIH, domaine public) + schéma SVG original comparant mitose et méiose (`assets/img/p1/mitose-meiose.svg`))
- ✅ p2 — Géologie interne (dynamique de la Terre) (nouveau, module "Première" **sans manuel**. Contenu original : structure interne du globe (croûte/manteau/noyau, ondes sismiques), lithosphère/asthénosphère et tectonique des plaques (convection mantellique), les trois types de limites de plaques (divergente/convergente/transformante), séismes et volcans (volcanisme de dorsale/subduction/point chaud). Badge "🏔️ Vu sur le terrain" vers `carnet-de-terrain/chenaillet.html` sur l'Unité 3 (séquence ophiolitique et obduction, en écho direct à Ch.7 déjà construit — une question de raisonnement du QCM relie explicitement les deux). Illustrations : photo réelle de laves en coussins sous-marines à Hawaï (Wikimedia, NOAA/NURP, domaine public) + schéma SVG original combinant structure interne du globe et coupe des limites de plaques (`assets/img/p2/structure-plaques.svg`))
- ✅ Ch.1 — L'origine du phénotype des individus (bonus, nouveau, **6 unités réelles** — cf. décision #15, contenu original : clones cellulaires (stabilité mitotique vs innovation par mutation somatique/mosaïcisme), vocabulaire de génétique (locus, allèle, homo/hétérozygote, dominant/récessif), brassage méiotique inter- et intrachromosomique (crossing-over), analyse par arbre généalogique en génétique humaine, accidents de la méiose (non-disjonction, trisomie, crossing-over inégal). Relié explicitement au module p1 et à Ch.11. Illustrations : schéma SVG original du crossing-over (`assets/img/ch01/crossing-over.svg`) + caryotype trisomique 21 réel (Wikimedia, NHGRI/NIH, domaine public))
- ✅ Ch.12 — Le climat au Cénozoïque (bonus tertiaire, nouveau, **6 unités réelles**, contenu original : archives instrumentales (150 ans), Holocène et proxies climatiques, l'âge des glaces (carottes de glace, isotopes de l'oxygène, corrélation CO2/température), cycles de Milankovitch (excentricité/obliquité/précession, rétroactions positives), tendance de refroidissement du Cénozoïque (foraminifères benthiques, optimum de l'Éocène), rôle de la tectonique des plaques (passage de Drake, érosion himalayenne). Relié à Ch.6, Ch.7 et p2. Badge "🏔️ Vu sur le terrain" vers `carnet-de-terrain/lautaret.html` (point laut-06, glaciers de la Meije) sur l'Unité 1. Illustration : photo réelle d'un segment de carotte de glace polaire (Wikimedia, NASA, domaine public))
- ✅ Ch.14 — Le changement climatique actuel : s'informer et agir (bonus tertiaire, nouveau, **6 unités réelles**, contenu original : GIEC et modélisation climatique (scénarios, attribution anthropique), conséquences sur les écosystèmes (migration, phénologie, acidification des océans), sur les agrosystèmes, sur les humains (vagues de chaleur, niveau marin), atténuation (réduction des émissions, stockage du carbone) et adaptation (stratégies locales, non universelles). Clôt la feuille de route SVT complète. Badge "🏔️ Vu sur le terrain" vers `carnet-de-terrain/lautaret.html` (point laut-05, suivi phénologique par la station de recherche) sur l'Unité 2. Illustration : photo réelle de corail blanchi (Wikimedia, Oregon State University, CC BY-SA 2.0))

**Phase 1 SVT intégralement terminée — 13/13 modules de la feuille de route §2/§4 construits, testés et en ligne.** Rien à faire côté SVT sauf demande explicite de l'utilisateur (ex. Ch.4, jamais dans la feuille de route officielle — cf. §5).

Chaque nouvel id de module doit être ajouté à `assets/js/modules-registry.js` (passer `status` de `'soon'` à `'available'` et renseigner `href`) en plus de la création du fichier HTML — sinon il n'apparaît pas comme disponible sur la page d'accueil.

**Phase 2 Physique-Chimie intégralement terminée (2026-08-22) : 9/9 modules construits, testés et en ligne** — Boîte à outils, Analyse dimensionnelle, Chimie, Premier principe, Condensateur, Mécanique (mouvement en champ uniforme), Cinétique chimique, Oxydoréduction, Acides et bases (cf. décisions #19-#30). **Prochaine étape à définir avec l'utilisateur** : Phase 3 Mathématiques (jamais démarrée, cf. `CAHIER_DES_CHARGES.md` §4) ou tout autre chantier au choix de l'utilisateur — ne pas décider seul. GitHub Pages est actif depuis la décision #4.

## 5. Carnet de terrain — fait, reste des finitions

L'idée d'"Observations" évoquée en cours de session a été précisée par l'utilisateur dans un document de spec complet ([`CARNET_DE_TERRAIN.md`](CARNET_DE_TERRAIN.md)) et **implémentée le 2026-08-03** (cf. décision #9). Deux sites : Le Chenaillet (8 points, géologie, prolonge Ch.7) et le Jardin du Lautaret (9 points, botanique alpine, prolonge Ch.8/Ch.12/Ch.14).

**Le Chenaillet transformé en chasse au trésor géologique (2026-08-04)**, sur demande explicite de l'utilisateur — première itération : habillage narratif (mission, indices collectés au fil des énigmes, trésor final) au-dessus du même principe fondateur du carnet (pas de score, pas de correction binaire), implémenté comme mode opt-in `SITE.treasureHunt: true` dans `carnet-engine.js`. Point de correction arrivé en cours de tâche : une première version verrouillait les énigmes séquentiellement ; l'utilisateur a signalé l'absence de connexion internet sur le terrain et demandé que toutes les étapes restent accessibles librement, avec une validation pensée pour le retour de la randonnée — le verrouillage a été entièrement retiré. **Point à retenir pour tout futur module de terrain ou toute fonctionnalité utilisée en extérieur : ne jamais faire dépendre l'accès à un contenu déjà chargé d'une séquence de validation, l'usage réel se fait souvent sans réseau.**

**Le Chenaillet remplacé par un scénario entièrement nouveau, déposé par l'utilisateur (2026-08-04)** — évolution majeure qui rend la première itération ci-dessus obsolète pour ce site (conservée ci-dessus pour l'historique, non pour la reproduire). L'utilisateur a déposé un fichier `chenaillet_alt.html` complet et autonome, implémenté tel quel à la place de `carnet-de-terrain/chenaillet.html` (le fichier déposé a ensuite été supprimé, son contenu étant désormais la version canonique) :
    - **Nouveau paradigme, assumé et distinct du principe fondateur du carnet** (cf. `CARNET_DE_TERRAIN.md` §1.3, "jamais une correction binaire") : 6 stations de terrain, chacune avec une mission d'observation libre (notes textarea, non corrigées) **suivie d'une énigme scientifique à choix (radio ou checkbox) avec une vraie correction binaire**, 3 niveaux d'indices progressifs, et un fragment-lettre remis uniquement en cas de bonne réponse. Les 6 fragments se décodent ensuite dans un puzzle de réordonnancement chronologique (glisser via boutons ←/→) qui révèle un mot final ("LENTE", caractérisant le type de dorsale océanique à l'origine du massif), avec une grille de preuves et un onglet Correction complet (observation/réponse/raisonnement/limites par station + deux `<details>` d'approfondissement et sources Planet-Terre ENS Lyon citées explicitement). **Ce changement de paradigme est une demande explicite de l'utilisateur, pas une initiative — ne pas le généraliser à Lautaret ou à un futur site sans consigne équivalente.**
    - **Page entièrement autonome** : ne charge ni `carnet-engine.js`, ni `storage.js`, ni `strates.css` — son propre `<script>` gère l'état (radios/checkbox, indices affichés, fragments récoltés, ordre du décodeur) via `localStorage` en accès synchrone direct sous la clé `chenaillet-alt-v1` (pas le wrapper asynchrone `Storage.get/set` utilisé partout ailleurs sur le site). Conséquence directe : **`carnet-engine.js` et les classes CSS `.treasure-*`/`.carnet-point-final` ajoutées pour la première itération (ci-dessus) sont redevenues du code mort** puisque `lautaret.html` n'a jamais activé ce mode — **entièrement retirés** (fichiers restaurés à leur état d'avant la première itération, sans aucune régression sur `lautaret.html`, vérifié dans le navigateur).
    - **Restylé pour correspondre exactement à l'identité visuelle Strates**, sur demande explicite de l'utilisateur après un premier passage qui avait conservé la palette/les polices propres au fichier déposé (vert forêt/teal, Georgia serif, dégradés et flou décoratifs). Le fichier garde son `<style>` interne autonome (pas de dépendance à `strates.css`, cohérent avec son indépendance déjà actée), mais toutes les valeurs de couleur ont été remappées sur la palette Strates (rust `#A6512B`/`#7E3A1D`, moss `#5F6F42`, ochre `#C89B3C`, parchemin `#F4EEDF`/`#EAE1CB`/`#FBF8F0`, encre `#262319`/`#524c3e`) et les polices sur Fraunces (titres) / Inter (corps) / IBM Plex Mono (petites étiquettes majuscules type "eyebrow", "kicker", rangs de carte) — même Google Fonts CDN que le reste du site. Rayon de bordure aligné sur `var(--radius)` du site (14px), flou d'arrière-plan et forme décorative du hero retirés (le reste du site n'utilise jamais de `backdrop-filter` ni de formes abstraites). **Toute la structure/logique JS est restée strictement inchangée** — seul le `<head>`/`<style>` a été réécrit ; à vérifier visuellement si une future session retouche ce fichier, car il n'hérite d'aucune règle de `strates.css`, donc toute nouvelle classe ajoutée ici doit être stylée localement dans son propre `<style>`.
    - Un lien `← Retour au carnet de terrain` (style inline, cohérent avec `var(--forest)`) a été ajouté en tête, absent du fichier déposé — sans ce lien la page n'offrait aucune navigation retour vers `index.html`.
    - `carnet-de-terrain/index.html` mis à jour (texte d'intro et fiche du Chenaillet) car l'ancien texte ("Pas de score, pas de bonne réponse ici") était devenu inexact pour ce site précis — désormais formulé pour distinguer explicitement les deux expériences (Lautaret : carnet libre sans score ; Chenaillet : enquête avec énigmes et correction).
    - **Testé intégralement dans le navigateur** : les 6 stations (réponse correcte → fragment + feedback "ok" ; réponse incorrecte → feedback "à reprendre" sans fragment), le décodeur (réordonnancement par boutons, réponse "LENTE" révélée avec la grille de preuves une fois l'ordre correct), l'onglet Correction (6 sections + 2 blocs `<details>`), le bouton de réinitialisation (confirmation puis `localStorage` vidé), aucune régression sur `lautaret.html` ni sur `carnet-de-terrain/index.html`, aucune erreur console à aucune étape.

**Reste à faire**, repris du §5 de `CARNET_DE_TERRAIN.md` (rien de bloquant, mais à ne pas oublier) :
1. Vérifier avec l'utilisateur l'itinéraire précis du Chenaillet (départ Cervières ou Montgenèvre) et réordonner les 6 stations si besoin — depuis le 2026-08-04, `chenaillet.html` est un fichier autonome (cf. ci-dessus) : l'ordre des stations est l'ordre du tableau `stations` dans son `<script>` (ids `mantle, gabbro, pillow, radiolarite, alps, model`), plus `defaultState.decoderOrder` (l'ordre mélangé initial du décodeur, à ne pas confondre avec l'ordre réel des stations).
2. Vérifier les horaires d'ouverture du Jardin du Lautaret au moment du séjour ; si fermé, laut-05 et une partie de laut-06 ne seront pas utilisables tels quels.
3. **Badges de renvoi "🏔️ Vu sur le terrain" : tous posés, aucun restant dans la feuille de route officielle.** Fait pour Ch.7 (Chenaillet, 2 badges), Ch.8 (Lautaret, décision #11), p2 (Chenaillet, Unité 3), Ch.12 (Lautaret point laut-06 « glaciers de la Meije », Unité 1) et Ch.14 (Lautaret point laut-05 « suivi phénologique », Unité 2) — tous posés le 2026-08-04 sauf Ch.7/Ch.8. Seul Ch.4 (hors feuille de route officielle, jamais construit) resterait à faire si l'utilisateur le demande un jour. Réutiliser le champ `fiche.terrainBadge:{href,label}`, déjà implémenté dans `module-page.js` — ne pas réinventer le mécanisme.
4. Les tags `SVT-Ch4/Ch7/Ch8-U1/Ch12/Ch14` dans les données des points du carnet sont désormais tous exploités par un badge, sauf `SVT-Ch4` (Ch.4 hors plan). Un même point du carnet peut être référencé par deux modules différents sous deux angles différents (ex. laut-06 « glaciers de la Meije » : Ch.12 U1 l'utilise comme archive climatique instrumentale, il est aussi tagué Ch.14 mais c'est laut-05 qui a été choisi comme badge Ch.14 pour éviter la redondance — laut-06 reste disponible si un futur module veut l'exploiter sous cet angle).

## 6. Conventions et consignes utiles pour la suite

- **Droit d'auteur** : ne jamais recopier le texte du manuel Belin Éducation ni d'autres sources protégées ; renvois de page en index uniquement (cahier des charges §0.1).
- **Ton des diagnostics** : toujours encourageant, jamais culpabilisant (§0.2) — les 4 paliers déjà rédigés dans `qcm-engine.js` (`buildDiagnostic`) servent de modèle de ton à reproduire pour les futurs modules.
- **Articulation Première → Terminale → BCPST1** : toujours présente en tête de module (bloc "Déjà vu / En BCPST1", champ `MODULE.bridge` dans le contrat de données).
- **Carte mentale** : jamais de modèle pré-rempli affiché par défaut, l'élève construit d'abord de mémoire (déjà respecté par `mindmap-engine.js`, ne pas changer ce comportement).
- **QCM** : ne pas se soucier manuellement de la position de la bonne réponse dans les données (`correct: <index>`) — le moteur mélange l'affichage automatiquement (cf. décision #5). Continuer de viser ≥10 questions connaissance + ≥5 raisonnement avec indice de méthode (jamais la réponse).
- **Actions sensibles** : avant de committer/pousser sur GitHub, ou de changer un réglage de dépôt (comme activer Pages), demander confirmation — sauf instruction déjà donnée explicitement en session (ex. décision #4 ci-dessus, qui autorise l'activation de Pages *à la fin de la Phase 1*, sans redemander à ce moment précis).
- **`references/`** ne doit jamais être poussé sur GitHub (gitignoré) — vérifier `git status` avant tout commit si des fichiers y ont été ajoutés/modifiés.
- **Tester dans le navigateur** avant de considérer un module terminé : ouvrir le fichier, tester les 4 onglets, vérifier l'absence d'erreur console, vérifier que le score QCM se calcule juste, puis vider `localStorage` (données de test) avant de committer.
- **Carnet de terrain** : ne jamais lui ajouter de score ni de correction automatique — c'est le principe fondateur de ce type de module (cf. §5, `CARNET_DE_TERRAIN.md` §1.3). Ne pas le fusionner avec `modules-registry.js`/`progress-gauge.js` (registre des modules notés) : il vit à part, lié depuis `index.html` par une simple carte de navigation.
- **Répétition espacée / autoexplication (cf. décision #17)** : mécanismes déjà implémentés au niveau des moteurs partagés, valables pour tous les modules sans rien ajouter dans les fichiers `svt/*.html` — ne pas réinventer ni dupliquer dans un futur module. Si Phase 2/3 (PC, Maths) ajoute un nouvel onglet (Applications numériques, Entraînement calculatoire), vérifier d'abord si la même logique de planification par date peut s'y brancher plutôt que d'en écrire une nouvelle.
- **Notation vectorielle en texte brut (cf. décision #27)** : ne jamais utiliser le caractère Unicode combinant U+20D7 (`⃗`) dans une chaîne destinée à s'afficher telle quelle (QCM `q`/`options`/`hint`, labels de carte mentale) — il produit des glyphes cassés hors contexte KaTeX. Pour un vecteur dans le Cours, utiliser `\vec{...}` en KaTeX (`$\vec{a}$`), qui fonctionne parfaitement ; pour un vecteur en texte brut, écrire simplement le nom de la grandeur sans annotation (`a`, `F`, `v0`).
- **Avant de redessiner un schéma fourni par l'utilisateur en PDF (cf. décisions #24/#25)** : si le PDF est généré depuis LaTeX/circuitikz et que le `.tex` source est disponible, lire directement les coordonnées dans le `.tex` (bien plus fiable). Sinon, extraire le SVG vectoriel exact via `pdftocairo -svg` (poppler, `brew install poppler` si absent — peut nécessiter `brew unlink xpdf` en cas de conflit, réversible) puis décoder les `<path>`/`<text>` à la main plutôt que de redessiner à l'œil.

## 7. État du dépôt au moment de la rédaction de ce fichier

- Dépôt distant : [github.com/fvandenbrouck/BCPST](https://github.com/fvandenbrouck/BCPST) (public), branche `main` trackée.
- **GitHub Pages actif : https://fvandenbrouck.github.io/BCPST/** (activé le 2026-08-03, cf. décision #4/#8).
- Commits poussés jusqu'ici (du plus ancien au plus récent, résumé complet jusqu'à la fin de la Phase 1 SVT puis détail de la Phase 2) : initialisation (Ch.5/Ch.6 + moteur), fix de mélange des QCM + doc de session, correction éditeur Belin + illustrations QCM, module carnet de terrain, prompt de reprise Phase 1 SVT, mise à jour cahier des charges (pagination confirmée + Ch.12/Ch.14 bonus tertiaire), Ch.7 (contenu + badges terrain + illustrations), patch Ch.6 (fiche Zoom isochrone, champ `fiche.badge`), rendu LaTeX (KaTeX + formules Ch.6), Ch.8, Ch.9, Ch.11, Ch.17, Ch.18, modules p1 + p2 (`mod.noManual`, décision #14), Ch.1, Ch.12, Ch.14 (clôt la Phase 1 SVT 13/13), répétition espacée + autoexplication + bandeau de révision (décision #17), Ch.17 étendu à 7 unités + Ch.18 à 6 unités (décision #18), mise à jour de synthèse, ouverture de la Phase 2 avec Analyse dimensionnelle + gabarit PC (décision #19), mise à jour de synthèse, Boîte à outils (décision #20), rewrite de `chenaillet.html` (chasse au trésor), **module Chimie** (décision #21, `d9272c7`), **module Premier principe** (décision #22, `59ca958`) + 5 commits d'édition web directe (`b385430`…`14e5aa6`) + correctif backslash KaTeX (`179febd`), **module Condensateur** (décision #23, `63bc1d5`) + `933b10a` "Restart GitHub Pages deployment", mise à jour de synthèse (`adcd222`, décisions #21-23), **schémas Condensateur redessinés d'après `RC.pdf`** (décision #24, `51a9f7f`), **5 questions QCM loi des nœuds sur nouveaux schémas** (décision #25, `7fb61ee`), **module Mécanique / mouvement en champ uniforme** (décision #26, `5e151f0`), **correctif flèches vectorielles Unicode** (décision #27, `78885e8`), **module Cinétique chimique** (décision #28, `9483415`), **module Oxydoréduction** (décision #29, `ec612e2`), **module Acides et bases** (décision #30, `c845822`). **Dernier commit poussé : `c845822`**, déploiement GitHub Pages confirmé `"state":"success"` sur ce commit. `git status` est clean à la fin de cette session (seul `SYNTHESE_SESSION.md` était en cours de modification, désormais commité). Si un nouveau fil de discussion trouve `git log --oneline -1` différent de `c845822`, c'est qu'un autre chantier a été fait depuis — se fier à `git log`, pas à ce texte, pour l'état exact.
- **Aucun point bloquant ouvert au moment de la rédaction.** La Phase 2 (Physique-Chimie) est intégralement terminée (9/9 modules, cf. §0 et décisions #19-#30). La prochaine étape est à définir avec l'utilisateur — ne pas supposer qu'il s'agit de la Phase 3 Mathématiques sans confirmation.
- ⚠️ **Rappel important, observé plusieurs fois en session** : après un `git push`, vérifier que le site public reflète bien le changement avant de répondre à l'utilisateur — ne pas se contenter du push local. **Méthode fiable (mise à jour 2026-08-04, cf. décision #16 — l'ancienne méthode via `/pages/builds` s'est montrée peu fiable, ne plus l'utiliser) :**
  ```bash
  gh api repos/fvandenbrouck/BCPST/deployments --jq '.[0]'   # vérifier que .sha correspond au commit qu'on vient de pousser
  gh api repos/fvandenbrouck/BCPST/deployments/<id>/statuses --jq '.[0] | {state, environment_url}'   # state doit valoir "success"
  ```
  Le déploiement apparaît dans `/deployments` en général en quelques secondes après le push (pas besoin de longue boucle d'attente comme avec l'ancienne méthode), mais peut prendre jusqu'à 20-30s pour passer de `queued`/`in_progress` à `success` — sondable via Bash en arrière-plan (`run_in_background: true`) si besoin. Vérifier aussi visuellement une page modifiée sur https://fvandenbrouck.github.io/BCPST/ pour confirmation finale.
  Si l'utilisateur signale ne "rien voir" alors que git/Pages confirment que c'est en ligne, c'est presque toujours un cache navigateur côté utilisateur (déjà arrivé deux fois : carnet de terrain, puis Ch.9) — lui suggérer un rechargement forcé (Cmd+Maj+R) plutôt que de re-committer inutilement.

---

## 8. Module Thermodynamique (Physique-Chimie) — ajouté le 2026-11-24

Nouvelle sous-application autonome **`physique-chimie/thermo/`**, construite sur le modèle exact des modules `physique-chimie/ir/` et `physique-chimie/rmn/` (page unique, routeur à hash, `storage.js` dédié, `tests/index.html`), mais **sans** moteur de diagnostic/maîtrise (`grading-engine.js`/`mastery-engine.js`) : ce module est fait de quatre **ateliers de simulation** (prédire/observer/expliquer), pas de QCM notés. Programme BCPST1 thème E (codes E.1, E.2).

**Consigne de vocabulaire appliquée dans tout le module** (et à respecter pour tout futur contenu PC) : le mot « chaleur » est banni, remplacé systématiquement par « transfert thermique », y compris dans le titre de l'application lui-même (« Thermodynamique : travail, transfert thermique et bilans »). Le symbole `Q` reste `Q`.

**Architecture** (cf. [`physique-chimie/thermo/README.md`](physique-chimie/thermo/README.md) pour le détail) :
- `js/physics.js` : toutes les fonctions pures de thermodynamique (isotherme, évolutions brutales monobares avec Q imposé ou thermostat, segments quasi-statiques isobare/isochore/adiabatique réversible avec loi de Laplace « formule fournie, jamais démontrée », Joule-Gay-Lussac, chemin libre par sommation de trapèzes). `tests/index.html` fait passer au vert les 13 cas numériques chiffrés imposés (détente isotherme, détentes/compressions brutales, chauffages iso-P/iso-V, segments adiabatiques A→C et A→D avec vérification numérique −∫PdV ≈ CvΔT, cohérence ΔU=W+Q) + les tests du composant vidéos (79 tests au total, tous verts).
- `js/clapeyron.js` : diagramme de Clapeyron en SVG responsive, générique (points, segments, courbes, rectangle d'aire, droite P=Pa), réutilisé par les ateliers 1 et 2.
- `js/videos.js` + `data/videos.js` : composant « Vidéo associée » et page `#/videos`, mêmes règles que spécifiées (bouton `aria-disabled` si `url:null`, jamais de `href="#"`). **`data/videos.js` est le seul fichier à modifier pour renseigner un lien** (5 vidéos prévues, toutes `url:null` pour l'instant).
- Un atelier = un fichier `js/atelier-N.js` enregistré dans `window.ThermoAteliers`, avec une fonction `render(body, ctx)` ; l'atelier 4 (seul à avoir une boucle d'animation `requestAnimationFrame`) retourne une fonction `destroy()` que `app.js` appelle avant de changer de page, pour éviter toute double boucle (vérifié dans le navigateur après plusieurs allers-retours).

**Les 4 ateliers, un commit par atelier** (comme demandé) :
1. **Piston, gaz et chemins** : état initial réglable, choix du gaz (mono/diatomique), évolution brutale (Q imposé ou thermostat à T0) ou quasi-statique (isotherme/isobare/isochore/adiabatique réversible), bilan écrit en LaTeX, prédiction avant simulation avec retour encourageant.
2. **Tracer son chemin de A à B** : cinq chemins quasi-statiques prédéfinis (dont deux avec état intermédiaire C/D et vérification numérique du travail adiabatique) + un chemin libre tracé à main levée (pointer events, calcul par trapèzes), tableau comparatif cumulatif démontrant que W et Q dépendent du chemin mais ΔU jamais.
3. **Frontières et bilan** : explorateur système (gaz seul / gaz+piston / gaz+piston+résistance) avec propriétés de frontière togglables (mobile/diatherme/perméable/conducteur), classification isolé/fermé/ouvert et forme dynamique du premier principe, puis 3 exercices guidés corrigés (piston bloqué ; piston libre sous P0 ; Joule-Gay-Lussac).
4. **Gaz microscopique** : simulation 2D qualitative (canvas, ~150 disques durs, collisions élastiques), curseurs agitation/volume, pression mesurée par les chocs comparée à la tendance P∝T/V, option d'interaction attractive simplifiée (Lennard-Jones). Explicitement annoncé comme qualitatif (modèle 2D).

**Intégration au site** : enregistré dans `assets/js/modules-registry.js` (id `pc-thermo`, accent ocre, section « Chimie — RMN/IR » renommée implicitement en restant dans la liste PC) ; un paragraphe de lien a été ajouté en fin de [`physique-chimie/premier-principe.html`](physique-chimie/premier-principe.html) vers le nouveau module (sans dupliquer son contenu : le module Thermo *prolonge* la révision de Terminale, il ne la refait pas).

**Pour ajouter un lien de vidéo plus tard** : ouvrir `physique-chimie/thermo/data/videos.js`, remplacer un `url: null` par l'adresse YouTube, enregistrer, committer et pousser — `tests/index.html` échoue si l'adresse n'est pas valide (doit commencer par `https://www.youtube.com/` ou `https://youtu.be/`).

## 9. Atelier 0 du module Thermodynamique — ajouté le 2026-11-26

Nouvel atelier **« Découvrir la loi des gaz parfaits »**, inséré en premier
dans la navigation (avant l'atelier 1, qui utilise déjà PV = nRT sans
l'avoir introduite). Programme BCPST1 thème E.

**Simulation** (`js/atelier-0.js`) : disques durs en collision élastique les
uns avec les autres (même modèle que l'atelier 4) et avec les parois, dont
un piston positionné directement par un curseur Volume/N. Pas de mode
« piston libre » / pression extérieure imposée — première version qui
l'incluait (piston à dynamique newtonienne pilotée par Pa) abandonnée en
session après un bogue de mesure difficile à stabiliser ; le piston unique
à curseur direct est plus simple et pédagogiquement suffisant (la loi de
Charles s'explore en cherchant soi-même un réglage (V/N, T) qui conserve la
pression mesurée). Thermostat rééchelonnant ⟨v²⟩ vers 2T à chaque image
(équipartition 2D, k_B = 1, unités choisies pour que R = 1) : théorie
cinétique exacte P·A = N·T, sans facteur ad hoc, valable que les particules
interagissent ou non (seul le flux aux parois compte).

*Ajout du 2026-11-26 (suite) : les particules étaient initialement **sans
interaction**, sur le modèle « seulement des rebonds élastiques sur les
parois ». Problème relevé par l'utilisateur : le thermostat ne fait que
rééchelonner globalement les vitesses, il ne reforme jamais leur
distribution — sans collisions entre particules, la forme figée à
l'initialisation (non maxwellienne) restait telle quelle indéfiniment,
juste mise à l'échelle. Passage aux disques durs (collisions
particule-particule copiées de l'atelier 4) : l'échange d'énergie entre
particules thermalise réellement l'ensemble vers une vraie distribution de
Maxwell-Boltzmann (confirmé visuellement : l'histogramme a maintenant une
vraie forme de cloche asymétrique), sans rien changer à la vérification
P = NT/A ni à la performance (toujours 60 fps mesurés, O(N²) à N=150 comme
l'atelier 4).*

**Affichages** : histogramme des vitesses (composant `js/speed-histogram.js`
extrait de l'atelier 4 pour être partagé entre les deux, au lieu d'être
dupliqué) ; jauge verticale de la force sur le piston — pas un graphe
défilant —, qui fluctue choc par choc autour d'un repère fixe : la force
**attendue par la loi des gaz parfaits** (N·T/A, calculée directement, pas
une moyenne glissante des chocs mesurés) ; diagramme de Clapeyron
(`clapeyron.js`, réutilisé) avec plusieurs isothermes tracées en
arrière-plan (simples hyperboles, sans afficher leur équation) et un point
d'état qui utilise, lui aussi, directement la pression **attendue** par la
loi des gaz parfaits plutôt que la mesure bruitée par les chocs — il ne
fluctue donc jamais ; vérification
$P\cdot(V/N)/(RT) \approx 1$ aux fluctuations statistiques près (~1/√150 ≈
8 %), en écrivant explicitement $R$ plutôt que de le laisser disparaître
dans les unités choisies (R = 1 ici, jugé trompeur pour une élève qui
découvre la loi — le texte affiché à l'écran ne mentionne donc jamais
« R = 1 », seulement que la quantité reste proche de 1).

**Quizz** (6 questions) : réutilise la mécanique socratique d'IR/RMN —
`js/grading-engine.js` et `js/ui-components.js` copiés tels quels depuis
`ir/js/` (même convention de duplication que le reste du site), questions
dans `data/quiz-gaz-parfait.js`.

**Corrections apportées en cours de route à `js/clapeyron.js`** (partagé,
donc avec effet sur les ateliers 0/1/2) : `padB` 30→40 et repositionnement
du label d'unité de l'axe V, qui chevauchait la graduation la plus à droite
quand celle-ci faisait 4 caractères (ex. « 12.0 »).

**Tests** : `tests/index.html` passe à **114/114** (35 nouveaux tests sur le
quizz — identifiants uniques, bornes de l'index `correct`, vérification via
`GradingEngine` que la bonne réponse est notée correcte et qu'une mauvaise
réponse ne l'est pas).

## 10. Atelier 5 du module Thermodynamique — ajouté le 2026-11-26

Nouvel atelier **« D'où vient l'énergie interne ? »**, ajouté en dernière
position de la navigation. Né d'une discussion exploratoire avec
l'utilisateur sur comment illustrer la partie du programme BCPST1 sur
l'énergie interne : deux pistes envisagées (une microscopique/cinétique,
une calorimétrique à l'air libre), l'utilisateur a fait remarquer que la
calorimétrie usuelle se fait au contact de l'atmosphère (P_a imposée), donc
c'est l'enthalpie qui intervient (ΔH = Q), pas l'énergie interne — la
seconde piste a donc été abandonnée (trop proche d'une redite de ΔH = Q déjà
couverte ailleurs) au profit d'un atelier unique combinant l'approche
microscopique **et** une calorimétrie isochore (volume fixé, donc ΔU = Q
y est bien licite), pour que la distinction ΔU = Q / ΔH = Q reste le fil
rouge de l'atelier plutôt qu'un pré-requis implicite.

**Contenu** (`js/atelier-5.js`) : ouvre la boîte noire U des ateliers 1 à 4
— $U = \sum_i \frac12 m v_i^2$, mesurée directement en sommant l'énergie
cinétique des particules (disques durs, mêmes collisions élastiques que les
ateliers 0 et 4). Trois simulations indépendantes (100 particules chacune),
qui donnent chacune un rôle différent à T :

1. *Compression à T fixée* — thermostat actif (⟨v²⟩ = 2T à chaque image,
   comme l'atelier 0) : T est un réglage. Vérifie que U mesurée = N·T quel
   que soit le volume.
2. *Détente de Joule–Gay-Lussac* — **aucun thermostat** : T devient une
   grandeur mesurée, pas un réglage. Une cloison fixe (pas un piston —
   aucun travail à son retrait) sépare le gaz du vide ; l'enceinte reste
   isolée. U mesurée juste avant/après l'ouverture confirme ΔU = 0 au
   dix-millième près (vérifié en session : 170,18 → 170,18, ΔU = +0,000).
3. *Chauffage isochore (calorimétrie)* — **aucun thermostat** non plus,
   enceinte rigide sans piston (W = 0 par construction). Un transfert
   thermique Q connu est injecté par paliers (bouton, +20 u.a. par clic) et
   ΔT est mesurée sur l'ensemble réel des particules, d'où
   $C_v^{mesuré} = Q/(N\Delta T)$ — vérifié en session : après 5 clics
   (Q = 100,0), ΔT mesurée = +1,00, $C_v^{mesuré}$ = 1,00, exactement la
   valeur théorique 2D. Le texte souligne explicitement que c'est le
   caractère isochore (W = 0) qui légitime ΔU = Q ici, par contraste avec
   une calorimétrie à l'air libre (P fixée, ΔH = Q) — la distinction au
   cœur de la discussion de conception est reprise comme question de
   quizz (`ei-q4`).

Le texte fait explicitement le pont entre l'équipartition 2D du simulateur
(U = N k_B T, 2 degrés de liberté de translation) et le résultat 3D du
programme (C_v = 3R/2 pour un monoatomique, déjà utilisé dans les
ateliers 1 à 3), plutôt que de laisser cette différence 2D/3D implicite.

**Quizz** (6 questions, `data/quiz-energie-interne.js`) : U(T) seule pour un
gaz parfait ; W = Q = 0 en détente de Joule–Gay-Lussac ; calcul numérique
ΔT = Q/C_v ; pourquoi ΔU = Q ici et pas ΔH = Q (cf. ci-dessus) ; pont
2D→3D sur C_v ; et un rappel que W et Q peuvent être individuellement
non nuls même quand leur somme (ΔU) est nulle (compression isotherme).

**Tests** : `tests/index.html` passe à **149/149** (35 nouveaux tests sur le
quizz de l'atelier 5, même structure que ceux de l'atelier 0).

**Performance** : mesure de fps par `requestAnimationFrame` faussée par le
fait que l'onglet n'était pas au premier plan dans le panneau de prévisualisation
(throttling du navigateur, ~1-2 fps mesurés). Vérifié autrement : un
benchmark synchrone direct du coût O(N²) des trois boucles de collisions
combinées (3×100 particules) donne environ 0,02 ms par image combinée, très
loin du budget de 16,7 ms pour 60 fps — aucun problème de performance réel.

*Ajout du 2026-11-26 (suite) : retour utilisateur après une première
relecture. Trois changements dans `js/atelier-5.js` : (1) simulation 1, les
barres « U mesurée / U attendue » deviennent « U mesurée / T mesurée »
(fonction `updateUTBars` partagée avec la simulation 3) ; (2) simulation 3,
remplacement complet du modèle d'injection instantanée par clic (« +Q ») par
un dispositif à puissance constante (`POWER_PER_FRAME`) que l'élève
démarre/arrête lui-même (`toggleRun3`), ce qui fixe la durée du cycle et
donc Q = puissance × durée ; une résistance en zigzag (`drawResistor`) est
dessinée au centre de l'enceinte, colorée seulement pendant le transfert
(rouge chauffage / bleu refroidissement, noire = fond sinon) ; (3)
l'affichage ponctuel de $C_v^{mesuré}$ (jugé par l'utilisateur comme n'ayant
pas de sens à l'instant présent) est remplacé par un graphe Q en fonction de
ΔT (`drawGraph3`, axes à échelle fixe comme partout ailleurs dans ce
module) où chaque cycle démarrer→arrêter ajoute un point ; une droite
pointillée Q = N·ΔT (théorique) sert de référence visuelle — c'est
l'alignement des points sur cette droite, pas un nombre isolé, qui constitue
la mesure de $C_v$. L'historique des points (`STATE.atelier5.sim3Points`)
est désormais persisté (contrairement aux particules, toujours
réinitialisées à chaque montage) : un piège initial — appeler la même
fonction `initSim3()` au montage ET au clic sur « Réinitialiser » — aurait
effacé le graphe à chaque ouverture de l'atelier ; corrigé en séparant
`resetParticles3()` (montage, ne touche pas à l'historique) de `initSim3()`
(bouton, efface aussi l'historique). Vérifié en session : un cycle de
chauffage et un cycle de refroidissement produisent chacun un point proche
de la droite théorique (le premier point, issu d'un cycle très long dans ce
test, sort de l'échelle fixe du graphe et se retrouve visuellement « coincé
au coin » de l'axe — comportement attendu d'un axe à échelle fixe, pas un
bogue) ; 149/149 tests toujours au vert.*

*Ajout du 2026-11-26 (suite) : sur demande de l'utilisateur, le dispositif
de chauffage/refroidissement de la simulation 3 est redessiné comme un
simple rectangle (plus un zigzag de résistance). Puis, les deux barres
horizontales U mesurée / T mesurée (simulations 1 et 3) sont remplacées par
un graphe ΔU (ordonnée) / ΔT (abscisse), les variations étant calculées par
rapport à l'état de départ de chaque simulation (capturé au montage pour la
simulation 1, au montage et à chaque clic sur « Réinitialiser » pour la
simulation 3). La fonction de dessin du nuage de points Q/ΔT de la
simulation 3 est généralisée en `drawXYGraph(ctx2d, points, yLabel)`,
réutilisée telle quelle pour les trois graphes de l'atelier (nuage Q/ΔT de
la simulation 3, point unique ΔU/ΔT de la simulation 1, point unique ΔU/ΔT
de la simulation 3) — un seul point de maintenance pour l'affichage, la
droite théorique et les échelles fixes. Vérifié en session : à réglage V/N
constant, le point ΔU/ΔT de la simulation 1 reste exactement à l'origine
quand on bouge Volume/N, et se déplace exactement sur la droite ΔU = N·ΔT
quand on bouge T (ΔT = +1,0 → ΔU = +100, conforme) ; pour la simulation 3,
le point suit en direct un cycle de chauffage en cours (Q = 214,0,
ΔT = +2,14, sur la droite) avant que le cycle ne soit arrêté et n'ajoute son
point au nuage Q/ΔT séparé ; 149/149 tests toujours au vert.*

*Ajout du 2026-11-26 (suite) : le nuage de points Q/ΔT (un point par cycle
de chauffage/refroidissement) est supprimé de la simulation 3, l'utilisateur
ayant fait remarquer qu'il faisait double emploi avec le nouveau graphe
ΔU/ΔT, qui illustre déjà la même dépendance linéaire. Son explication
(ΔU = Q ici, pas ΔH, car volume fixé) est reprise dans la légende du graphe
ΔU/ΔT restant, pour ne pas la perdre. `STATE.atelier5.sim3Points` et toute
la plomberie associée (poussée d'un point à l'arrêt d'un cycle, effacement
au clic sur « Réinitialiser ») sont retirés, devenus inutiles. 149/149 tests
toujours au vert.*

*Ajout du 2026-11-26 (suite) : sur demande de l'utilisateur, la mention de
l'enthalpie (ΔH = Q, contraste avec une calorimétrie à l'air libre) est
retirée de la légende du graphe ΔU/ΔT de la simulation 3, qui s'en tient
désormais à $\Delta U = C_v\Delta T$. Cette distinction ΔU/ΔH reste
abordée ailleurs (question de quizz `ei-q4`), seule la légende du graphe en
est débarrassée. 149/149 tests toujours au vert.*

## 11. Réordonnancement des ateliers du module Thermodynamique — 2026-11-29

Sur demande de l'utilisateur, l'atelier « D'où vient l'énergie interne ? »
(fichier `js/atelier-5.js`) passe en position **1** (juste après l'atelier 0),
et les quatre ateliers du premier principe (Piston/chemins, Tracer son
chemin, Frontières, Gaz microscopique) glissent chacun d'un cran (2 à 5).
Clarifié par une question à l'utilisateur en amont : son message disait
« l'atelier sur l'énergie (atelier 4) », mais l'atelier 4 du code est
« Gaz microscopique » — c'est bien l'atelier 5 (énergie interne) qui était
visé, confirmé avant de commencer.

**Implémentation** : seul le tableau `ATELIERS` de `js/app.js` est modifié
(réordonné, champ `n` de chaque entrée changé) — **aucun fichier n'est
renommé**, aucun `id` interne (`'atelier-N'`), aucune clé de persistance
(`STATE.atelierN`) ne change. Le numéro affiché (URL `#/atelier/N`, titre de
la carte d'accueil, onglet de nav) est entièrement découplé du nom de
fichier et de l'id interne — c'est ce découplage qui rend le
réordonnancement trivial et sans risque de régression sur les données
persistées des utilisatrices.

**Nettoyage de cohérence** : toutes les références textuelles à des numéros
d'ateliers dans les commentaires de code et le texte affiché à l'écran
(`js/atelier-0.js`, `js/atelier-5.js`, `js/physics.js`,
`js/speed-histogram.js`, `data/quiz-energie-interne.js`, `tests/index.html`,
`README.md`, `premier-principe.html`) ont été auditées (`grep`) et
corrigées une par une pour refléter les nouveaux numéros affichés — un
exemple révélateur : la phrase « L'atelier 4 est le seul à avoir une boucle
`requestAnimationFrame` » était devenue fausse, puisque l'atelier énergie
interne (désormais atelier 1) en a aussi une.

Vérifié en session : ordre de navigation et des cartes d'accueil corrects,
contenu de l'atelier 1 = énergie interne, contenu de l'atelier 5 = gaz
microscopique, aucune erreur console, 149/149 tests toujours au vert.

## 12. Loi de Dalton (pressions partielles) ajoutée à l'atelier 0 — 2026-11-29

Deuxième simulation ajoutée à `js/atelier-0.js` (sans toucher à la première) :
deux gaz différents (disques ocre et bleus, 80 particules chacune, même
modèle de collisions élastiques), séparés par une cloison fixe, que l'on
peut retirer pour observer le mélange — modèle identique à la détente de
Joule–Gay-Lussac de l'atelier 1 (aucun travail, aucun transfert thermique,
ΔU = 0). Chaque pression partielle est mesurée indépendamment par les
chocs des disques de sa propre couleur ; après retrait, chacune est divisée
par deux (le volume double) mais leur somme (pression totale) reste
inchangée — la loi de Dalton. Encadré « prédis » avant le retrait (réponse
attendue : chaque pression diminue).

**Bogue de mesure corrigé en session** : la première version ne comptait
l'impulsion que sur une seule paroi par gaz (par symétrie avec la pression
principale de l'atelier, mesurée uniquement sur le piston). Avec seulement
60 particules par gaz, et une densité divisée par deux après le mélange,
cette mesure était bien trop bruitée : les valeurs affichées oscillaient
entre 0,00 et des valeurs bien supérieures à l'attendu, sans converger
visiblement en quelques secondes. Corrigé en comptant l'impulsion sur les
**deux** parois qui confinent chaque gaz (légitime ici, contrairement à la
pression principale où une seule paroi — le piston — correspond à un vrai
choix pédagogique de jauge physique unique), en augmentant le nombre de
particules par gaz (60 → 80) et la fenêtre glissante (90 → 150 images).
Deuxième bogue (de présentation, pas de simulation) : la case « P totale
avant » sommait les deux pressions des compartiments séparés (double de la
valeur réelle), alors que la bonne comparaison est la valeur commune d'un
seul compartiment (puisque les deux étaient égaux avant le mélange) contre
la somme des deux pressions partielles après — corrigé, vérifié en session
que les deux valent alors bien le même nombre (0,23 et 0,23 lors du dernier
test). 149/149 tests toujours au vert (aucun test automatisé n'a encore été
écrit spécifiquement pour cette simulation, contrairement aux quizz des
autres ateliers).

## 13. Fusion de l'ancien atelier « Gaz microscopique » dans l'atelier 0 — 2026-11-29

Sur demande de l'utilisateur (« l'atelier 5 doit être fusionné avec
l'atelier 0 » — l'atelier 5, à ce moment-là, était « Gaz microscopique »,
fichier `js/atelier-4.js`, pas l'atelier énergie interne malgré le même
numéro affiché), l'atelier « Gaz microscopique » cesse d'exister comme page
séparée : son contenu (curseurs agitation/volume, interaction attractive
Lennard-Jones, comparaison qualitative à la tendance P ∝ T/V, histogramme
des vitesses) devient la **troisième simulation** de `js/atelier-0.js`
(après la loi des gaz parfaits et la loi de Dalton), avec ses propres
identifiants (`mic-*`) et son propre état persisté
(`STATE.atelier0.micro`), sans toucher à la première simulation ni à la
seconde (Dalton). Le fichier `js/atelier-4.js` est supprimé ; le module
passe de six à **cinq ateliers** (numéros affichés 0 à 4).

**Implémentation** : code quasi identique à l'ancien `atelier-4.js` (collisions
élastiques, interaction Lennard-Jones simplifiée, mesure de pression par les
chocs), simplement intégré dans la boucle `requestAnimationFrame` partagée
de l'atelier 0 (qui gère déjà deux autres simulations) plutôt que dans sa
propre boucle. Plusieurs constantes identiques (N, R, CANVAS_W, CANVAS_H,
HIST_W, HIST_H, HIST_BINS) sont réutilisées telles quelles depuis la
simulation principale de l'atelier 0 ; seules `MIC_WINDOW_FRAMES` et
`MIC_HIST_VMAX` diffèrent et sont redéfinies. `ATELIERS` dans `js/app.js`
perd son entrée `atelier-4` ; `storage.js` perd la clé `atelier4` du state
par défaut (plus aucun fichier ne la lit). Toutes les références textuelles
à « atelier-4.js », au nombre d'ateliers (« six » → « cinq ») et à la liste
« Les ateliers 2 à 5 » → « 2 à 4 » ont été auditées et corrigées
(`README.md`, `premier-principe.html`, `js/app.js`, `js/speed-histogram.js`,
`tests/index.html`).

Vérifié en session : accueil affiche 5 cartes (0 à 4), l'atelier 0 affiche
bien ses trois simulations à la suite (gaz parfait, Dalton, gaz
microscopique), le bouton Lennard-Jones active/désactive sans erreur
console, l'affichage mobile (375 px) reste correct, 149/149 tests toujours
au vert.

## 14. Loi de Dalton : mesure « après » figée au lieu de continue — 2026-11-29

Retour utilisateur : « appuyer sur le bouton Retirer la cloison ne fait
rien », et demande d'afficher la pression partielle avant puis après comme
deux moyennes figées, pas une valeur qui fluctue. Le bouton fonctionnait
réellement (vérifié : la cloison disparaît, les particules se mélangent,
le texte du bouton passe à « Recommencer ») — mais rien ne le signalait
clairement : la case « maintenant » affichait déjà, avant même le clic, un
nombre qui changeait sans cesse (bruit de mesure), donc le clic ne produisait
aucun signal clairement distinct de ce bruit déjà présent.

**Corrigé** : la case « après » (renommée depuis « maintenant ») n'affiche
plus de valeur en direct. Au clic sur « Retirer la cloison », elle affiche
« … » accompagné d'un compte à rebours textuel (« Mélange en cours : mesure
dans X s ») pendant `DALTON_SETTLE_FRAMES` = 900 images (15 s à 60 fps) —
délai choisi empiriquement en session (les valeurs mettaient 15-20 s à
converger visiblement vers l'attendu lors des tests précédents, pour des
raisons de diffusion réelle, pas seulement de fenêtre de moyenne). Passé ce
délai, une seule moyenne est calculée et figée (`afterDalton`), affichée
sans plus jamais se remettre à jour tant qu'on ne clique pas sur
« Recommencer ». Bogue annexe trouvé et corrigé en testant : les champs
« avant » ne revenaient pas à « — » après un clic sur « Recommencer »
(l'ancien code ne les effaçait que dans la branche `if (frozenDalton)`,
jamais dans le cas contraire).

Vérifié en session : clic → compte à rebours visible → valeurs figées après
15 s (P(ocre) après = 0,12, P(bleu) après = 0,09, P totale avant = 0,25,
après = 0,21, stables à la décimale près sur un second contrôle 5 s plus
tard) ; clic sur Recommencer → tous les champs reviennent à « — » et la
cloison réapparaît ; 149/149 tests toujours au vert.

## 15. Question d'irréversibilité et simulation « mélange réglable » — 2026-11-29

Deux ajouts à la loi de Dalton de l'atelier 0, sur demande de l'utilisateur.

**1. Question de réflexion** après la simulation « cloison retirée » :
« par le seul jeu des collisions, le retour à l'état initial est :
impossible ? possible ? très peu probable ? ». Implémentée comme un
`predict-row` classique (3 boutons) suivi d'un encadré donnant directement
l'explication (pas de mécanisme de reveal différé comme pour un quizz noté
— la réponse ne peut pas s'observer en laissant tourner la simulation, le
temps d'attente réel étant par construction inatteignable). Réponse
correcte : « très peu probable » — pas « impossible » au sens strict (les
chocs élastiques sont réversibles en mécanique), mais avec 160 particules
le nombre de configurations mélangées écrase si complètement celui des
configurations séparées que l'attendre dépasserait l'âge de l'Univers.
Premier aperçu qualitatif de l'irréversibilité, sans invoquer l'entropie
(hors-programme à ce stade), en préparant le terrain pour le second
principe.

**2. Nouvelle simulation « mélange réglable »**, demandée depuis le tout
début de la discussion sur la loi de Dalton mais pas encore construite
(seule la simulation « cloison retirée » l'avait été jusqu'ici). Contexte
important : contrairement à l'énoncé initial de l'utilisateur qui listait
cinq grandeurs réglables (P_totale, T, V, n_ocre, n_bleu), ces cinq
grandeurs ne sont PAS indépendantes pour un mélange de gaz parfaits — P_totale
est entièrement déterminée par T, V, n_ocre et n_bleu via la loi des gaz
parfaits (P_totale = (n_ocre+n_bleu)·T/V dans les unités du simulateur).
Choix fait sans reposer la question à l'utilisateur (le reste de sa phrase,
« la simulation affiche les valeurs de Ptotal, T, V, n_ocre, n_bleu »,
confirmait que ces grandeurs sont à *afficher*, pas nécessairement
chacune réglable séparément) : quatre réglages indépendants — T, V,
n_ocre, n_bleu — et P_totale, x_ocre, x_bleu, P_ocre, P_bleu en lecture
seule, calculés/mesurés. Même moteur de collisions élastiques que les
deux autres simulations de l'atelier, mais ici les deux gaz sont mélangés
dès le départ (pas de cloison) et un thermostat impose T (comme la
première simulation de l'atelier), puisque T est ici un réglage, pas une
grandeur mesurée. Mesure des pressions partielles par les chocs de chaque
couleur sur les parois gauche et mobile (même convention « deux parois »
que la simulation « cloison retirée », pour limiter le bruit). Une
vérification numérique $P_{ocre}/P_{totale} = x_{ocre}$ est affichée.

Vérifié en session : aucune erreur console ; avec $n_{ocre}=60$,
$n_{bleu}=40$ ⇒ $x_{ocre}=0,60$, $x_{bleu}=0,40$, $P_{ocre}/P_{totale}
\approx 0,63$ (proche de $x_{ocre}$, bruit de mesure normal) ; en
augmentant $n_{ocre}$ à 100 (V, T, $n_{bleu}$ inchangés), $P_{bleu}$ reste
à 0,06 u.a. (confirmant l'indépendance des pressions partielles, la
prédiction attendue de l'encadré « prédis ») tandis que $P_{ocre}$ et
$x_{ocre}$ augmentent bien ; affichage mobile (375 px) correct ; 149/149
tests toujours au vert (aucun test automatisé dédié à cette simulation,
comme pour la loi de Dalton).

## 16. Mélange réglable : pressions stables au lieu de bruitées — 2026-11-29

Retour utilisateur : les pressions de la simulation « mélange réglable »
doivent être des moyennes non fluctuantes. Contrairement à la simulation
« cloison retirée » (qui a un geste net — retirer la cloison — et un état
d'équilibre final bien défini à figer), celle-ci tourne en continu sans
transition identifiable : « figer » une seule fois n'aurait pas de sens, il
fallait une moyenne glissante assez longue pour paraître stable en continu.

**Corrigé** : `MIX_WINDOW` passe de 150 à 600 images (10 s, bien plus que
`DALTON_WINDOW`) ; le texte affiché n'est recalculé et réécrit qu'une image
sur `MIX_DISPLAY_EVERY` = 30 (deux fois par seconde), la moyenne glissante
continuant, elle, d'être mise à jour à chaque image en arrière-plan. Un
changement des curseurs T ou Volume vide la fenêtre (`impulseOcreMix` /
`impulseBleuMix` remis à `[]`), pour éviter que l'ancien et le nouveau
réglage restent mélangés dans la moyenne pendant plusieurs secondes après
un changement de curseur (les curseurs $n_{ocre}$/$n_{bleu}$ le faisaient
déjà, via `initMix()`).

Vérifié en session : deux lectures à moins d'une seconde d'écart montrent
exactement le même nombre (0,07/0,05/0,12) ; sur 18 s, dérive résiduelle de
±0,01-0,02 seulement (bruit statistique inévitable avec 100 particules,
très inférieur aux sauts observés auparavant à chaque image) ; un
changement de T (1,5 → 3,0) fait bien doubler les pressions affichées en
quelques secondes, sans période de transition confuse ; 149/149 tests
toujours au vert.

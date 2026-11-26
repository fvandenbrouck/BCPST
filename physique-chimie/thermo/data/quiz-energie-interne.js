/*
 * Questions du quizz de l'atelier 5 (énergie interne). Rendu via
 * window.QuestionUI.renderPracticeExercise (js/ui-components.js) et corrigé
 * via window.GradingEngine (js/grading-engine.js) — même mécanique que les
 * exercices d'entraînement des modules IR et RMN et que le quizz de
 * l'atelier 0 : indices progressifs puis explication, jamais la réponse
 * donnée directement dans un indice.
 */
window.THERMO_QUIZ_ENERGIE_INTERNE = [
  {
    id: 'ei-q1',
    type: 'single',
    enonce: "Un gaz parfait voit son volume multiplié par deux, à température constante (par exemple en déplaçant lentement un piston). Que devient son énergie interne U ?",
    options: ["Elle double", "Elle est divisée par deux", "Elle reste la même", "On ne peut pas savoir sans connaître la pression"],
    correct: 2,
    indices: [
      "Pour un gaz parfait, de quelle variable l'énergie interne dépend-elle, et d'elle seule ?",
      "U(T) seule pour un gaz parfait (première loi de Joule) : si T ne change pas, U ne change pas, quel que soit ce qu'il advient de V ou P."
    ],
    explication: "Pour un gaz parfait, l'énergie interne ne dépend que de la température (première loi de Joule) : U = U(T). À température constante, U reste donc inchangée, même si le volume (et donc la pression) change."
  },
  {
    id: 'ei-q2',
    type: 'single',
    enonce: "Lors d'une détente de Joule–Gay-Lussac (un gaz se détend dans le vide, dans une enceinte totalement isolée, sans paroi mobile), quelles grandeurs sont nulles ?",
    options: ["W seulement", "Q seulement", "W et Q", "Aucune des deux"],
    correct: 2,
    indices: [
      "Y a-t-il une paroi mobile qui déplace quelque chose contre une pression extérieure ?",
      "Le système est isolé thermiquement : échange-t-il un transfert thermique avec l'extérieur ?"
    ],
    explication: "Il n'y a pas de paroi mobile (donc W = 0) et le système est isolé thermiquement (donc Q = 0). Le premier principe donne alors ΔU = W + Q = 0 : l'énergie interne — et donc la température, pour un gaz parfait — ne change pas."
  },
  {
    id: 'ei-q3',
    type: 'numeric',
    enonce: "On chauffe, à volume constant, une quantité de gaz dont la capacité thermique est C_v = 2,0 J/K. On lui apporte un transfert thermique Q = 50 J. Quelle est l'élévation de température ΔT, en K ?",
    unite: 'K',
    reponse: 25,
    tolerance: { type: 'pct', value: 5 },
    indices: [
      "À volume constant (piston bloqué), que vaut le travail W ?",
      "ΔU = W + Q = Q (car W = 0), et ΔU = C_v·ΔT."
    ],
    explication: "À volume constant, W = 0, donc ΔU = Q. Comme ΔU = C_v·ΔT, on a ΔT = Q/C_v = 50/2,0 = 25 K."
  },
  {
    id: 'ei-q4',
    type: 'single',
    enonce: "Dans l'expérience de chauffage à volume constant de cet atelier (piston bloqué), pourquoi peut-on écrire ΔU = Q, alors qu'en calorimétrie usuelle (mélange à l'air libre) c'est ΔH = Q qui s'applique ?",
    options: [
      "Parce qu'ici le volume est fixé (W = 0), alors qu'en calorimétrie à l'air libre c'est la pression qui est fixée (P = P_a)",
      "Parce que l'énergie interne et l'enthalpie sont toujours égales pour un gaz",
      "Parce qu'il n'y a pas de gaz dans une expérience de calorimétrie",
      "Ce n'est pas vrai : ΔH = Q dans les deux cas"
    ],
    correct: 0,
    indices: [
      "Quelle grandeur est bloquée dans chaque expérience : le volume, ou la pression ?",
      "ΔU = Q est valable quand W = 0 (évolution isochore) ; ΔH = Q est valable quand P_i = P_f = P_a (évolution monobare, à pression extérieure constante)."
    ],
    explication: "ΔU = Q est valable pour une évolution à volume constant (W = 0, piston bloqué) : c'est le cas de cet atelier. ΔH = Q est valable pour une évolution à pression constante, P_i = P_f = P_a (par exemple un mélange ouvert à l'air libre) : c'est alors la pression qui est imposée, pas le volume. Ce sont deux conditions différentes, pour deux grandeurs différentes."
  },
  {
    id: 'ei-q5',
    type: 'single',
    enonce: "Dans cet atelier, la simulation se fait en 2D : chaque particule possède 2 degrés de liberté de translation, et l'énergie interne mesurée vaut U = N·k_B·T (avec k_B = 1 dans les unités du simulateur). En trois dimensions (3 degrés de liberté de translation), quelle est l'expression correspondante de C_v pour une mole de gaz parfait monoatomique ?",
    options: ["C_v = R", "C_v = (3/2)R", "C_v = (5/2)R", "C_v = 3R"],
    correct: 1,
    indices: [
      "Le même raisonnement d'équipartition s'applique : chaque degré de liberté de translation porte (1/2)RT par mole.",
      "En 3D, il y a 3 degrés de liberté de translation (et non 2 comme dans la simulation 2D)."
    ],
    explication: "Le théorème d'équipartition attribue (1/2)RT par mole à chaque degré de liberté de translation. En 3D, un gaz parfait monoatomique a 3 degrés de liberté de translation, d'où U = (3/2)nRT et C_v = (3/2)R — c'est la formule déjà utilisée dans les ateliers 1 à 3 de ce module."
  },
  {
    id: 'ei-q6',
    type: 'single',
    enonce: "Un gaz parfait est comprimé, à température constante, à l'aide d'un piston mobile. Que peut-on dire du travail W et du transfert thermique Q reçus par le gaz ?",
    options: [
      "W et Q sont tous les deux nuls, car ΔU = 0",
      "W est non nul (le piston comprime le gaz) et Q est non nul, mais W + Q = 0",
      "W est nul car ΔU = 0",
      "Impossible à déterminer sans connaître la pression extérieure"
    ],
    correct: 1,
    indices: [
      "ΔU est nulle ici (T constante, gaz parfait) : qu'impose le premier principe ΔU = W + Q sur la somme W + Q ?",
      "Le piston comprime bel et bien le gaz : il fournit donc un travail non nul. Pour que ΔU reste nulle, le gaz doit céder un transfert thermique égal et opposé."
    ],
    explication: "Le gaz reçoit un travail non nul du piston qui le comprime (W > 0). Comme la température — donc U — ne change pas pour un gaz parfait, le premier principe ΔU = W + Q = 0 impose Q = −W : le gaz cède un transfert thermique égal en valeur absolue au travail reçu. Ni W ni Q n'est nul séparément ; seule leur somme l'est."
  }
];

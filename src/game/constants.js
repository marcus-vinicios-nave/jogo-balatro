import { EXTRA_POWER_UPS } from "./extraPowerUps.js";
import { isUnlockTokenValid } from "../utils/unlockCode.js";

export const MAX_ANTES = 8;
export const DEFAULT_HANDS = 4;
export const DEFAULT_REROLLS = 3;
export const DEFAULT_POWERUP_SLOTS = 5;

export const HAND_TYPES = [
  {
    id: "three_of_a_kind",
    order: 5,
    baseChips: 60,
    baseMult: 5,
    levelChips: 35,
    levelMult: 4,
    example: [5, 5, 5],
    name: { pt: "Trinca", en: "Three of a Kind", es: "Trío" },
    desc: {
      pt: "3 dados com o mesmo valor.",
      en: "3 dice showing the same face.",
      es: "3 dados con el mismo valor.",
    },
  },
  {
    id: "harmony",
    order: 4,
    baseChips: 45,
    baseMult: 4,
    levelChips: 25,
    levelMult: 3,
    example: [2, 4, 6],
    name: { pt: "Harmonia", en: "Parity Step", es: "Armonía" },
    desc: {
      pt: "Saltos perfeitos (1-3-5 ou 2-4-6).",
      en: "Skip-straights (1-3-5 or 2-4-6).",
      es: "Saltos perfectos (1-3-5 o 2-4-6).",
    },
  },
  {
    id: "straight",
    order: 3,
    baseChips: 35,
    baseMult: 3,
    levelChips: 20,
    levelMult: 2,
    example: [3, 4, 5],
    name: { pt: "Sequência", en: "Straight", es: "Escalera" },
    desc: {
      pt: "3 dados em ordem consecutiva (ex: 2-3-4).",
      en: "3 dice in consecutive order (e.g. 2-3-4).",
      es: "3 dados consecutivos (ej: 2-3-4).",
    },
  },
  {
    id: "pair",
    order: 2,
    baseChips: 20,
    baseMult: 2,
    levelChips: 15,
    levelMult: 1,
    example: [4, 4, 2],
    name: { pt: "Par", en: "One Pair", es: "Par" },
    desc: {
      pt: "2 dados com o mesmo valor.",
      en: "2 dice showing the same face.",
      es: "2 dados con el mismo valor.",
    },
  },
  {
    id: "high_die",
    order: 1,
    baseChips: 10,
    baseMult: 1,
    levelChips: 10,
    levelMult: 1,
    example: [1, 3, 6],
    name: { pt: "Dado Alto", en: "High Die", es: "Dado Alto" },
    desc: {
      pt: "Sem combinação. Pontua o maior dado.",
      en: "No pattern. Highest die scores.",
      es: "Sin combinación. Puntúa el dado mayor.",
    },
  },
];

export const HAND_MAP = Object.fromEntries(HAND_TYPES.map((h) => [h.id, h]));

export const DICE_ENHANCEMENTS = {
  none: {
    id: "none",
    name: { pt: "Marfim (Padrão)", en: "Ivory (Standard)", es: "Marfil (Estándar)" },
    desc: { pt: "Dado clássico de 6 lados.", en: "Classic 6-sided die.", es: "Dado clásico de 6 caras." },
    color: "#f4efe6",
  },
  bonus: {
    id: "bonus",
    name: { pt: "Dado de Safira", en: "Sapphire Die", es: "Dado de Zafiro" },
    desc: { pt: "+25 Chips extras ao pontuar.", en: "+25 extra Chips when scored.", es: "+25 Fichas extra al puntuar." },
    color: "#38bdf8",
  },
  mult: {
    id: "mult",
    name: { pt: "Dado de Rubi", en: "Ruby Die", es: "Dado de Rubí" },
    desc: { pt: "+5 Mult extra ao pontuar.", en: "+5 extra Mult when scored.", es: "+5 Mult extra al puntuar." },
    color: "#fb7185",
  },
  glass: {
    id: "glass",
    name: { pt: "Dado de Vidro", en: "Glass Die", es: "Dado de Cristal" },
    desc: {
      pt: "×2 Mult ao pontuar. 1 em 6 de quebrar!",
      en: "×2 Mult when scored. 1-in-6 chance to shatter!",
      es: "×2 Mult al puntuar. ¡1 en 6 de romperse!",
    },
    color: "#a5f3fc",
  },
  gold: {
    id: "gold",
    name: { pt: "Dado de Ouro", en: "Gold Die", es: "Dado de Oro" },
    desc: {
      pt: "Ganha +$3 no fim da fase se vencer com ele.",
      en: "Earn +$3 at end of phase when clearing.",
      es: "Gana +$3 al final de la fase.",
    },
    color: "#fbbf24",
  },
  lucky: {
    id: "lucky",
    name: { pt: "Dado Trevo", en: "Lucky Die", es: "Dado Trébol" },
    desc: {
      pt: "1 em 4 de +15 Mult; 1 em 6 de +$4 ao pontuar.",
      en: "1-in-4 for +15 Mult; 1-in-6 for +$4 on score.",
      es: "1 en 4 de +15 Mult; 1 en 6 de +$4 al puntuar.",
    },
    color: "#4ade80",
  },
  loaded: {
    id: "loaded",
    name: { pt: "Dado Viciado (+1)", en: "Loaded Die (+1)", es: "Dado Cargado (+1)" },
    desc: {
      pt: "Soma +1 ao valor rolado (máximo 6).",
      en: "Adds +1 to rolled face value (up to 6).",
      es: "Suma +1 al valor obtenido (máx. 6).",
    },
    color: "#c084fc",
  },
};

export const DICE_EDITIONS = {
  none: {
    id: "none",
    name: { pt: "Sem Edição", en: "No Edition", es: "Sin Edición" },
    desc: { pt: "", en: "", es: "" },
  },
  foil: {
    id: "foil",
    name: { pt: "Foil", en: "Foil", es: "Foil" },
    desc: { pt: "+45 Chips ao pontuar.", en: "+45 Chips when scored.", es: "+45 Fichas al puntuar." },
  },
  holo: {
    id: "holo",
    name: { pt: "Holográfico", en: "Holographic", es: "Holográfico" },
    desc: { pt: "+8 Mult ao pontuar.", en: "+8 Mult when scored.", es: "+8 Mult al puntuar." },
  },
  poly: {
    id: "poly",
    name: { pt: "Policromático", en: "Polychrome", es: "Policromático" },
    desc: { pt: "×1.5 Mult ao pontuar.", en: "×1.5 Mult when scored.", es: "×1.5 Mult al puntuar." },
  },
};

export const CORE_POWER_UPS = [
  {
    id: "classic_joker",
    rarity: "common",
    cost: 4,
    accent: "#ef4444",
    badge: "+4M",
    name: { pt: "Coringa Clássico", en: "Classic Joker", es: "Comodín Clásico" },
    desc: { pt: "+5 Mult em todas as mãos.", en: "+5 Mult on every hand.", es: "+5 Mult en cada mano." },
  },
  {
    id: "iron_die",
    rarity: "common",
    cost: 4,
    accent: "#3b82f6",
    badge: "+50C",
    name: { pt: "Dado de Ferro", en: "Iron Die", es: "Dado de Hierro" },
    desc: { pt: "+50 Chips em todas as mãos.", en: "+50 Chips on every hand.", es: "+50 Fichas en cada mano." },
  },
  {
    id: "dynamic_duo",
    rarity: "common",
    cost: 5,
    accent: "#f97316",
    badge: "PAR",
    name: { pt: "Dupla Dinâmica", en: "Jolly Pair", es: "Dúo Dinámico" },
    desc: {
      pt: "+12 Mult se a mão for um Par ou Trinca.",
      en: "+12 Mult if hand is a Pair or Three of a Kind.",
      es: "+12 Mult si la mano es Par o Trío.",
    },
  },
  {
    id: "sly_roller",
    rarity: "common",
    cost: 5,
    accent: "#0ea5e9",
    badge: "PAR+",
    name: { pt: "Malandro", en: "Sly Roller", es: "Astuto" },
    desc: {
      pt: "+75 Chips se a mão for um Par ou Trinca.",
      en: "+75 Chips if hand is a Pair or Three of a Kind.",
      es: "+75 Fichas si la mano es Par o Trío.",
    },
  },
  {
    id: "long_stride",
    rarity: "common",
    cost: 5,
    accent: "#ec4899",
    badge: "SEQ",
    name: { pt: "Passo Largo", en: "Crazy Stride", es: "Paso Largo" },
    desc: {
      pt: "+16 Mult se a mão for uma Sequência.",
      en: "+16 Mult if hand is a Straight.",
      es: "+16 Mult si la mano es Escalera.",
    },
  },
  {
    id: "runner_chips",
    rarity: "common",
    cost: 5,
    accent: "#06b6d4",
    badge: "RUN",
    name: { pt: "Corredor", en: "Runner", es: "Corredor" },
    desc: {
      pt: "+100 Chips se a mão for uma Sequência.",
      en: "+100 Chips if hand is a Straight.",
      es: "+100 Fichas si la mano es Escalera.",
    },
  },
  {
    id: "parity_beat",
    rarity: "uncommon",
    cost: 6,
    accent: "#8b5cf6",
    badge: "HARM",
    name: { pt: "Ritmo Alternado", en: "Harmonic Beat", es: "Ritmo Alterno" },
    desc: {
      pt: "+22 Mult se a mão for Harmonia (1-3-5 ou 2-4-6).",
      en: "+22 Mult if hand is Parity Step.",
      es: "+22 Mult si la mano es Armonía.",
    },
  },
  {
    id: "triple_threat",
    rarity: "uncommon",
    cost: 6,
    accent: "#e11d48",
    badge: "3×",
    name: { pt: "Ameaça Tripla", en: "Triple Threat", es: "Triple Amenaza" },
    desc: {
      pt: "+30 Mult se a mão for uma Trinca.",
      en: "+30 Mult if hand is Three of a Kind.",
      es: "+30 Mult si la mano es Trío.",
    },
  },
  {
    id: "even_steven",
    rarity: "common",
    cost: 5,
    accent: "#14b8a6",
    badge: "2·4·6",
    name: { pt: "Mestre dos Pares", en: "Even Steven", es: "Señor Par" },
    desc: {
      pt: "Cada dado PAR (2, 4, 6) pontuado dá +5 Mult.",
      en: "Each scored EVEN die (2, 4, 6) gives +5 Mult.",
      es: "Cada dado PAR (2, 4, 6) puntuado da +5 Mult.",
    },
  },
  {
    id: "odd_todd",
    rarity: "common",
    cost: 5,
    accent: "#6366f1",
    badge: "1·3·5",
    name: { pt: "Ímpar Feroz", en: "Odd Todd", es: "Impar Feroz" },
    desc: {
      pt: "Cada dado ÍMPAR (1, 3, 5) pontuado dá +35 Chips.",
      en: "Each scored ODD die (1, 3, 5) gives +35 Chips.",
      es: "Cada dado IMPAR (1, 3, 5) puntuado da +35 Fichas.",
    },
  },
  {
    id: "sixth_sense",
    rarity: "uncommon",
    cost: 6,
    accent: "#f59e0b",
    badge: "6★",
    name: { pt: "Sexto Sentido", en: "Sixth Sense", es: "Sexto Sentido" },
    desc: {
      pt: "Cada dado 6 pontuado dá +6 Mult e +20 Chips.",
      en: "Each scored 6 gives +6 Mult and +20 Chips.",
      es: "Cada 6 puntuado da +6 Mult y +20 Fichas.",
    },
  },
  {
    id: "tiny_hack",
    rarity: "uncommon",
    cost: 6,
    accent: "#10b981",
    badge: "1·2↻",
    name: { pt: "Truque Pequeno", en: "Tiny Hack", es: "Truco Menor" },
    desc: {
      pt: "Reativa todos os dados 1 ou 2 pontuados (1 vez extra).",
      en: "Retriggers every scored 1 or 2 die once.",
      es: "Reactiva cada dado 1 o 2 puntuado una vez extra.",
    },
  },
  {
    id: "splash",
    rarity: "common",
    cost: 4,
    accent: "#0284c7",
    badge: "ALL",
    name: { pt: "Respingo", en: "Splash", es: "Salpicadura" },
    desc: {
      pt: "Todos os 3 dados sempre pontuam, mesmo em Par ou Dado Alto.",
      en: "All 3 dice always count as scoring dice.",
      es: "Los 3 dados siempre puntúan en cada mano.",
    },
  },
  {
    id: "shortcut",
    rarity: "uncommon",
    cost: 6,
    accent: "#d946ef",
    badge: "GAP",
    name: { pt: "Atalho", en: "Shortcut", es: "Atajo" },
    desc: {
      pt: "Permite Sequências com 1 salto (ex: 1-2-4 ou 3-5-6).",
      en: "Allows Straights with gaps of 1 (e.g. 1-2-4).",
      es: "Permite Escaleras con 1 salto (ej: 1-2-4).",
    },
  },
  {
    id: "parity_master",
    rarity: "uncommon",
    cost: 6,
    accent: "#7c3aed",
    badge: "PARI",
    name: { pt: "Fusão de Paridade", en: "Smeared Parity", es: "Fusión Par" },
    desc: {
      pt: "Quaisquer 3 dados todos Pares ou todos Ímpares formam Harmonia.",
      en: "Any 3 all-even or all-odd dice count as Parity Step.",
      es: "Cualquier trío todo par o todo impar forma Armonía.",
    },
  },
  {
    id: "snowball",
    rarity: "common",
    cost: 5,
    accent: "#60a5fa",
    badge: "SNOW",
    name: { pt: "Bola de Neve", en: "Snowball", es: "Bola de Nieve" },
    desc: {
      pt: "Ganha +12 Chips permanentemente ao jogar um Par ou Trinca.",
      en: "Gains +12 Chips permanently whenever you play a Pair or Three of a Kind.",
      es: "Gana +12 Fichas permanentes al jugar Par o Trío.",
    },
  },
  {
    id: "loaded_fate",
    rarity: "uncommon",
    cost: 6,
    accent: "#f43f5e",
    badge: "FATE",
    name: { pt: "Destino Viciado", en: "Loaded Fate", es: "Destino Cargado" },
    desc: {
      pt: "Ganha +2 Mult permanentemente a cada Reroll usado na run.",
      en: "Gains +2 Mult permanently for each Reroll used in the run.",
      es: "Gana +2 Mult permanente por cada Reroll usado.",
    },
  },
  {
    id: "green_die",
    rarity: "common",
    cost: 5,
    accent: "#22c55e",
    badge: "GRN",
    name: { pt: "Dado Verde", en: "Green Die", es: "Dado Verde" },
    desc: {
      pt: "+2 Mult por mão jogada, -1 Mult por Reroll usado (mín. 0).",
      en: "+2 Mult per hand played, -1 Mult per Reroll used (min 0).",
      es: "+2 Mult por mano jugada, -1 Mult por Reroll (mín. 0).",
    },
  },
  {
    id: "supernova",
    rarity: "uncommon",
    cost: 6,
    accent: "#f59e0b",
    badge: "NOVA",
    name: { pt: "Supernova", en: "Supernova", es: "Supernova" },
    desc: {
      pt: "Soma ao Mult o total de vezes que você jogou este tipo de mão × 2.",
      en: "Adds times this hand type was played this run × 2 to Mult.",
      es: "Suma al Mult las veces que jugaste esta mano × 2.",
    },
  },
  {
    id: "hiker",
    rarity: "uncommon",
    cost: 6,
    accent: "#16a34a",
    badge: "HIKE",
    name: { pt: "Caminhante", en: "Hiker", es: "Caminante" },
    desc: {
      pt: "Cada dado pontuado ganha +4 Chips permanentes naquela posição.",
      en: "Every scored die permanently gains +4 Chips.",
      es: "Cada dado puntuado gana +4 Fichas permanentes.",
    },
  },
  {
    id: "acrobat",
    rarity: "uncommon",
    cost: 7,
    accent: "#e879f9",
    badge: "×2.5",
    name: { pt: "Acrobata", en: "Acrobat", es: "Acróbata" },
    desc: {
      pt: "×2.5 Mult na sua ÚLTIMA mão da fase.",
      en: "×2.5 Mult on your FINAL hand of the phase.",
      es: "×2.5 Mult en tu ÚLTIMA mano de la fase.",
    },
  },
  {
    id: "the_duo",
    rarity: "rare",
    cost: 8,
    accent: "#f43f5e",
    badge: "×2",
    name: { pt: "Eco Duplo", en: "The Duo", es: "El Dúo" },
    desc: {
      pt: "×2 Mult se a mão contiver um Par ou Trinca.",
      en: "×2 Mult if hand contains a Pair or Three of a Kind.",
      es: "×2 Mult si la mano contiene Par o Trío.",
    },
  },
  {
    id: "the_order",
    rarity: "rare",
    cost: 8,
    accent: "#a855f7",
    badge: "×2.5",
    name: { pt: "Ordem Suprema", en: "The Order", es: "La Orden" },
    desc: {
      pt: "×2.5 Mult se a mão for Sequência ou Harmonia.",
      en: "×2.5 Mult if hand is a Straight or Parity Step.",
      es: "×2.5 Mult si la mano es Escalera o Armonía.",
    },
  },
  {
    id: "blackboard",
    rarity: "uncommon",
    cost: 7,
    accent: "#334155",
    badge: "×2",
    name: { pt: "Lousa Oculta", en: "Blackboard", es: "Pizarra" },
    desc: {
      pt: "×2 Mult se todos os 3 dados forem ímpares ou todos pares.",
      en: "×2 Mult if all 3 dice are odd or all 3 are even.",
      es: "×2 Mult si los 3 dados son impares o todos pares.",
    },
  },
  {
    id: "cavendish",
    rarity: "rare",
    cost: 8,
    accent: "#eab308",
    badge: "×3",
    name: { pt: "Estrela Dourada", en: "Cavendish Star", es: "Estrella Dorada" },
    desc: {
      pt: "×3 Mult incondicional! (1 em 15 de expirar no fim da fase).",
      en: "×3 Mult always! (1-in-15 chance to expire after phase).",
      es: "¡×3 Mult siempre! (1 en 15 de expirar al fin de fase).",
    },
  },
  {
    id: "stencil",
    rarity: "uncommon",
    cost: 7,
    accent: "#64748b",
    badge: "×SL",
    name: { pt: "Molde Vazio", en: "Joker Stencil", es: "Molde Vacío" },
    desc: {
      pt: "×1 Mult base + 0.5× por cada espaço de Power-Up vazio.",
      en: "×1 Mult plus ×0.5 for each empty Power-Up slot.",
      es: "×1 Mult más ×0.5 por cada espacio libre.",
    },
  },
  {
    id: "blueprint",
    rarity: "rare",
    cost: 9,
    accent: "#2563eb",
    badge: "COPY",
    name: { pt: "Projeto Azul", en: "Blueprint", es: "Plano Maestro" },
    desc: {
      pt: "Copia a habilidade do Power-Up imediatamente à direita.",
      en: "Copies the ability of the Power-Up to its right.",
      es: "Copia la habilidad del Power-Up a su derecha.",
    },
  },
  {
    id: "juggler",
    rarity: "common",
    cost: 5,
    accent: "#fb923c",
    badge: "+1R",
    name: { pt: "Malabarista", en: "Juggler", es: "Malabarista" },
    desc: {
      pt: "+1 Reroll por fase e +15 Chips.",
      en: "+1 Reroll per phase and +15 Chips.",
      es: "+1 Reroll por fase y +15 Fichas.",
    },
  },
  {
    id: "burglar",
    rarity: "uncommon",
    cost: 6,
    accent: "#475569",
    badge: "+2M",
    name: { pt: "Ladrão de Mãos", en: "Burglar", es: "Ladrón" },
    desc: {
      pt: "Ganha +2 Mãos no início da fase, mas perde 2 Rerolls.",
      en: "Gain +2 Hands each phase, lose 2 Rerolls.",
      es: "Gana +2 Manos por fase, pierde 2 Rerolls.",
    },
  },
  {
    id: "vault_egg",
    rarity: "common",
    cost: 4,
    accent: "#facc15",
    badge: "$$$",
    name: { pt: "Cofre Dourado", en: "Golden Egg", es: "Huevo Dorado" },
    desc: {
      pt: "Ganha +$3 no valor de venda ao final de cada fase.",
      en: "Gains +$3 sell value at the end of every phase.",
      es: "Gana +$3 de valor de venta tras cada fase.",
    },
  },
  {
    id: "midas_touch",
    rarity: "uncommon",
    cost: 6,
    accent: "#ca8a04",
    badge: "+$2",
    name: { pt: "Toque de Midas", en: "Golden Joker", es: "Toque de Midas" },
    desc: {
      pt: "Ganha +$4 extras ao concluir cada fase.",
      en: "Earn +$4 bonus cash when clearing a phase.",
      es: "Gana +$4 extra al superar cada fase.",
    },
  },
  {
    id: "sock_buskin",
    rarity: "rare",
    cost: 8,
    accent: "#be185d",
    badge: "5·6↻",
    name: { pt: "Teatro Real", en: "Royal Encore", es: "Bis Real" },
    desc: {
      pt: "Reativa todos os dados 5 ou 6 pontuados (1 vez extra).",
      en: "Retriggers every scored 5 or 6 die once.",
      es: "Reactiva cada dado 5 o 6 puntuado una vez extra.",
    },
  },
];

export const POWER_UPS = [...CORE_POWER_UPS, ...EXTRA_POWER_UPS];

export const POWER_UP_MAP = Object.fromEntries(POWER_UPS.map((p) => [p.id, p]));

export const PLANETS = [
  {
    id: "planet_pluto",
    handId: "high_die",
    cost: 3,
    name: { pt: "Manual: Mercúrio", en: "Manual: Mercury", es: "Manual: Mercurio" },
  },
  {
    id: "planet_mercury",
    handId: "pair",
    cost: 3,
    name: { pt: "Manual: Vênus", en: "Manual: Venus", es: "Manual: Venus" },
  },
  {
    id: "planet_earth",
    handId: "straight",
    cost: 4,
    name: { pt: "Manual: Terra", en: "Manual: Earth", es: "Manual: Tierra" },
  },
  {
    id: "planet_mars",
    handId: "harmony",
    cost: 4,
    name: { pt: "Manual: Marte", en: "Manual: Mars", es: "Manual: Marte" },
  },
  {
    id: "planet_jupiter",
    handId: "three_of_a_kind",
    cost: 5,
    name: { pt: "Manual: Júpiter", en: "Manual: Jupiter", es: "Manual: Júpiter" },
  },
];

export const FORGE_ITEMS = [
  { id: "forge_bonus", kind: "enhancement", value: "bonus", cost: 4 },
  { id: "forge_mult", kind: "enhancement", value: "mult", cost: 4 },
  { id: "forge_glass", kind: "enhancement", value: "glass", cost: 5 },
  { id: "forge_gold", kind: "enhancement", value: "gold", cost: 5 },
  { id: "forge_lucky", kind: "enhancement", value: "lucky", cost: 4 },
  { id: "forge_loaded", kind: "enhancement", value: "loaded", cost: 5 },
  { id: "edition_foil", kind: "edition", value: "foil", cost: 6 },
  { id: "edition_holo", kind: "edition", value: "holo", cost: 7 },
  { id: "edition_poly", kind: "edition", value: "poly", cost: 9 },
];

export const VOUCHERS = [
  {
    id: "extra_slot",
    cost: 10,
    name: { pt: "Cinto Expansível", en: "Blank Slot", es: "Cinturón Extra" },
    desc: { pt: "+1 espaço máximo de Power-Up.", en: "+1 maximum Power-Up slot.", es: "+1 espacio de Power-Up." },
  },
  {
    id: "grabber",
    cost: 9,
    name: { pt: "Mãos Ágeis", en: "Grabber", es: "Manos Ágiles" },
    desc: { pt: "+1 Mão permanente por fase.", en: "+1 permanent Hand per phase.", es: "+1 Mano permanente por fase." },
  },
  {
    id: "wasteful",
    cost: 8,
    name: { pt: "Copo Fundo", en: "Dice Cup", es: "Cubilete Grande" },
    desc: { pt: "+1 Reroll permanente por fase.", en: "+1 permanent Reroll per phase.", es: "+1 Reroll permanente por fase." },
  },
  {
    id: "clearance",
    cost: 8,
    name: { pt: "Liquidação", en: "Clearance Sale", es: "Liquidación" },
    desc: { pt: "Todos os itens da Loja custam $1 a menos (mín. $1).", en: "Shop items cost $1 less (min $1).", es: "La tienda cuesta $1 menos (mín. $1)." },
  },
  {
    id: "seed_money",
    cost: 9,
    name: { pt: "Banco Central", en: "Seed Money", es: "Fondo Semilla" },
    desc: { pt: "Aumenta o limite de juros para $10 por fase.", en: "Raises max interest cap to $10.", es: "Sube el tope de interés a $10." },
  },
];

export const BOSS_BLINDS = [
  {
    id: "the_fog",
    minAnte: 1,
    targetMult: 2.0,
    name: { pt: "A Neblina", en: "The Fog", es: "La Niebla" },
    desc: {
      pt: "O 3º dado fica oculto (?) na rolagem inicial até re-rolar ou jogar.",
      en: "The 3rd die stays hidden (?) on initial roll until rerolled or played.",
      es: "El 3º dado queda oculto (?) hasta re-tirar o jugar.",
    },
  },
  {
    id: "the_anchor",
    minAnte: 1,
    targetMult: 2.0,
    name: { pt: "A Âncora", en: "The Anchor", es: "El Ancla" },
    desc: {
      pt: "Dados com face 6 valem 0 Chips base nesta fase.",
      en: "Dice showing 6 give 0 base Chips this phase.",
      es: "Los dados con 6 dan 0 Fichas base en esta fase.",
    },
  },
  {
    id: "the_tooth",
    minAnte: 1,
    targetMult: 2.0,
    name: { pt: "O Dreno", en: "The Tooth", es: "El Drenaje" },
    desc: {
      pt: "Você perde $1 cada vez que usar Reroll nesta fase.",
      en: "Lose $1 every time you use a Reroll this phase.",
      es: "Pierdes $1 cada vez que uses Reroll en esta fase.",
    },
  },
  {
    id: "the_wall",
    minAnte: 2,
    targetMult: 3.0,
    name: { pt: "O Muro", en: "The Wall", es: "El Muro" },
    desc: {
      pt: "Chefe blindado: pontuação alvo 50% maior que o normal!",
      en: "Extra large Blind: 50% higher target score!",
      es: "¡Jefe blindado: 50% más de puntos objetivo!",
    },
  },
  {
    id: "the_needle",
    minAnte: 2,
    targetMult: 1.35,
    name: { pt: "A Agulha", en: "The Needle", es: "La Aguja" },
    desc: {
      pt: "Jogue apenas 2 Mãos para vencer (alvo reduzido).",
      en: "Play only 2 Hands to win (reduced target).",
      es: "Juega solo 2 Manos para ganar (objetivo reducido).",
    },
  },
  {
    id: "the_flint",
    minAnte: 2,
    targetMult: 2.0,
    name: { pt: "A Pederneira", en: "The Flint", es: "El Pedernal" },
    desc: {
      pt: "Chips base e Mult base da mão são reduzidos pela metade.",
      en: "Base Hand Chips and Mult are halved.",
      es: "Las Fichas y Mult base de la mano se reducen a la mitad.",
    },
  },
  {
    id: "the_eye",
    minAnte: 3,
    targetMult: 2.0,
    name: { pt: "O Espelho", en: "The Eye", es: "El Espejo" },
    desc: {
      pt: "Repetir o mesmo tipo de mão duas vezes seguidas pontua 0!",
      en: "Playing the same hand type twice in a row scores 0!",
      es: "¡Repetir el mismo tipo de mano dos veces seguidas puntúa 0!",
    },
  },
  {
    id: "crimson_heart",
    minAnte: 4,
    targetMult: 2.2,
    name: { pt: "Coração Carmesim", en: "Crimson Heart", es: "Corazón Carmesí" },
    desc: {
      pt: "Desativa 1 Power-Up aleatório antes de cada mão jogada.",
      en: "Disables 1 random Power-Up before each hand played.",
      es: "Desactiva 1 Power-Up aleatorio antes de cada mano.",
    },
  },
];

export const BOSS_MAP = Object.fromEntries(BOSS_BLINDS.map((b) => [b.id, b]));

export const SKIP_TAGS = [
  {
    id: "investment",
    name: { pt: "Tag Investimento", en: "Investment Tag", es: "Etiqueta Inversión" },
    desc: { pt: "+$10 imediatamente", en: "+$10 immediately", es: "+$10 al instante" },
  },
  {
    id: "orbital",
    name: { pt: "Tag Orbital", en: "Orbital Tag", es: "Etiqueta Orbital" },
    desc: { pt: "+2 Níveis em uma mão aleatória", en: "+2 Levels to a random hand", es: "+2 Niveles a una mano" },
  },
  {
    id: "forge",
    name: { pt: "Tag Polida", en: "Polychrome Tag", es: "Etiqueta Pulida" },
    desc: { pt: "Aplica Edição especial a 1 dado", en: "Applies special Edition to 1 die", es: "Aplica Edición a 1 dado" },
  },
  {
    id: "juggle",
    name: { pt: "Tag Malabarismo", en: "Juggle Tag", es: "Etiqueta Malabar" },
    desc: { pt: "+2 Rerolls na próxima fase", en: "+2 Rerolls next phase", es: "+2 Rerolls próxima fase" },
  },
  {
    id: "rare_draft",
    name: { pt: "Tag Rara", en: "Rare Tag", es: "Etiqueta Rara" },
    desc: { pt: "Próxima recompensa inclui Power-Up Raro", en: "Next reward includes a Rare Power-Up", es: "Próxima recompensa incluye un Raro" },
  },
];

export const GAME_MODES = [
  {
    id: "easy",
    color: "#22c55e",
    targetScale: 0.85,
    smallReward: true,
    rerollDelta: 1,
    handsDelta: 0,
    startingMoney: 6,
    shopPriceDelta: 0,
    shopRerollBase: 5,
    requiresMode: null,
    isEndless: false,
    name: { pt: "Modo Fácil", en: "Easy Mode", es: "Modo Fácil" },
    desc: {
      pt: "Alvos 0.85x • +1 Reroll por fase • Começa com $6.",
      en: "0.85x targets • +1 Reroll per phase • Start with $6.",
      es: "Objetivos 0.85x • +1 Reroll por fase • Empieza con $6.",
    },
  },
  {
    id: "medium",
    color: "#3b82f6",
    targetScale: 1.05,
    smallReward: true,
    rerollDelta: 0,
    handsDelta: 0,
    startingMoney: 4,
    shopPriceDelta: 0,
    shopRerollBase: 5,
    requiresMode: "easy",
    isEndless: false,
    name: { pt: "Modo Médio", en: "Medium Mode", es: "Modo Medio" },
    desc: {
      pt: "Alvos 1.05x • Regras padrão de Baladice • $4 iniciais.",
      en: "1.05x targets • Standard Baladice rules • Start with $4.",
      es: "Objetivos 1.05x • Reglas estándar • $4 iniciales.",
    },
  },
  {
    id: "hard",
    color: "#f97316",
    targetScale: 1.3,
    smallReward: false,
    rerollDelta: 0,
    handsDelta: 0,
    startingMoney: 4,
    shopPriceDelta: 0,
    shopRerollBase: 6,
    requiresMode: "medium",
    isEndless: false,
    name: { pt: "Modo Difícil", en: "Hard Mode", es: "Modo Difícil" },
    desc: {
      pt: "Alvos 1.3x • Small Blind sem $ base • Reroll na loja $6.",
      en: "1.3x targets • No Small Blind base $ • Shop reroll $6.",
      es: "Objetivos 1.3x • Ciega Pequeña sin $ base • Reroll tienda $6.",
    },
  },
  {
    id: "nightmare",
    color: "#ef4444",
    targetScale: 1.65,
    smallReward: false,
    rerollDelta: -1,
    handsDelta: 0,
    startingMoney: 3,
    shopPriceDelta: 1,
    shopRerollBase: 6,
    requiresMode: "hard",
    isEndless: false,
    name: { pt: "Modo Pesadelo", en: "Nightmare Mode", es: "Modo Pesadilla" },
    desc: {
      pt: "Alvos 1.65x • -1 Reroll por fase • Sem $ na Small Blind • Loja +$1.",
      en: "1.65x targets • -1 Reroll per phase • No Small Blind $ • Shop +$1.",
      es: "Objetivos 1.65x • -1 Reroll por fase • Sin $ en Pequeña • Tienda +$1.",
    },
  },
  {
    id: "endless",
    color: "#a855f7",
    targetScale: 1.1,
    smallReward: true,
    rerollDelta: 0,
    handsDelta: 0,
    startingMoney: 5,
    shopPriceDelta: 0,
    shopRerollBase: 5,
    requiresMode: "easy",
    isEndless: true,
    name: { pt: "Modo Infinito", en: "Endless Mode", es: "Modo Infinito" },
    desc: {
      pt: "Sem limite de Antes! Com slots cheios, a cada 3 fases escolha 1 de 2 novos Power-Ups para substituir um seu.",
      en: "No Ante cap! With full slots, every 3 phases pick 1 of 2 new Power-Ups to replace an owned one.",
      es: "¡Sin límite de Antes! Con espacios llenos, cada 3 fases elige 1 de 2 nuevos Power-Ups para reemplazar uno tuyo.",
    },
  },
];

export const MODE_MAP = Object.fromEntries(GAME_MODES.map((m) => [m.id, m]));

export const STAKES = GAME_MODES;
export const STAKE_MAP = {
  ...MODE_MAP,
  white: MODE_MAP.easy,
  red: MODE_MAP.medium,
  gold: MODE_MAP.hard,
};

export function isModeUnlocked(modeId, completedModes = [], unlockToken = null) {
  const mode = MODE_MAP[modeId];
  if (!mode) return false;
  if (isUnlockTokenValid(unlockToken)) return true;
  if (!mode.requiresMode) return true;
  return Array.isArray(completedModes) && completedModes.includes(mode.requiresMode);
}

export const ANTE_BASE_TARGETS = [120, 320, 780, 1800, 4200, 9500, 22000, 55000];

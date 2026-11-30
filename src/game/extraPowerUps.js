const HAND_LEVEL_STATS = {
  three_of_a_kind: { baseChips: 60, baseMult: 5, levelChips: 35, levelMult: 4 },
  harmony: { baseChips: 45, baseMult: 4, levelChips: 25, levelMult: 3 },
  straight: { baseChips: 35, baseMult: 3, levelChips: 20, levelMult: 2 },
  pair: { baseChips: 20, baseMult: 2, levelChips: 15, levelMult: 1 },
  high_die: { baseChips: 10, baseMult: 1, levelChips: 10, levelMult: 1 },
};

export const EXTRA_POWER_UPS = [
  {
    id: "lone_wolf",
    rarity: "common",
    cost: 4,
    accent: "#64748b",
    badge: "HIGH",
    name: { pt: "Lobo Solitário", en: "Lone Wolf", es: "Lobo Solitario" },
    desc: {
      pt: "+75 Chips e +10 Mult se a mão for Dado Alto.",
      en: "+75 Chips and +10 Mult if the hand is High Die.",
      es: "+75 Fichas y +10 Mult si la mano es Dado Alto.",
    },
  },
  {
    id: "cashback_die",
    rarity: "common",
    cost: 5,
    accent: "#10b981",
    badge: "+$1R",
    defaultMeta: { refundsLeft: 2 },
    name: { pt: "Reembolso", en: "Rebate Die", es: "Reembolso" },
    desc: {
      pt: "+30 Chips. Os 2 primeiros Rerolls de cada fase devolvem +$1.",
      en: "+30 Chips. First 2 Rerolls each phase refund +$1.",
      es: "+30 Fichas. Los 2 primeros Rerolls por fase devuelven +$1.",
    },
  },
  {
    id: "wee_roller",
    rarity: "common",
    cost: 5,
    accent: "#0d9488",
    badge: "1·2·3",
    defaultMeta: { chips: 0 },
    name: { pt: "Pequeno Notável", en: "Wee Roller", es: "Pequeño Granuja" },
    desc: {
      pt: "Cada dado 1, 2 ou 3 pontuado dá +6 Chips permanentes.",
      en: "Each scored 1, 2, or 3 die permanently adds +6 Chips.",
      es: "Cada 1, 2 o 3 puntuado suma +6 Fichas permanentes.",
    },
  },
  {
    id: "popcorn_die",
    rarity: "common",
    cost: 5,
    accent: "#f43f5e",
    badge: "POP",
    defaultMeta: { mult: 24 },
    name: { pt: "Pipoca Explosiva", en: "Popcorn Die", es: "Palomita Explosiva" },
    desc: {
      pt: "+24 Mult. Perde -6 Mult ao fim da fase (explode por +$4 ao zerar).",
      en: "+24 Mult. Loses -6 Mult each phase end (pops for +$4 at 0).",
      es: "+24 Mult. Pierde -6 Mult tras cada fase (estalla por +$4 al 0).",
    },
  },
  {
    id: "bull_dice",
    rarity: "uncommon",
    cost: 6,
    accent: "#eab308",
    badge: "$→C",
    name: { pt: "Touro Dourado", en: "Golden Bull", es: "Toro Dorado" },
    desc: {
      pt: "+5 Chips extras para cada $1 que você possuir.",
      en: "+5 extra Chips for every $1 you currently hold.",
      es: "+5 Fichas extra por cada $1 que tengas.",
    },
  },
  {
    id: "lucky_eleven",
    rarity: "uncommon",
    cost: 6,
    accent: "#8b5cf6",
    badge: "10-11",
    name: { pt: "Balança Onze", en: "Sweet Eleven", es: "Balanza Once" },
    desc: {
      pt: "×2.5 Mult se a soma dos 3 dados for exatamente 10 ou 11.",
      en: "×2.5 Mult if the sum of all 3 dice is 10 or 11.",
      es: "×2.5 Mult si la suma de los 3 dados es 10 u 11.",
    },
  },
  {
    id: "reroll_capacitor",
    rarity: "uncommon",
    cost: 6,
    accent: "#06b6d4",
    badge: "CAP⚡",
    defaultMeta: { charges: 0 },
    name: { pt: "Capacitor de Giro", en: "Reroll Capacitor", es: "Capacitor de Giro" },
    desc: {
      pt: "Cada Reroll acumula +1 carga (máx. 5). Próxima mão libera +20 Chips e +5 Mult por carga.",
      en: "Each Reroll stores +1 charge (max 5). Next hand unleashes +20 Chips & +5 Mult per charge.",
      es: "Cada Reroll guarda +1 carga (máx. 5). La siguiente mano libera +20 Fichas y +5 Mult por carga.",
    },
  },
  {
    id: "space_die",
    rarity: "uncommon",
    cost: 6,
    accent: "#38bdf8",
    badge: "SPACE",
    defaultMeta: { upgrades: 0 },
    name: { pt: "Dado Espacial", en: "Space Die", es: "Dado Espacial" },
    desc: {
      pt: "1 em 3 de chance de subir +1 Nível do tipo de mão jogada.",
      en: "1-in-3 chance to permanently upgrade the played hand type (+1 Level).",
      es: "1 en 3 de probabilidad de subir +1 Nivel de la mano jugada.",
    },
  },
  {
    id: "efficiency_core",
    rarity: "uncommon",
    cost: 6,
    accent: "#0ea5e9",
    badge: "SAVE×",
    name: { pt: "Reserva Tática", en: "Tactical Reserve", es: "Reserva Táctica" },
    desc: {
      pt: "×1 Mult base + 0.4× por cada Reroll restante ao jogar a mão.",
      en: "×1 Mult plus ×0.4 for each unused Reroll left when playing.",
      es: "×1 Mult más ×0.4 por cada Reroll restante al jugar.",
    },
  },
  {
    id: "midas_forge",
    rarity: "uncommon",
    cost: 7,
    accent: "#d97706",
    badge: "FORGE",
    name: { pt: "Forja de Midas", en: "Midas Forge", es: "Forja de Midas" },
    desc: {
      pt: "Converte todo dado 6 comum pontuado em Ouro. Dados de Ouro dão +5 Mult e +$1 ao pontuar.",
      en: "Turns unenhanced scored 6s into Gold. Scored Gold dice give +5 Mult and +$1.",
      es: "Convierte cada 6 normal puntuado en Oro. Los dados de Oro dan +5 Mult y +$1.",
    },
  },
  {
    id: "constellation",
    rarity: "uncommon",
    cost: 7,
    accent: "#6366f1",
    badge: "STAR",
    name: { pt: "Constelação", en: "Constellation", es: "Constelación" },
    desc: {
      pt: "×1 Mult base + 0.25× para cada nível extra somado nos 5 tipos de mão.",
      en: "×1 Mult plus ×0.25 for every Hand Level above 1 across all hands.",
      es: "×1 Mult más ×0.25 por cada nivel extra entre todas las manos.",
    },
  },
  {
    id: "chameleon_idol",
    rarity: "rare",
    cost: 8,
    accent: "#22c55e",
    badge: "IDOL",
    defaultMeta: { targetFace: 6 },
    name: { pt: "Ídolo Camaleão", en: "Chameleon Idol", es: "Ídolo Camaleón" },
    desc: {
      pt: "Escolhe uma face aleatória (1-6) a cada fase. Cada dado dela pontuado dá ×1.75 Mult.",
      en: "Picks a random face (1-6) each phase. Each scored match gives ×1.75 Mult.",
      es: "Elige una cara (1-6) cada fase. Cada dado coincidente puntuado da ×1.75 Mult.",
    },
  },
  {
    id: "obelisk",
    rarity: "rare",
    cost: 8,
    accent: "#78716c",
    badge: "OBLK",
    defaultMeta: { xMult: 1 },
    name: { pt: "Obelisco", en: "Obelisk", es: "Obelisco" },
    desc: {
      pt: "Ganha +×0.35 Mult por mão seguida que NÃO seja sua mais jogada; reinicia se repeti-la.",
      en: "Gains +×0.35 Mult per consecutive hand that is NOT your most-played hand; resets otherwise.",
      es: "Gana +×0.35 Mult por mano seguida que NO sea tu más jugada; se reinicia si la juegas.",
    },
  },
  {
    id: "dna_matrix",
    rarity: "rare",
    cost: 8,
    accent: "#ec4899",
    badge: "PRISM",
    name: { pt: "Matriz Prismática", en: "Prism Matrix", es: "Matriz Prismática" },
    desc: {
      pt: "×1 Mult base + 0.4× para cada Melhoria ou Edição presente nos seus 3 dados.",
      en: "×1 Mult plus ×0.4 for every Enhancement or Edition across your 3 dice.",
      es: "×1 Mult más ×0.4 por cada Mejora o Edición en tus 3 dados.",
    },
  },
  {
    id: "vampire",
    rarity: "rare",
    cost: 9,
    accent: "#be123c",
    badge: "VAMP",
    defaultMeta: { xMult: 1 },
    name: { pt: "Vampiro", en: "Vampire", es: "Vampiro" },
    desc: {
      pt: "Drena a Melhoria dos dados pontuados para ganhar +×0.4 Mult permanente.",
      en: "Drains Enhancements from scored dice to gain permanent +×0.4 Mult.",
      es: "Drena las Mejoras de los dados puntuados para ganar +×0.4 Mult permanente.",
    },
  },
  {
    id: "royal_crown",
    rarity: "legendary",
    cost: 11,
    accent: "#facc15",
    badge: "KING",
    name: { pt: "Coroa Real", en: "Royal Crown", es: "Corona Real" },
    desc: {
      pt: "Cada dado 5 ou 6 pontuado multiplica o Mult por ×2.",
      en: "Each scored 5 or 6 die gives ×2 Mult.",
      es: "Cada dado 5 o 6 puntuado otorga ×2 Mult.",
    },
  },
];

const EXTRA_POWER_UP_MAP = Object.fromEntries(EXTRA_POWER_UPS.map((p) => [p.id, p]));

function getMeta(pu) {
  const def = EXTRA_POWER_UP_MAP[pu?.id];
  return {
    ...(def?.defaultMeta || {}),
    ...(pu?.meta || {}),
  };
}

function withMeta(pu, updates) {
  return {
    ...pu,
    meta: {
      ...getMeta(pu),
      ...updates,
    },
  };
}

function formatMult(val) {
  const rounded = Math.round(val * 100) / 100;
  if (Number.isInteger(rounded) || Math.round(rounded * 10) === rounded * 10) {
    return rounded.toFixed(1);
  }
  return rounded.toFixed(2);
}

function loc(labels, langCode) {
  return labels[langCode] || labels.pt || labels.en;
}

function countDiceTraits(dice) {
  if (!Array.isArray(dice)) return 0;
  let traits = 0;
  for (const d of dice) {
    if (d?.enhancement && d.enhancement !== "none") traits += 1;
    if (d?.edition && d.edition !== "none") traits += 1;
  }
  return traits;
}

function computeExtraHandLevels(handLevels) {
  if (!handLevels) return 0;
  let extra = 0;
  for (const lv of Object.values(handLevels)) {
    extra += Math.max(0, (lv || 1) - 1);
  }
  return extra;
}

function getLevelStatsForHand(handId, level, bossId) {
  const def = HAND_LEVEL_STATS[handId] || HAND_LEVEL_STATS.high_die;
  let chips = def.baseChips + (level - 1) * def.levelChips;
  let mult = def.baseMult + (level - 1) * def.levelMult;
  if (bossId === "the_flint") {
    chips = Math.max(1, Math.ceil(chips / 2));
    mult = Math.max(1, Math.ceil(mult / 2));
  }
  return { chips, mult };
}

/**
 * Returns a short live status string for an extra power-up instance, or null.
 * @param {object} pu
 * @param {object} runState
 * @param {string} [langCode="pt"]
 * @returns {string|null}
 */
export function getExtraLiveLabel(pu, runState, langCode = "pt") {
  if (!pu) return null;
  const meta = getMeta(pu);

  switch (pu.id) {
    case "cashback_die": {
      const left = Math.max(0, meta.refundsLeft ?? 2);
      return `${left}/2 +$1`;
    }
    case "wee_roller":
      return `+${meta.chips || 0} Chips`;
    case "popcorn_die":
      return `+${Math.max(0, meta.mult ?? 24)} Mult`;
    case "bull_dice": {
      const money = Math.max(0, runState?.money || 0);
      return `$${money} → +${money * 5}C`;
    }
    case "lucky_eleven": {
      const dice = runState?.dice;
      if (!Array.isArray(dice) || dice.length === 0) return null;
      if (runState?.blindState?.hiddenThird) return "Σ=? (10-11)";
      const sum = dice.reduce((acc, d) => acc + (d?.value || 0), 0);
      return sum === 10 || sum === 11 ? `Σ=${sum} ✓` : `Σ=${sum} (10-11)`;
    }
    case "reroll_capacitor": {
      const charges = Math.max(0, meta.charges || 0);
      return charges > 0 ? `⚡ ${charges}/5 (+${charges * 5}M)` : "⚡ 0/5";
    }
    case "space_die": {
      const upgrades = meta.upgrades || 0;
      return loc(
        {
          pt: `+${upgrades} Nív.`,
          en: `+${upgrades} Lv`,
          es: `+${upgrades} Niv.`,
        },
        langCode
      );
    }
    case "efficiency_core": {
      if (!runState?.blindState) return null;
      const rerolls = Math.max(0, runState.blindState.rerollsLeft ?? 0);
      return `×${formatMult(1 + rerolls * 0.4)} Mult`;
    }
    case "midas_forge": {
      const goldCount = Array.isArray(runState?.dice)
        ? runState.dice.filter((d) => d?.enhancement === "gold").length
        : 0;
      return loc(
        {
          pt: `${goldCount}/3 Ouro`,
          en: `${goldCount}/3 Gold`,
          es: `${goldCount}/3 Oro`,
        },
        langCode
      );
    }
    case "constellation": {
      const extraLevels = computeExtraHandLevels(runState?.handLevels);
      return `×${formatMult(1 + extraLevels * 0.25)} Mult`;
    }
    case "chameleon_idol": {
      const face = meta.targetFace ?? 6;
      return loc(
        {
          pt: `Alvo: ${face}`,
          en: `Target: ${face}`,
          es: `Meta: ${face}`,
        },
        langCode
      );
    }
    case "obelisk":
      return `×${formatMult(meta.xMult ?? 1)} Mult`;
    case "dna_matrix": {
      const traits = countDiceTraits(runState?.dice);
      return `×${formatMult(1 + traits * 0.4)} Mult`;
    }
    case "vampire":
      return `×${formatMult(meta.xMult ?? 1)} Mult`;
    default:
      return null;
  }
}

/**
 * Applies start-of-blind updates for a single power-up instance.
 * Signature: applyExtraBlindStart(pu, runState, blind, rng)
 * @param {object} pu
 * @param {...any} rest
 * @returns {object}
 */
export function applyExtraBlindStart(pu, ...rest) {
  if (!pu) return pu;
  const rng = typeof rest[2] === "function" ? rest[2] : Math.random;

  if (pu.id === "chameleon_idol") {
    const targetFace = Math.floor(rng() * 6) + 1;
    return withMeta(pu, { targetFace });
  }

  if (pu.id === "cashback_die") {
    return withMeta(pu, { refundsLeft: 2 });
  }

  return pu;
}

/**
 * Applies reroll updates for a single power-up instance.
 * Signature: applyExtraReroll(pu, runState, blind, dice, rng)
 * @param {object} pu
 * @param {...any} rest
 * @returns {{ pu: object, moneyDelta: number, dice: Array }}
 */
export function applyExtraReroll(pu, ...rest) {
  const dice = Array.isArray(rest[2]) ? rest[2] : [];
  if (!pu) {
    return { pu, moneyDelta: 0, dice };
  }

  const meta = getMeta(pu);

  if (pu.id === "cashback_die") {
    const left = meta.refundsLeft ?? 2;
    if (left > 0) {
      return {
        pu: withMeta(pu, { refundsLeft: left - 1 }),
        moneyDelta: 1,
        dice,
      };
    }
  }

  if (pu.id === "reroll_capacitor") {
    const nextCharges = Math.min(5, (meta.charges || 0) + 1);
    if (nextCharges !== (meta.charges || 0)) {
      return {
        pu: withMeta(pu, { charges: nextCharges }),
        moneyDelta: 0,
        dice,
      };
    }
  }

  return { pu, moneyDelta: 0, dice };
}

/**
 * Applies per-scored-die effects for an extra power-up instance.
 * @param {{ pu: object, die: object, dieIndex?: number, runState?: object, blind?: object, rng?: Function }} params
 * @returns {{ chipsAdd: number, multAdd: number, multMul: number, moneyAdd: number, updatedDie: object, updatedPu: object, note: string|null }}
 */
export function applyExtraScoreDie({ pu, die }) {
  const empty = {
    chipsAdd: 0,
    multAdd: 0,
    multMul: 1,
    moneyAdd: 0,
    updatedDie: die,
    updatedPu: pu,
    note: null,
  };
  if (!pu || !die) return empty;

  const meta = getMeta(pu);

  switch (pu.id) {
    case "wee_roller": {
      if (die.value >= 1 && die.value <= 3) {
        return {
          ...empty,
          updatedPu: withMeta(pu, { chips: (meta.chips || 0) + 6 }),
          note: "+6C",
        };
      }
      return empty;
    }
    case "midas_forge": {
      let nextDie = die;
      let note = null;
      if (die.value === 6 && (!die.enhancement || die.enhancement === "none")) {
        nextDie = { ...die, enhancement: "gold" };
        note = "→GOLD";
      }
      if (nextDie.enhancement === "gold") {
        return {
          ...empty,
          multAdd: 5,
          moneyAdd: 1,
          updatedDie: nextDie,
          note,
        };
      }
      return empty;
    }
    case "chameleon_idol": {
      const targetFace = meta.targetFace ?? 6;
      if (die.value === targetFace) {
        return {
          ...empty,
          multMul: 1.75,
        };
      }
      return empty;
    }
    case "vampire": {
      if (die.enhancement && die.enhancement !== "none") {
        const nextX = Number(((meta.xMult ?? 1) + 0.4).toFixed(2));
        return {
          ...empty,
          updatedDie: { ...die, enhancement: "none" },
          updatedPu: withMeta(pu, { xMult: nextX }),
          note: "+×0.4",
        };
      }
      return empty;
    }
    case "royal_crown": {
      if (die.value === 5 || die.value === 6) {
        return {
          ...empty,
          multMul: 2,
        };
      }
      return empty;
    }
    default:
      return empty;
  }
}

/**
 * Applies hand-level scoring effects for an extra power-up instance.
 * @param {{ pu: object, runState?: object, blind?: object, dice?: Array, handId?: string, scoringIndices?: Array, chips?: number, mult?: number, rng?: Function }} params
 * @returns {{ chipsAdd: number, multAdd: number, multMul: number, moneyAdd: number, updatedPu: object, updatedDice: Array|null, updatedHandLevels: object|null, note: string|null }}
 */
export function applyExtraScoreHand({
  pu,
  runState,
  blind,
  dice,
  handId,
  rng = Math.random,
}) {
  const empty = {
    chipsAdd: 0,
    multAdd: 0,
    multMul: 1,
    moneyAdd: 0,
    updatedPu: pu,
    updatedDice: null,
    updatedHandLevels: null,
    note: null,
  };
  if (!pu) return empty;

  const meta = getMeta(pu);
  const currentDice = Array.isArray(dice) ? dice : runState?.dice || [];

  switch (pu.id) {
    case "lone_wolf": {
      if (handId === "high_die") {
        return { ...empty, chipsAdd: 75, multAdd: 10 };
      }
      return empty;
    }
    case "cashback_die":
      return { ...empty, chipsAdd: 30 };
    case "wee_roller": {
      const chipsAdd = meta.chips || 0;
      return chipsAdd > 0 ? { ...empty, chipsAdd } : empty;
    }
    case "popcorn_die": {
      const multAdd = Math.max(0, meta.mult ?? 24);
      return multAdd > 0 ? { ...empty, multAdd } : empty;
    }
    case "bull_dice": {
      const money = Math.max(0, runState?.money || 0);
      return money > 0 ? { ...empty, chipsAdd: money * 5 } : empty;
    }
    case "lucky_eleven": {
      const sum = currentDice.reduce((acc, d) => acc + (d?.value || 0), 0);
      if (sum === 10 || sum === 11) {
        return { ...empty, multMul: 2.5 };
      }
      return empty;
    }
    case "reroll_capacitor": {
      const charges = Math.max(0, meta.charges || 0);
      if (charges > 0) {
        return {
          ...empty,
          chipsAdd: charges * 20,
          multAdd: charges * 5,
          updatedPu: withMeta(pu, { charges: 0 }),
          note: `⚡+${charges * 5}M`,
        };
      }
      return empty;
    }
    case "space_die": {
      if (handId && rng() < 1 / 3) {
        const prevLevels = runState?.handLevels || {};
        const curLevel = prevLevels[handId] || 1;
        const bossId = blind?.bossId || null;
        const before = getLevelStatsForHand(handId, curLevel, bossId);
        const after = getLevelStatsForHand(handId, curLevel + 1, bossId);
        return {
          ...empty,
          chipsAdd: Math.max(0, after.chips - before.chips),
          multAdd: Math.max(0, after.mult - before.mult),
          updatedPu: withMeta(pu, { upgrades: (meta.upgrades || 0) + 1 }),
          updatedHandLevels: {
            ...prevLevels,
            [handId]: curLevel + 1,
          },
          note: "LV+1",
        };
      }
      return empty;
    }
    case "efficiency_core": {
      const rerolls = Math.max(0, blind?.rerollsLeft ?? 0);
      const multMul = Number((1 + rerolls * 0.4).toFixed(2));
      return multMul > 1 ? { ...empty, multMul } : empty;
    }
    case "constellation": {
      const extraLevels = computeExtraHandLevels(runState?.handLevels);
      const multMul = Number((1 + extraLevels * 0.25).toFixed(2));
      return multMul > 1 ? { ...empty, multMul } : empty;
    }
    case "obelisk": {
      const counts = runState?.handPlayCounts || {};
      const values = Object.values(counts);
      const maxCount = values.length > 0 ? Math.max(0, ...values) : 0;
      const currentCount = counts[handId] || 0;
      const isMostPlayed = maxCount > 0 && currentCount >= maxCount;

      if (isMostPlayed) {
        const prevX = meta.xMult ?? 1;
        return {
          ...empty,
          multMul: 1,
          updatedPu: withMeta(pu, { xMult: 1 }),
          note: prevX > 1 ? "RESET" : null,
        };
      }

      const nextX = Number(((meta.xMult ?? 1) + 0.35).toFixed(2));
      return {
        ...empty,
        multMul: nextX,
        updatedPu: withMeta(pu, { xMult: nextX }),
        note: "+×0.35",
      };
    }
    case "dna_matrix": {
      const traits = countDiceTraits(currentDice);
      const multMul = Number((1 + traits * 0.4).toFixed(2));
      return multMul > 1 ? { ...empty, multMul } : empty;
    }
    case "vampire": {
      const multMul = meta.xMult ?? 1;
      return multMul > 1 ? { ...empty, multMul } : empty;
    }
    default:
      return empty;
  }
}

/**
 * Applies end-of-phase effects for an extra power-up instance.
 * @param {{ pu: object, runState?: object, lastHandId?: string, rng?: Function }} params
 * @returns {{ updatedPu: object, updatedHandLevels: object|null, moneyDelta: number, consumed: boolean }}
 */
export function applyExtraEndOfPhase({ pu }) {
  const base = {
    updatedPu: pu,
    updatedHandLevels: null,
    moneyDelta: 0,
    consumed: false,
  };
  if (!pu) return base;

  if (pu.id === "popcorn_die") {
    const meta = getMeta(pu);
    const nextMult = (meta.mult ?? 24) - 6;
    if (nextMult <= 0) {
      return {
        updatedPu: withMeta(pu, { mult: 0 }),
        updatedHandLevels: null,
        moneyDelta: 4,
        consumed: true,
      };
    }
    return {
      updatedPu: withMeta(pu, { mult: nextMult }),
      updatedHandLevels: null,
      moneyDelta: 0,
      consumed: false,
    };
  }

  return base;
}

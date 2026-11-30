import {
  ANTE_BASE_TARGETS,
  BOSS_BLINDS,
  BOSS_MAP,
  DEFAULT_HANDS,
  DEFAULT_POWERUP_SLOTS,
  DEFAULT_REROLLS,
  FORGE_ITEMS,
  HAND_MAP,
  HAND_TYPES,
  PLANETS,
  POWER_UPS,
  POWER_UP_MAP,
  SKIP_TAGS,
  STAKE_MAP,
  VOUCHERS,
} from "./constants.js";
import {
  applyExtraBlindStart,
  applyExtraEndOfPhase,
  applyExtraReroll,
  applyExtraScoreDie,
  applyExtraScoreHand,
} from "./extraPowerUps.js";

let uidCounter = 1;
export function nextUid(prefix = "pu") {
  uidCounter += 1;
  return `${prefix}_${Date.now()}_${uidCounter}_${Math.floor(Math.random() * 10000)}`;
}

export function createInitialDice() {
  return [0, 1, 2].map((index) => ({
    index,
    value: Math.floor(Math.random() * 6) + 1,
    locked: false,
    enhancement: "none",
    edition: "none",
    extraChips: 0,
  }));
}

export function rollSingleDieValue(die, rng = Math.random) {
  let raw = Math.floor(rng() * 6) + 1;
  if (die.enhancement === "loaded") {
    raw = Math.min(6, raw + 1);
  }
  return raw;
}

export function rollUnlockedDice(dice, lockedFlags, rng = Math.random) {
  return dice.map((d, idx) => {
    const isLocked = lockedFlags ? lockedFlags[idx] : d.locked;
    if (isLocked) return d;
    return {
      ...d,
      value: rollSingleDieValue(d, rng),
    };
  });
}

export function getBlindTarget(ante, blindType, stakeId = "easy", bossId = null) {
  const stake = STAKE_MAP[stakeId] || STAKE_MAP.easy;
  let base;
  if (ante <= ANTE_BASE_TARGETS.length) {
    base = ANTE_BASE_TARGETS[ante - 1];
  } else {
    const last = ANTE_BASE_TARGETS[ANTE_BASE_TARGETS.length - 1];
    base = Math.round(last * Math.pow(2.45, ante - ANTE_BASE_TARGETS.length));
  }

  let mult = 1;
  if (blindType === "big") mult = 1.5;
  if (blindType === "boss") {
    const boss = BOSS_MAP[bossId];
    mult = boss ? boss.targetMult : 2.0;
  }

  const raw = Math.round((base * mult * stake.targetScale) / 5) * 5;
  return Math.max(100, raw);
}

export function pickBossForAnte(ante, previousBossIds = [], rng = Math.random) {
  if (ante === 8) return "crimson_heart";
  const pool = BOSS_BLINDS.filter(
    (b) => b.minAnte <= ante && !previousBossIds.includes(b.id)
  );
  const candidates = pool.length > 0 ? pool : BOSS_BLINDS.filter((b) => b.minAnte <= ante);
  return candidates[Math.floor(rng() * candidates.length)].id;
}

export function pickSkipTag(rng = Math.random) {
  return SKIP_TAGS[Math.floor(rng() * SKIP_TAGS.length)].id;
}

export function createNewRunState(stakeId = "easy", rng = Math.random) {
  const mode = STAKE_MAP[stakeId] || STAKE_MAP.easy;
  const handLevels = {};
  const handPlayCounts = {};
  for (const h of HAND_TYPES) {
    handLevels[h.id] = 1;
    handPlayCounts[h.id] = 0;
  }

  const bossId = pickBossForAnte(1, [], rng);

  return {
    stakeId: mode.id,
    ante: 1,
    phaseNumber: 1,
    blindsCleared: 0,
    endless: Boolean(mode.isEndless),
    endlessBlindsCleared: 0,
    money: mode.startingMoney ?? 4,
    maxPowerUpSlots: DEFAULT_POWERUP_SLOTS,
    bonusHands: mode.handsDelta || 0,
    bonusRerolls: 0,
    shopDiscount: 0,
    interestCap: 5,
    powerUps: [],
    vouchers: [],
    dice: createInitialDice(),
    handLevels,
    handPlayCounts,
    usedBossIds: [bossId],
    anteBlinds: {
      small: { status: "current", skipTag: pickSkipTag(rng) },
      big: { status: "upcoming", skipTag: pickSkipTag(rng) },
      boss: { status: "upcoming", bossId },
    },
    currentBlindType: "small",
    stage: "blind_select", // blind_select | playing | reward | shop | victory | gameover
    blindState: null,
    rewardState: null,
    shopState: null,
    totalScore: 0,
    bestHandScore: 0,
    nextPhaseBonusRerolls: 0,
    nextRewardGuaranteeRare: false,
  };
}

export function getActivePowerUpIds(powerUps, disabledIndex = -1) {
  return new Set(
    powerUps
      .filter((_, idx) => idx !== disabledIndex)
      .map((p) => p.id)
  );
}

export function evaluateDiceHand(dice, powerUps = [], disabledIndex = -1) {
  const activeIds = getActivePowerUpIds(powerUps, disabledIndex);
  const hasSplash = activeIds.has("splash");
  const hasShortcut = activeIds.has("shortcut");
  const hasParityMaster = activeIds.has("parity_master");

  const values = dice.map((d) => d.value);
  const freq = {};
  for (const v of values) {
    freq[v] = (freq[v] || 0) + 1;
  }

  // 1. Three of a kind
  const tripleVal = Object.keys(freq).find((k) => freq[k] === 3);
  if (tripleVal) {
    return {
      handId: "three_of_a_kind",
      scoringIndices: [0, 1, 2],
    };
  }

  // 2. Harmony (1-3-5 or 2-4-6; or any 3 all-even / all-odd with parity_master)
  const sorted = [...values].sort((a, b) => a - b);
  const unique = [...new Set(sorted)];
  const allEven = values.every((v) => v % 2 === 0);
  const allOdd = values.every((v) => v % 2 === 1);
  const isStrictHarmony =
    unique.length === 3 &&
    ((unique[0] === 1 && unique[1] === 3 && unique[2] === 5) ||
      (unique[0] === 2 && unique[1] === 4 && unique[2] === 6));

  if (isStrictHarmony || (hasParityMaster && (allEven || allOdd))) {
    return {
      handId: "harmony",
      scoringIndices: [0, 1, 2],
    };
  }

  // 3. Straight
  const isStrictStraight =
    unique.length === 3 && unique[1] === unique[0] + 1 && unique[2] === unique[1] + 1;
  const isGapStraight = hasShortcut && unique.length === 3 && unique[2] - unique[0] <= 3;

  if (isStrictStraight || isGapStraight) {
    return {
      handId: "straight",
      scoringIndices: [0, 1, 2],
    };
  }

  // 4. Pair
  const pairVal = Object.keys(freq).find((k) => freq[k] === 2);
  if (pairVal) {
    const numVal = Number(pairVal);
    const pairIndices = dice
      .map((d, idx) => (d.value === numVal ? idx : -1))
      .filter((idx) => idx !== -1);
    return {
      handId: "pair",
      scoringIndices: hasSplash ? [0, 1, 2] : pairIndices,
    };
  }

  // 5. High Die
  let bestIdx = 0;
  for (let i = 1; i < dice.length; i += 1) {
    if (dice[i].value > dice[bestIdx].value) {
      bestIdx = i;
    }
  }
  return {
    handId: "high_die",
    scoringIndices: hasSplash ? [0, 1, 2] : [bestIdx],
  };
}

export function getHandStats(handId, handLevels, bossId = null) {
  const def = HAND_MAP[handId] || HAND_MAP.high_die;
  const level = handLevels?.[handId] || 1;
  let chips = def.baseChips + (level - 1) * def.levelChips;
  let mult = def.baseMult + (level - 1) * def.levelMult;

  if (bossId === "the_flint") {
    chips = Math.max(1, Math.ceil(chips / 2));
    mult = Math.max(1, Math.ceil(mult / 2));
  }

  return { level, chips, mult };
}

export function startBlind(runState, blindType, rng = Math.random) {
  const stake = STAKE_MAP[runState.stakeId] || STAKE_MAP.easy;
  const bossId =
    blindType === "boss" ? runState.anteBlinds.boss.bossId : null;
  const target = getBlindTarget(runState.ante, blindType, runState.stakeId, bossId);

  let hands = DEFAULT_HANDS + (runState.bonusHands || 0);
  let rerolls = Math.max(0, DEFAULT_REROLLS + (runState.bonusRerolls || 0) + stake.rerollDelta + (runState.nextPhaseBonusRerolls || 0));

  for (const pu of runState.powerUps) {
    if (pu.id === "juggler") rerolls += 1;
    if (pu.id === "burglar") {
      hands += 2;
      rerolls = Math.max(0, rerolls - 2);
    }
  }

  if (bossId === "the_needle") {
    hands = 2;
  }

  const rolledDice = runState.dice.map((d) => ({
    ...d,
    locked: false,
    value: rollSingleDieValue(d, rng),
  }));

  let disabledPowerUpIndex = -1;
  if (bossId === "crimson_heart" && runState.powerUps.length > 0) {
    disabledPowerUpIndex = Math.floor(rng() * runState.powerUps.length);
  }

  const nextPowerUps = runState.powerUps.map((pu) =>
    applyExtraBlindStart(pu, runState, { blindType, bossId, target }, rng)
  );

  return {
    ...runState,
    currentBlindType: blindType,
    stage: "playing",
    nextPhaseBonusRerolls: 0,
    powerUps: nextPowerUps,
    dice: rolledDice,
    blindState: {
      blindType,
      bossId,
      target,
      score: 0,
      handsLeft: hands,
      maxHands: hands,
      rerollsLeft: rerolls,
      lastHandType: null,
      hiddenThird: bossId === "the_fog",
      disabledPowerUpIndex,
    },
  };
}

function getEffectivePowerUpIndex(idx, powerUps, disabledIndex) {
  const pu = powerUps[idx];
  if (!pu || idx === disabledIndex) return -1;
  if (pu.id === "blueprint") {
    const rightIdx = idx + 1;
    if (rightIdx < powerUps.length && rightIdx !== disabledIndex && powerUps[rightIdx].id !== "blueprint") {
      return rightIdx;
    }
    return -1;
  }
  return idx;
}

export function scoreCurrentHand(runState, rng = Math.random) {
  const blind = runState.blindState;
  const bossId = blind.bossId;
  const disabledIdx = blind.disabledPowerUpIndex ?? -1;
  const evaluation = evaluateDiceHand(runState.dice, runState.powerUps, disabledIdx);
  const { handId, scoringIndices } = evaluation;

  // The Eye blocks repeating exact same hand type twice in a row
  const blockedRepeat = bossId === "the_eye" && blind.lastHandType === handId;

  const updatedPlayCounts = {
    ...runState.handPlayCounts,
    [handId]: (runState.handPlayCounts[handId] || 0) + 1,
  };

  let { chips, mult } = getHandStats(handId, runState.handLevels, bossId);
  let earnedMoney = 0;
  const steps = [];

  if (blockedRepeat) {
    steps.push({
      type: "blocked",
      chips: 0,
      mult: 0,
      label: "0 (Repeat!)",
    });
    return {
      handId,
      scoringIndices: [],
      steps,
      finalChips: 0,
      finalMult: 0,
      handScore: 0,
      earnedMoney: 0,
      shatteredIndices: [],
      updatedDice: runState.dice,
      updatedPowerUps: runState.powerUps,
      updatedPlayCounts,
      blockedRepeat: true,
    };
  }

  steps.push({
    type: "base",
    handId,
    chips,
    mult,
  });

  // Clone dice, handLevels & powerUps for state mutations (Hiker, Glass break, scaling Jokers)
  const nextDice = runState.dice.map((d) => ({ ...d }));
  const nextPowerUps = runState.powerUps.map((p) => ({ ...p }));
  let nextHandLevels = { ...runState.handLevels };
  const shatteredIndices = [];

  const activeIds = getActivePowerUpIds(nextPowerUps, disabledIdx);
  const hasEvenSteven = activeIds.has("even_steven");
  const hasOddTodd = activeIds.has("odd_todd");
  const hasSixthSense = activeIds.has("sixth_sense");
  const hasTinyHack = activeIds.has("tiny_hack");
  const hasRoyalEncore = activeIds.has("sock_buskin");

  // Count how many copies of die-trigger powerups exist (including Blueprint copies!)
  let hikerStacks = 0;
  let evenStacks = 0;
  let oddStacks = 0;
  let sixthStacks = 0;
  let tinyHackStacks = 0;
  let royalEncoreStacks = 0;

  for (let i = 0; i < nextPowerUps.length; i += 1) {
    const effIdx = getEffectivePowerUpIndex(i, nextPowerUps, disabledIdx);
    if (effIdx === -1) continue;
    const pid = nextPowerUps[effIdx].id;
    if (pid === "hiker") hikerStacks += 1;
    if (pid === "even_steven") evenStacks += 1;
    if (pid === "odd_todd") oddStacks += 1;
    if (pid === "sixth_sense") sixthStacks += 1;
    if (pid === "tiny_hack") tinyHackStacks += 1;
    if (pid === "sock_buskin") royalEncoreStacks += 1;
  }

  // Score each scoring die (+ retriggers)
  for (const dIdx of scoringIndices) {
    const die = nextDice[dIdx];
    let triggers = 1;
    if (hasTinyHack && (die.value === 1 || die.value === 2)) triggers += tinyHackStacks;
    if (hasRoyalEncore && (die.value === 5 || die.value === 6)) triggers += royalEncoreStacks;

    for (let tNum = 0; tNum < triggers; tNum += 1) {
      let cAdd = bossId === "the_anchor" && die.value === 6 ? 0 : die.value;
      cAdd += die.extraChips || 0;
      let mAdd = 0;
      let mMul = 1;
      let cashAdd = 0;

      if (hikerStacks > 0) {
        die.extraChips = (die.extraChips || 0) + 4 * hikerStacks;
        cAdd += 4 * hikerStacks;
      }

      if (die.enhancement === "bonus") cAdd += 25;
      if (die.enhancement === "mult") mAdd += 5;
      if (die.enhancement === "glass") mMul *= 2;
      if (die.enhancement === "lucky") {
        if (rng() < 0.25) mAdd += 15;
        if (rng() < 1 / 6) cashAdd += 4;
      }

      if (die.edition === "foil") cAdd += 45;
      if (die.edition === "holo") mAdd += 8;
      if (die.edition === "poly") mMul *= 1.5;

      if (hasEvenSteven && die.value % 2 === 0) mAdd += 5 * evenStacks;
      if (hasOddTodd && die.value % 2 === 1) cAdd += 35 * oddStacks;
      if (hasSixthSense && die.value === 6) {
        mAdd += 6 * sixthStacks;
        cAdd += 20 * sixthStacks;
      }

      const dieNotes = [];
      for (let i = 0; i < nextPowerUps.length; i += 1) {
        const effIdx = getEffectivePowerUpIndex(i, nextPowerUps, disabledIdx);
        if (effIdx === -1) continue;
        const sourcePu = nextPowerUps[effIdx];
        const extraDieRes = applyExtraScoreDie({
          pu: sourcePu,
          die: nextDice[dIdx],
          dieIndex: dIdx,
          runState,
          blind,
          rng,
        });
        cAdd += extraDieRes.chipsAdd || 0;
        mAdd += extraDieRes.multAdd || 0;
        if (extraDieRes.multMul && extraDieRes.multMul !== 1) {
          mMul *= extraDieRes.multMul;
        }
        cashAdd += extraDieRes.moneyAdd || 0;
        if (extraDieRes.updatedDie && extraDieRes.updatedDie !== nextDice[dIdx]) {
          nextDice[dIdx] = extraDieRes.updatedDie;
        }
        if (extraDieRes.updatedPu && extraDieRes.updatedPu !== sourcePu) {
          nextPowerUps[effIdx] = extraDieRes.updatedPu;
        }
        if (extraDieRes.note) {
          dieNotes.push(extraDieRes.note);
        }
      }

      chips += cAdd;
      mult += mAdd;
      if (mMul !== 1) mult = Number((mult * mMul).toFixed(2));
      earnedMoney += cashAdd;

      steps.push({
        type: "die",
        dieIndex: dIdx,
        retrigger: tNum > 0,
        chipsAdd: cAdd,
        multAdd: mAdd,
        multMul: mMul,
        moneyAdd: cashAdd,
        note: dieNotes.length > 0 ? dieNotes.join(" ") : null,
        chips,
        mult,
      });
    }

    if (nextDice[dIdx].enhancement === "glass" && rng() < 1 / 6) {
      nextDice[dIdx].enhancement = "none";
      shatteredIndices.push(dIdx);
      steps.push({
        type: "shatter",
        dieIndex: dIdx,
        chips,
        mult,
      });
    }
  }

  // Update scaling power-ups that scale on play BEFORE applying their current bonuses
  const hasPairOrTriple = handId === "pair" || handId === "three_of_a_kind";
  const isStraightOrHarmony = handId === "straight" || handId === "harmony";
  const allEven = nextDice.every((d) => d.value % 2 === 0);
  const allOdd = nextDice.every((d) => d.value % 2 === 1);

  for (let i = 0; i < nextPowerUps.length; i += 1) {
    if (i === disabledIdx) continue;
    const pu = nextPowerUps[i];
    if (pu.id === "snowball" && hasPairOrTriple) {
      pu.bonusChips = (pu.bonusChips || 0) + 12;
    }
    if (pu.id === "green_die") {
      pu.bonusMult = (pu.bonusMult || 0) + 2;
    }
  }

  // Trigger Power-Ups left to right
  for (let i = 0; i < nextPowerUps.length; i += 1) {
    if (i === disabledIdx) {
      steps.push({
        type: "powerup_disabled",
        powerUpIndex: i,
        chips,
        mult,
      });
      continue;
    }

    const effIdx = getEffectivePowerUpIndex(i, nextPowerUps, disabledIdx);
    if (effIdx === -1) continue;

    const sourcePu = nextPowerUps[effIdx];
    let cAdd = 0;
    let mAdd = 0;
    let mMul = 1;

    switch (sourcePu.id) {
      case "classic_joker":
        mAdd += 5;
        break;
      case "iron_die":
        cAdd += 50;
        break;
      case "dynamic_duo":
        if (hasPairOrTriple) mAdd += 12;
        break;
      case "sly_roller":
        if (hasPairOrTriple) cAdd += 75;
        break;
      case "long_stride":
        if (handId === "straight") mAdd += 16;
        break;
      case "runner_chips":
        if (handId === "straight") cAdd += 100;
        break;
      case "parity_beat":
        if (handId === "harmony") mAdd += 22;
        break;
      case "triple_threat":
        if (handId === "three_of_a_kind") mAdd += 30;
        break;
      case "snowball":
        cAdd += sourcePu.bonusChips || 0;
        break;
      case "loaded_fate":
        mAdd += sourcePu.bonusMult || 0;
        break;
      case "green_die":
        mAdd += sourcePu.bonusMult || 0;
        break;
      case "supernova":
        mAdd += (updatedPlayCounts[handId] || 1) * 2;
        break;
      case "acrobat":
        if (blind.handsLeft === 1) mMul *= 2.5;
        break;
      case "the_duo":
        if (hasPairOrTriple) mMul *= 2;
        break;
      case "the_order":
        if (isStraightOrHarmony) mMul *= 2.5;
        break;
      case "blackboard":
        if (allEven || allOdd) mMul *= 2;
        break;
      case "cavendish":
        mMul *= 3;
        break;
      case "stencil": {
        const emptySlots = Math.max(0, runState.maxPowerUpSlots - nextPowerUps.length);
        mMul *= 1 + emptySlots * 0.5;
        break;
      }
      case "juggler":
        cAdd += 15;
        break;
      default:
        break;
    }

    const extraHandRes = applyExtraScoreHand({
      pu: sourcePu,
      runState: { ...runState, handLevels: nextHandLevels },
      blind,
      dice: nextDice,
      handId,
      scoringIndices,
      chips,
      mult,
      rng,
    });

    cAdd += extraHandRes.chipsAdd || 0;
    mAdd += extraHandRes.multAdd || 0;
    if (extraHandRes.multMul && extraHandRes.multMul !== 1) {
      mMul *= extraHandRes.multMul;
    }
    const cashAdd = extraHandRes.moneyAdd || 0;
    earnedMoney += cashAdd;

    if (extraHandRes.updatedPu && extraHandRes.updatedPu !== sourcePu) {
      nextPowerUps[effIdx] = extraHandRes.updatedPu;
    }
    if (extraHandRes.updatedHandLevels) {
      nextHandLevels = extraHandRes.updatedHandLevels;
    }

    if (cAdd !== 0 || mAdd !== 0 || mMul !== 1 || cashAdd !== 0 || extraHandRes.note) {
      chips += cAdd;
      mult += mAdd;
      if (mMul !== 1) mult = Number((mult * mMul).toFixed(2));

      steps.push({
        type: "powerup",
        powerUpIndex: i,
        copiedIndex: effIdx !== i ? effIdx : null,
        chipsAdd: cAdd,
        multAdd: mAdd,
        multMul: mMul,
        moneyAdd: cashAdd,
        note: extraHandRes.note || null,
        chips,
        mult,
      });
    }
  }

  const finalMult = Math.max(1, Math.round(mult * 10) / 10);
  const handScore = Math.round(chips * finalMult);

  steps.push({
    type: "final",
    chips,
    mult: finalMult,
    handScore,
  });

  return {
    handId,
    scoringIndices,
    steps,
    finalChips: chips,
    finalMult,
    handScore,
    earnedMoney,
    shatteredIndices,
    updatedDice: nextDice,
    updatedPowerUps: nextPowerUps,
    updatedPlayCounts,
    updatedHandLevels: nextHandLevels,
    blockedRepeat: false,
  };
}

export function createPowerUpInstance(powerUpId) {
  const def = POWER_UP_MAP[powerUpId];
  return {
    instanceId: nextUid("pu"),
    id: powerUpId,
    bonusChips: 0,
    bonusMult: 0,
    sellBonus: 0,
    baseSellValue: Math.max(1, Math.floor((def?.cost || 4) / 2)),
    ...(def?.defaultMeta ? { meta: { ...def.defaultMeta } } : {}),
  };
}

export function getPowerUpSellValue(pu) {
  return (pu.baseSellValue || 2) + (pu.sellBonus || 0);
}

export function pickWeightedPowerUpIds(count, excludeIds = [], guaranteeRare = false, rng = Math.random) {
  const available = POWER_UPS.filter((p) => !excludeIds.includes(p.id));
  const pool = available.length >= count ? available : [...POWER_UPS];
  const chosen = [];

  for (let i = 0; i < count; i += 1) {
    const remaining = pool.filter((p) => !chosen.includes(p.id));
    if (remaining.length === 0) break;

    let filtered = remaining;
    if (i === 0 && guaranteeRare) {
      const rares = remaining.filter((p) => p.rarity === "rare" || p.rarity === "legendary");
      if (rares.length > 0) filtered = rares;
    } else {
      const roll = rng();
      const targetRarity =
        roll < 0.04
          ? "legendary"
          : roll < 0.18
            ? "rare"
            : roll < 0.5
              ? "uncommon"
              : "common";
      const byRarity = remaining.filter((p) => p.rarity === targetRarity);
      if (byRarity.length > 0) filtered = byRarity;
    }

    const pick = filtered[Math.floor(rng() * filtered.length)];
    chosen.push(pick.id);
  }
  return chosen;
}

export function calculatePhaseCashout(runState, blindType, remainingHands) {
  const stake = STAKE_MAP[runState.stakeId] || STAKE_MAP.easy;
  let baseReward = 0;
  if (blindType === "small") baseReward = stake.smallReward ? 3 : 0;
  if (blindType === "big") baseReward = 4;
  if (blindType === "boss") baseReward = 5;

  const handsBonus = Math.max(0, remainingHands);
  const rawInterest = Math.floor(runState.money / 5);
  const interest = Math.min(runState.interestCap || 5, Math.max(0, rawInterest));
  const goldDiceCount = runState.dice.filter((d) => d.enhancement === "gold").length;
  const goldDiceBonus = goldDiceCount * 3;
  const powerUpBonus = runState.powerUps.reduce(
    (acc, pu) => acc + (pu.id === "midas_touch" ? 4 : 0),
    0
  );

  const totalEarned = baseReward + handsBonus + interest + goldDiceBonus + powerUpBonus;
  return {
    baseReward,
    handsBonus,
    remainingHands,
    interest,
    goldDiceBonus,
    powerUpBonus,
    totalEarned,
  };
}

export function applyEndOfPhaseEffects(powerUps, runState = null, lastHandId = null, rng = Math.random) {
  const expiredNames = [];
  const next = [];
  let extraMoney = 0;
  let updatedHandLevels = runState?.handLevels || null;

  for (const pu of powerUps) {
    if (pu.id === "cavendish" && rng() < 1 / 15) {
      expiredNames.push(pu.id);
      continue;
    }
    if (pu.id === "vault_egg") {
      next.push({ ...pu, sellBonus: (pu.sellBonus || 0) + 3 });
      continue;
    }
    const extraEnd = applyExtraEndOfPhase({ pu, runState, lastHandId, rng });
    extraMoney += extraEnd.moneyDelta || 0;
    if (extraEnd.updatedHandLevels) {
      updatedHandLevels = extraEnd.updatedHandLevels;
    }
    if (extraEnd.consumed) {
      expiredNames.push(pu.id);
      continue;
    }
    next.push(extraEnd.updatedPu || pu);
  }
  return {
    nextPowerUps: next,
    expiredPowerUpIds: expiredNames,
    extraPhaseMoney: extraMoney,
    updatedHandLevels,
  };
}

export function applyRerollEffects(runState, rng = Math.random) {
  const blind = runState.blindState;
  const bossId = blind.bossId;
  let nextMoney = bossId === "the_tooth" ? Math.max(0, runState.money - 1) : runState.money;

  let nextDice = rollUnlockedDice(runState.dice, null, rng);

  const nextPowerUps = runState.powerUps.map((pu) => {
    if (pu.id === "loaded_fate") {
      return { ...pu, bonusMult: (pu.bonusMult || 0) + 2 };
    }
    if (pu.id === "green_die") {
      return { ...pu, bonusMult: Math.max(0, (pu.bonusMult || 0) - 1) };
    }
    const extraRes = applyExtraReroll(pu, runState, blind, nextDice, rng);
    nextMoney += extraRes.moneyDelta || 0;
    if (Array.isArray(extraRes.dice) && extraRes.dice.length === nextDice.length) {
      nextDice = extraRes.dice;
    }
    return extraRes.pu || pu;
  });

  return {
    ...runState,
    money: nextMoney,
    powerUps: nextPowerUps,
    dice: nextDice,
    blindState: {
      ...blind,
      rerollsLeft: Math.max(0, blind.rerollsLeft - 1),
      hiddenThird: false,
    },
  };
}

export function buildRewardState(runState, remainingHands, rng = Math.random) {
  const blindType = runState.currentBlindType;
  const baseCashout = calculatePhaseCashout(runState, blindType, remainingHands);
  const {
    nextPowerUps,
    expiredPowerUpIds,
    extraPhaseMoney,
    updatedHandLevels,
  } = applyEndOfPhaseEffects(
    runState.powerUps,
    runState,
    runState.blindState?.lastHandType || null,
    rng
  );

  const cashout = {
    ...baseCashout,
    powerUpBonus: baseCashout.powerUpBonus + extraPhaseMoney,
    totalEarned: baseCashout.totalEarned + extraPhaseMoney,
  };
  const ownedIds = nextPowerUps.map((p) => p.id);

  const nextEndlessBlinds = runState.endless
    ? (runState.endlessBlindsCleared || 0) + 1
    : runState.endlessBlindsCleared || 0;

  const isEndlessSwap = Boolean(
    runState.endless &&
      nextPowerUps.length >= runState.maxPowerUpSlots &&
      nextEndlessBlinds > 0 &&
      nextEndlessBlinds % 3 === 0
  );

  const choices = isEndlessSwap
    ? pickWeightedPowerUpIds(2, ownedIds, true, rng)
    : pickWeightedPowerUpIds(3, ownedIds, runState.nextRewardGuaranteeRare, rng);

  return {
    ...runState,
    money: runState.money + cashout.totalEarned,
    blindsCleared: (runState.blindsCleared || 0) + 1,
    endlessBlindsCleared: nextEndlessBlinds,
    powerUps: nextPowerUps,
    handLevels: updatedHandLevels || runState.handLevels,
    nextRewardGuaranteeRare: false,
    stage: "reward",
    rewardState: {
      mode: isEndlessSwap ? "endless_swap" : "normal",
      cashout,
      choices,
      expiredPowerUpIds,
      picked: false,
    },
  };
}

export function skipCurrentBlind(runState, blindType, rng = Math.random) {
  if (blindType !== "small" && blindType !== "big") return runState;
  const tagId = runState.anteBlinds[blindType].skipTag;

  let nextMoney = runState.money;
  const nextHandLevels = { ...runState.handLevels };
  const nextDice = runState.dice.map((d) => ({ ...d }));
  let nextBonusRerolls = runState.nextPhaseBonusRerolls || 0;
  let guaranteeRare = runState.nextRewardGuaranteeRare || false;

  if (tagId === "investment") {
    nextMoney += 10;
  } else if (tagId === "orbital") {
    const keys = Object.keys(nextHandLevels);
    const chosen = keys[Math.floor(rng() * keys.length)];
    nextHandLevels[chosen] = (nextHandLevels[chosen] || 1) + 2;
  } else if (tagId === "forge") {
    const editions = ["foil", "holo", "poly"];
    const dieIdx = Math.floor(rng() * nextDice.length);
    nextDice[dieIdx].edition = editions[Math.floor(rng() * editions.length)];
  } else if (tagId === "juggle") {
    nextBonusRerolls += 2;
  } else if (tagId === "rare_draft") {
    guaranteeRare = true;
  }

  const nextBlind = blindType === "small" ? "big" : "boss";
  const nextAnteBlinds = {
    ...runState.anteBlinds,
    [blindType]: { ...runState.anteBlinds[blindType], status: "skipped" },
    [nextBlind]: { ...runState.anteBlinds[nextBlind], status: "current" },
  };

  return {
    ...runState,
    money: nextMoney,
    handLevels: nextHandLevels,
    dice: nextDice,
    nextPhaseBonusRerolls: nextBonusRerolls,
    nextRewardGuaranteeRare: guaranteeRare,
    anteBlinds: nextAnteBlinds,
    currentBlindType: nextBlind,
    phaseNumber: (runState.phaseNumber || 1) + 1,
  };
}

export function advanceAfterShop(runState, rng = Math.random) {
  const cur = runState.currentBlindType;

  if (cur === "small" || cur === "big") {
    const nextBlind = cur === "small" ? "big" : "boss";
    return {
      ...runState,
      stage: "blind_select",
      shopState: null,
      rewardState: null,
      blindState: null,
      currentBlindType: nextBlind,
      phaseNumber: (runState.phaseNumber || 1) + 1,
      anteBlinds: {
        ...runState.anteBlinds,
        [cur]: { ...runState.anteBlinds[cur], status: "completed" },
        [nextBlind]: { ...runState.anteBlinds[nextBlind], status: "current" },
      },
    };
  }

  // Boss Blind completed -> Advance Ante (or trigger Victory at Ante 8)
  if (runState.ante >= 8 && !runState.endless) {
    return {
      ...runState,
      stage: "victory",
      shopState: null,
      rewardState: null,
      blindState: null,
      anteBlinds: {
        ...runState.anteBlinds,
        boss: { ...runState.anteBlinds.boss, status: "completed" },
      },
    };
  }

  const nextAnte = runState.ante + 1;
  const nextBossId = pickBossForAnte(nextAnte, runState.usedBossIds || [], rng);

  return {
    ...runState,
    ante: nextAnte,
    phaseNumber: (runState.phaseNumber || 1) + 1,
    usedBossIds: [...(runState.usedBossIds || []), nextBossId],
    stage: "blind_select",
    shopState: null,
    rewardState: null,
    blindState: null,
    currentBlindType: "small",
    anteBlinds: {
      small: { status: "current", skipTag: pickSkipTag(rng) },
      big: { status: "upcoming", skipTag: pickSkipTag(rng) },
      boss: { status: "upcoming", bossId: nextBossId },
    },
  };
}

export function generateShopState(runState, rng = Math.random) {
  const mode = STAKE_MAP[runState.stakeId] || STAKE_MAP.easy;
  const priceAdjust = (mode.shopPriceDelta || 0) - (runState.shopDiscount || 0);
  const ownedIds = runState.powerUps.map((p) => p.id);
  const puIds = pickWeightedPowerUpIds(2, ownedIds, false, rng);
  const powerUpOffers = puIds.map((id) => {
    const def = POWER_UP_MAP[id];
    return {
      offerId: nextUid("shop_pu"),
      type: "powerup",
      powerUpId: id,
      cost: Math.max(1, def.cost + priceAdjust),
      sold: false,
    };
  });

  // 1 Planet Manual + 1 Forge Card
  const planet = PLANETS[Math.floor(rng() * PLANETS.length)];
  const forge = FORGE_ITEMS[Math.floor(rng() * FORGE_ITEMS.length)];
  const upgradeOffers = [
    {
      offerId: nextUid("shop_pl"),
      type: "planet",
      handId: planet.handId,
      planetId: planet.id,
      cost: Math.max(1, planet.cost + priceAdjust),
      sold: false,
    },
    {
      offerId: nextUid("shop_fg"),
      type: "forge",
      forgeId: forge.id,
      kind: forge.kind,
      value: forge.value,
      cost: Math.max(1, forge.cost + priceAdjust),
      sold: false,
    },
  ];

  // Voucher if not already bought this Ante
  const unownedVouchers = VOUCHERS.filter((v) => !runState.vouchers.includes(v.id));
  const voucherPick =
    unownedVouchers.length > 0
      ? unownedVouchers[Math.floor(rng() * unownedVouchers.length)]
      : null;

  const voucherOffer = voucherPick
    ? {
        offerId: nextUid("shop_vc"),
        type: "voucher",
        voucherId: voucherPick.id,
        cost: Math.max(1, voucherPick.cost + priceAdjust),
        sold: false,
      }
    : null;

  return {
    rerollCost: mode.shopRerollBase || 5,
    powerUpOffers,
    upgradeOffers,
    voucherOffer,
  };
}

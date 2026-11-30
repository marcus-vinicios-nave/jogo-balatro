import { useEffect, useMemo, useRef, useState } from "react";
import { Dices, Hand, Home, RotateCcw, Skull, Sparkles, Trophy } from "lucide-react";
import { HAND_MAP, POWER_UP_MAP } from "../game/constants";
import {
  advanceAfterShop,
  applyRerollEffects,
  buildRewardState,
  createPowerUpInstance,
  evaluateDiceHand,
  generateShopState,
  getHandStats,
  getPowerUpSellValue,
  rollSingleDieValue,
  scoreCurrentHand,
  skipCurrentBlind,
  startBlind,
} from "../game/engine";
import { pickLoc, t } from "../i18n/translations";
import {
  playBlindWin,
  playButtonClick,
  playCash,
  playChipHit,
  playDiceRoll,
  playGameOver,
  playLockToggle,
  playMultHit,
  playXMultHit,
} from "../utils/sound";
import BlindSelectView from "./BlindSelectView";
import DiceTray from "./dices";
import PhaseRewardModal from "./PhaseRewardModal";
import PowerUpTray from "./PowerUpTray";
import RunInfoModal from "./RunInfoModal";
import RunSidebar from "./RunSidebar";
import ShopView from "./ShopView";

export default function GameBoard({
  initialRunState,
  langCode = "pt",
  settings,
  onSaveRun,
  onUnlockPowerUp,
  onRecordHandPlayed,
  onFinishRun,
  onOpenOptions,
  onReturnMenu,
  onStartFreshRun,
}) {
  const [runState, setRunState] = useState(initialRunState);
  const [isRolling, setIsRolling] = useState(false);
  const [isScoringAnim, setIsScoringAnim] = useState(false);
  const [showRunInfo, setShowRunInfo] = useState(false);

  // Scoring animation visuals
  const [animChips, setAnimChips] = useState(null);
  const [animMult, setAnimMult] = useState(null);
  const [activeDieIndex, setActiveDieIndex] = useState(-1);
  const [diePopMap, setDiePopMap] = useState({});
  const [activePowerUpIndex, setActivePowerUpIndex] = useState(-1);
  const [powerUpPopMap, setPowerUpPopMap] = useState({});
  const [scorePulseKey, setScorePulseKey] = useState(0);

  const timersRef = useRef([]);
  const finishedReportedRef = useRef(false);

  const clearTimers = () => {
    timersRef.current.forEach((id) => clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => () => clearTimers(), []);

  // Persist every steady-state change to IndexedDB
  useEffect(() => {
    if (!isScoringAnim && runState.stage !== "gameover" && runState.stage !== "victory") {
      onSaveRun(runState);
    }
  }, [runState, isScoringAnim, onSaveRun]);

  // Notify run finished once when entering victory or gameover
  useEffect(() => {
    if (
      (runState.stage === "victory" || runState.stage === "gameover") &&
      !finishedReportedRef.current
    ) {
      finishedReportedRef.current = true;
      const wonRun =
        runState.stage === "victory" ||
        (runState.stakeId === "endless" && runState.ante > 8);
      onFinishRun(runState, wonRun);
    }
  }, [runState, onFinishRun]);

  const blind = runState.blindState;
  const disabledIdx = blind?.disabledPowerUpIndex ?? -1;

  // Live hand preview before clicking Play Hand
  const previewHand = useMemo(() => {
    if (!blind || blind.hiddenThird) {
      return {
        handId: "high_die",
        scoringIndices: [],
        level: runState.handLevels.high_die || 1,
        chips: "?",
        mult: "?",
        repeatBlocked: false,
      };
    }

    const evalRes = evaluateDiceHand(runState.dice, runState.powerUps, disabledIdx);
    const stats = getHandStats(evalRes.handId, runState.handLevels, blind.bossId);
    const repeatBlocked =
      blind.bossId === "the_eye" && blind.lastHandType === evalRes.handId;

    return {
      handId: evalRes.handId,
      scoringIndices: evalRes.scoringIndices,
      level: stats.level,
      chips: repeatBlocked ? 0 : stats.chips,
      mult: repeatBlocked ? 0 : stats.mult,
      repeatBlocked,
    };
  }, [blind, runState.dice, runState.powerUps, runState.handLevels, disabledIdx]);

  const displayChips = animChips !== null ? animChips : previewHand.chips;
  const displayMult = animMult !== null ? animMult : previewHand.mult;

  const scheduleStep = (fn, delayMs) => {
    const id = setTimeout(fn, delayMs);
    timersRef.current.push(id);
  };

  // ========== ACTIONS ==========

  const handlePlayBlind = (blindType) => {
    playDiceRoll();
    setRunState((prev) => startBlind(prev, blindType));
  };

  const handleSkipBlind = (blindType) => {
    playButtonClick();
    setRunState((prev) => skipCurrentBlind(prev, blindType));
  };

  const handleToggleLock = (dieIdx) => {
    if (isRolling || isScoringAnim || !blind) return;
    if (blind.hiddenThird && dieIdx === 2) return;
    const nextLocked = !runState.dice[dieIdx].locked;
    playLockToggle(nextLocked);
    setRunState((prev) => ({
      ...prev,
      dice: prev.dice.map((d, i) => (i === dieIdx ? { ...d, locked: nextLocked } : d)),
    }));
  };

  const handleUnlockAll = () => {
    if (isRolling || isScoringAnim) return;
    playLockToggle(false);
    setRunState((prev) => ({
      ...prev,
      dice: prev.dice.map((d) => ({ ...d, locked: false })),
    }));
  };

  const handleReroll = () => {
    if (!blind || blind.rerollsLeft <= 0 || isRolling || isScoringAnim) return;
    if (runState.dice.every((d) => d.locked)) return;

    playDiceRoll();
    setIsRolling(true);
    const speedFactor = settings?.animSpeed === 2 ? 0.5 : 1;

    scheduleStep(() => {
      setRunState((prev) => applyRerollEffects(prev));
      setIsRolling(false);
    }, Math.round(280 * speedFactor));
  };

  const handlePlayHand = () => {
    if (!blind || blind.handsLeft <= 0 || isRolling || isScoringAnim) return;

    // Reveal hidden 3rd die before scoring if The Fog is active
    const revealedState = blind.hiddenThird
      ? { ...runState, blindState: { ...blind, hiddenThird: false } }
      : runState;

    const result = scoreCurrentHand(revealedState);
    onRecordHandPlayed(result.handId, result.handScore);

    setIsScoringAnim(true);
    if (revealedState !== runState) {
      setRunState(revealedState);
    }

    const speedFactor = settings?.animSpeed === 2 ? 0.5 : 1;
    const stepMs = Math.round(290 * speedFactor);
    let elapsed = 80;

    // Step-by-step animated scoring
    result.steps.forEach((step, idx) => {
      scheduleStep(() => {
        setActiveDieIndex(-1);
        setActivePowerUpIndex(-1);
        setDiePopMap({});
        setPowerUpPopMap({});

        if (step.type === "blocked") {
          setAnimChips(0);
          setAnimMult(0);
          setScorePulseKey((k) => k + 1);
          playGameOver();
        } else if (step.type === "base") {
          setAnimChips(step.chips);
          setAnimMult(step.mult);
          setScorePulseKey((k) => k + 1);
          playChipHit(0);
        } else if (step.type === "die") {
          setActiveDieIndex(step.dieIndex);
          const parts = [];
          if (step.chipsAdd) parts.push(`+${step.chipsAdd} C`);
          if (step.multAdd) parts.push(`+${step.multAdd} M`);
          if (step.multMul !== 1) parts.push(`×${step.multMul}`);
          if (step.moneyAdd) parts.push(`+$${step.moneyAdd}`);
          if (step.note) parts.push(step.note);
          setDiePopMap({
            [step.dieIndex]: step.retrigger ? `↻ ${parts.join(" ")}` : parts.join(" "),
          });
          setAnimChips(step.chips);
          setAnimMult(step.mult);
          setScorePulseKey((k) => k + 1);

          if (step.multMul !== 1) playXMultHit();
          else if (step.multAdd) playMultHit(idx);
          else playChipHit(idx);
        } else if (step.type === "shatter") {
          setActiveDieIndex(step.dieIndex);
          setDiePopMap({ [step.dieIndex]: "💥 Glass!" });
        } else if (step.type === "powerup") {
          setActivePowerUpIndex(step.powerUpIndex);
          const parts = [];
          if (step.chipsAdd) parts.push(`+${step.chipsAdd} C`);
          if (step.multAdd) parts.push(`+${step.multAdd} M`);
          if (step.multMul !== 1) parts.push(`×${step.multMul}`);
          if (step.moneyAdd) parts.push(`+$${step.moneyAdd}`);
          if (step.note) parts.push(step.note);
          setPowerUpPopMap({ [step.powerUpIndex]: parts.join(" ") });
          setAnimChips(step.chips);
          setAnimMult(step.mult);
          setScorePulseKey((k) => k + 1);

          if (step.multMul !== 1) playXMultHit();
          else if (step.multAdd) playMultHit(idx);
          else playChipHit(idx);
        } else if (step.type === "final") {
          setAnimChips(step.chips);
          setAnimMult(step.mult);
        }
      }, elapsed);

      elapsed += stepMs;
    });

    // Finalize hand resolution after animation completes
    scheduleStep(() => {
      setActiveDieIndex(-1);
      setActivePowerUpIndex(-1);
      setDiePopMap({});
      setPowerUpPopMap({});
      setAnimChips(null);
      setAnimMult(null);
      setIsScoringAnim(false);

      setRunState((prev) => {
        const curBlind = prev.blindState;
        const newScore = curBlind.score + result.handScore;
        const newHandsLeft = curBlind.handsLeft - 1;
        const newMoney = prev.money + result.earnedMoney;
        const nextTotalScore = prev.totalScore + result.handScore;
        const nextBestHand = Math.max(prev.bestHandScore || 0, result.handScore);

        const baseUpdated = {
          ...prev,
          money: newMoney,
          totalScore: nextTotalScore,
          bestHandScore: nextBestHand,
          dice: result.updatedDice,
          powerUps: result.updatedPowerUps,
          handPlayCounts: result.updatedPlayCounts,
          handLevels: result.updatedHandLevels || prev.handLevels,
        };

        // Check if Blind Target Reached!
        if (newScore >= curBlind.target) {
          playBlindWin();
          return buildRewardState(
            {
              ...baseUpdated,
              blindState: {
                ...curBlind,
                score: newScore,
                handsLeft: newHandsLeft,
              },
            },
            newHandsLeft
          );
        }

        // Check Game Over (no hands left and didn't reach target)
        if (newHandsLeft <= 0) {
          playGameOver();
          return {
            ...baseUpdated,
            stage: "gameover",
            blindState: {
              ...curBlind,
              score: newScore,
              handsLeft: 0,
            },
          };
        }

        // Roll fresh unlocked dice for next hand within same phase
        const freshDice = result.updatedDice.map((d) => ({
          ...d,
          locked: false,
          value: rollSingleDieValue(d),
        }));

        let nextDisabledIdx = -1;
        if (curBlind.bossId === "crimson_heart" && result.updatedPowerUps.length > 0) {
          nextDisabledIdx = Math.floor(Math.random() * result.updatedPowerUps.length);
        }

        return {
          ...baseUpdated,
          dice: freshDice,
          blindState: {
            ...curBlind,
            score: newScore,
            handsLeft: newHandsLeft,
            lastHandType: result.handId,
            hiddenThird: curBlind.bossId === "the_fog",
            disabledPowerUpIndex: nextDisabledIdx,
          },
        };
      });
    }, elapsed + Math.round(250 * speedFactor));
  };

  // ========== POWER-UP TRAY MANAGEMENT ==========

  const handleMovePowerUp = (idx, dir) => {
    const targetIdx = idx + dir;
    if (targetIdx < 0 || targetIdx >= runState.powerUps.length || isScoringAnim) return;
    playButtonClick();
    setRunState((prev) => {
      const next = [...prev.powerUps];
      const [item] = next.splice(idx, 1);
      next.splice(targetIdx, 0, item);
      return { ...prev, powerUps: next };
    });
  };

  const handleSellPowerUp = (idx) => {
    if (isScoringAnim) return;
    const pu = runState.powerUps[idx];
    if (!pu) return;
    playCash();
    const val = getPowerUpSellValue(pu);
    setRunState((prev) => ({
      ...prev,
      money: prev.money + val,
      powerUps: prev.powerUps.filter((_, i) => i !== idx),
    }));
  };

  // ========== PHASE REWARD DRAFT ==========

  const handleChooseRewardPowerUp = (powerUpId) => {
    if (runState.powerUps.length >= runState.maxPowerUpSlots) return;
    playCash();
    onUnlockPowerUp(powerUpId);

    setRunState((prev) => {
      const nextWithPu = {
        ...prev,
        powerUps: [...prev.powerUps, createPowerUpInstance(powerUpId)],
      };
      return {
        ...nextWithPu,
        stage: "shop",
        rewardState: null,
        shopState: generateShopState(nextWithPu),
      };
    });
  };

  const handleReplaceRewardPowerUp = (replaceIndex, newPowerUpId) => {
    if (replaceIndex < 0 || replaceIndex >= runState.powerUps.length) return;
    playXMultHit();
    onUnlockPowerUp(newPowerUpId);

    setRunState((prev) => {
      const nextPowerUps = prev.powerUps.map((pu, idx) =>
        idx === replaceIndex ? createPowerUpInstance(newPowerUpId) : pu
      );
      const nextWithPu = {
        ...prev,
        powerUps: nextPowerUps,
      };
      return {
        ...nextWithPu,
        stage: "shop",
        rewardState: null,
        shopState: generateShopState(nextWithPu),
      };
    });
  };

  const handleTakeCashFallback = (cashAmount = 6) => {
    playCash();
    setRunState((prev) => {
      const next = {
        ...prev,
        money: prev.money + cashAmount,
      };
      return {
        ...next,
        stage: "shop",
        rewardState: null,
        shopState: generateShopState(next),
      };
    });
  };

  // ========== SHOP ACTIONS ==========

  const handleBuyPowerUp = (offer) => {
    if (offer.sold || runState.money < offer.cost) return;
    if (runState.powerUps.length >= runState.maxPowerUpSlots) return;
    playCash();
    onUnlockPowerUp(offer.powerUpId);

    setRunState((prev) => ({
      ...prev,
      money: prev.money - offer.cost,
      powerUps: [...prev.powerUps, createPowerUpInstance(offer.powerUpId)],
      shopState: {
        ...prev.shopState,
        powerUpOffers: prev.shopState.powerUpOffers.map((o) =>
          o.offerId === offer.offerId ? { ...o, sold: true } : o
        ),
      },
    }));
  };

  const handleBuyPlanet = (offer) => {
    if (offer.sold || runState.money < offer.cost) return;
    playMultHit(2);
    setRunState((prev) => ({
      ...prev,
      money: prev.money - offer.cost,
      handLevels: {
        ...prev.handLevels,
        [offer.handId]: (prev.handLevels[offer.handId] || 1) + 1,
      },
      shopState: {
        ...prev.shopState,
        upgradeOffers: prev.shopState.upgradeOffers.map((o) =>
          o.offerId === offer.offerId ? { ...o, sold: true } : o
        ),
      },
    }));
  };

  const handleBuyForge = (offer, dieIdx) => {
    if (offer.sold || runState.money < offer.cost) return;
    playXMultHit();
    setRunState((prev) => ({
      ...prev,
      money: prev.money - offer.cost,
      dice: prev.dice.map((d, i) => {
        if (i !== dieIdx) return d;
        return offer.kind === "enhancement"
          ? { ...d, enhancement: offer.value }
          : { ...d, edition: offer.value };
      }),
      shopState: {
        ...prev.shopState,
        upgradeOffers: prev.shopState.upgradeOffers.map((o) =>
          o.offerId === offer.offerId ? { ...o, sold: true } : o
        ),
      },
    }));
  };

  const handleBuyVoucher = (offer) => {
    if (offer.sold || runState.money < offer.cost) return;
    playBlindWin();
    setRunState((prev) => {
      let maxPowerUpSlots = prev.maxPowerUpSlots;
      let bonusHands = prev.bonusHands;
      let bonusRerolls = prev.bonusRerolls;
      let shopDiscount = prev.shopDiscount;
      let interestCap = prev.interestCap;

      if (offer.voucherId === "extra_slot") maxPowerUpSlots += 1;
      if (offer.voucherId === "grabber") bonusHands += 1;
      if (offer.voucherId === "wasteful") bonusRerolls += 1;
      if (offer.voucherId === "clearance") shopDiscount += 1;
      if (offer.voucherId === "seed_money") interestCap = 10;

      return {
        ...prev,
        money: prev.money - offer.cost,
        maxPowerUpSlots,
        bonusHands,
        bonusRerolls,
        shopDiscount,
        interestCap,
        vouchers: [...prev.vouchers, offer.voucherId],
        shopState: {
          ...prev.shopState,
          voucherOffer: { ...offer, sold: true },
        },
      };
    });
  };

  const handleRerollShop = () => {
    const shop = runState.shopState;
    if (!shop || runState.money < shop.rerollCost) return;
    playDiceRoll();
    setRunState((prev) => {
      const nextMoney = prev.money - prev.shopState.rerollCost;
      const fresh = generateShopState(prev);
      // Keep voucher offer state as-is during same shop visit
      return {
        ...prev,
        money: nextMoney,
        shopState: {
          ...fresh,
          rerollCost: prev.shopState.rerollCost + 1,
          voucherOffer: prev.shopState.voucherOffer,
        },
      };
    });
  };

  const handleNextPhase = () => {
    playButtonClick();
    setRunState((prev) => advanceAfterShop(prev));
  };

  const handleContinueEndless = () => {
    playBlindWin();
    finishedReportedRef.current = false;
    setRunState((prev) =>
      advanceAfterShop({
        ...prev,
        endless: true,
        endlessBlindsCleared: 0,
      })
    );
  };

  const bgClass =
    runState.stage === "shop" || runState.stage === "reward"
      ? "bd-shop-bg"
      : runState.stage === "playing" && runState.currentBlindType === "boss"
        ? "bd-boss-bg"
        : "";

  const allDiceLocked = runState.dice.every((d) => d.locked);

  return (
    <div className="bd-app">
      <div className={`bd-table-bg ${bgClass}`} />

      <div className="bd-shell">
        <RunSidebar
          runState={runState}
          langCode={langCode}
          previewHand={previewHand}
          displayChips={displayChips}
          displayMult={displayMult}
          scorePulseKey={scorePulseKey}
          onOpenRunInfo={() => setShowRunInfo(true)}
          onOpenOptions={onOpenOptions}
          onReturnMenu={() => {
            clearTimers();
            onReturnMenu();
          }}
        />

        <main className="bd-main">
          <PowerUpTray
            runState={runState}
            langCode={langCode}
            disabledIndex={runState.stage === "playing" ? disabledIdx : -1}
            activePowerUpIndex={activePowerUpIndex}
            powerUpPopMap={powerUpPopMap}
            canSell={
              (runState.stage === "reward" && runState.rewardState?.mode !== "endless_swap") ||
              runState.stage === "shop" ||
              runState.stage === "blind_select" ||
              runState.stage === "playing"
            }
            canReorder={!isScoringAnim}
            onMoveLeft={(idx) => handleMovePowerUp(idx, -1)}
            onMoveRight={(idx) => handleMovePowerUp(idx, 1)}
            onSell={handleSellPowerUp}
          />

          {runState.stage === "blind_select" && (
            <BlindSelectView
              runState={runState}
              langCode={langCode}
              onPlayBlind={handlePlayBlind}
              onSkipBlind={handleSkipBlind}
            />
          )}

          {runState.stage === "playing" && blind && (
            <section className="bd-table-felt">
              <div className="bd-hint-bar">{t(langCode, "table.lockHint")}</div>

              {previewHand.repeatBlocked && (
                <div className="bd-warn-banner">
                  ⚠ {t(langCode, "table.repeatHandWarning")} (
                  {pickLoc(HAND_MAP[previewHand.handId]?.name, langCode)})
                </div>
              )}

              <DiceTray
                dice={runState.dice}
                langCode={langCode}
                scoringIndices={previewHand.scoringIndices}
                activeDieIndex={activeDieIndex}
                diePopMap={diePopMap}
                isRolling={isRolling}
                hiddenThird={blind.hiddenThird}
                disabled={isRolling || isScoringAnim}
                onToggleLock={handleToggleLock}
                onUnlockAll={handleUnlockAll}
              />

              <div className="bd-table-actions">
                <button
                  type="button"
                  className="bd-btn bd-btn-blue bd-btn-lg"
                  disabled={isRolling || isScoringAnim || blind.handsLeft <= 0}
                  onClick={handlePlayHand}
                >
                  <Hand size={22} /> {t(langCode, "table.playHand")}
                </button>

                <button
                  type="button"
                  className="bd-btn bd-btn-red bd-btn-lg"
                  disabled={
                    isRolling ||
                    isScoringAnim ||
                    blind.rerollsLeft <= 0 ||
                    allDiceLocked
                  }
                  onClick={handleReroll}
                >
                  <Dices size={22} /> {t(langCode, "table.reroll")} ({blind.rerollsLeft})
                </button>
              </div>
            </section>
          )}

          {runState.stage === "reward" && (
            <PhaseRewardModal
              runState={runState}
              langCode={langCode}
              onChoosePowerUp={handleChooseRewardPowerUp}
              onReplacePowerUp={handleReplaceRewardPowerUp}
              onTakeCashFallback={handleTakeCashFallback}
            />
          )}

          {runState.stage === "shop" && (
            <ShopView
              runState={runState}
              langCode={langCode}
              onBuyPowerUp={handleBuyPowerUp}
              onBuyPlanet={handleBuyPlanet}
              onBuyForge={handleBuyForge}
              onBuyVoucher={handleBuyVoucher}
              onRerollShop={handleRerollShop}
              onNextPhase={handleNextPhase}
            />
          )}

          {(runState.stage === "victory" || runState.stage === "gameover") && (
            <section className="bd-shop-panel" style={{ textAlign: "center", alignItems: "center" }}>
              {runState.stage === "victory" ? (
                <>
                  <Trophy size={56} color="#facc15" />
                  <h2 style={{ margin: 0, fontSize: 34, color: "#fde047" }}>
                    {t(langCode, "endScreen.victoryTitle")}
                  </h2>
                  <p style={{ margin: 0, color: "#cbd5e1", fontSize: 17 }}>
                    {t(langCode, "endScreen.victorySub")}
                  </p>
                </>
              ) : (
                <>
                  <Skull size={56} color="#ef4444" />
                  <h2 style={{ margin: 0, fontSize: 34, color: "#fca5a5" }}>
                    {t(langCode, "endScreen.defeatTitle")}
                  </h2>
                  <p style={{ margin: 0, color: "#cbd5e1", fontSize: 17 }}>
                    {t(langCode, "endScreen.defeatSub")}
                  </p>
                </>
              )}

              <div className="bd-shop-grid" style={{ width: "100%", maxWidth: 680 }}>
                <div className="bd-stat-pill">
                  <div className="bd-stat-label">{t(langCode, "endScreen.statsAnte")}</div>
                  <div className="bd-stat-val" style={{ color: "#fb923c" }}>{runState.ante}</div>
                </div>
                <div className="bd-stat-pill">
                  <div className="bd-stat-label">{t(langCode, "endScreen.statsBlinds")}</div>
                  <div className="bd-stat-val" style={{ color: "#38bdf8" }}>{runState.blindsCleared}</div>
                </div>
                <div className="bd-stat-pill">
                  <div className="bd-stat-label">{t(langCode, "endScreen.statsBestHand")}</div>
                  <div className="bd-stat-val" style={{ color: "#facc15" }}>
                    {(runState.bestHandScore || 0).toLocaleString()}
                  </div>
                </div>
                <div className="bd-stat-pill">
                  <div className="bd-stat-label">{t(langCode, "endScreen.statsTotalScore")}</div>
                  <div className="bd-stat-val" style={{ color: "#4ade80" }}>
                    {(runState.totalScore || 0).toLocaleString()}
                  </div>
                </div>
              </div>

              {runState.powerUps.length > 0 && (
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "center" }}>
                  {runState.powerUps.map((pu) => {
                    const def = POWER_UP_MAP[pu.id];
                    return (
                      <span
                        key={pu.instanceId}
                        className="bd-tag-chip"
                        style={{ borderColor: def?.accent, fontSize: 13, padding: "4px 10px" }}
                      >
                        {pickLoc(def?.name, langCode)}
                      </span>
                    );
                  })}
                </div>
              )}

              <div style={{ display: "flex", gap: 12, flexWrap: "wrap", justifyContent: "center" }}>
                {runState.stage === "victory" && (
                  <button
                    type="button"
                    className="bd-btn bd-btn-purple bd-btn-lg"
                    onClick={handleContinueEndless}
                  >
                    <Sparkles size={20} /> {t(langCode, "endScreen.continueEndless")}
                  </button>
                )}

                <button
                  type="button"
                  className="bd-btn bd-btn-green bd-btn-lg"
                  onClick={() => onStartFreshRun(runState.stakeId)}
                >
                  <RotateCcw size={20} /> {t(langCode, "endScreen.playAgain")}
                </button>

                <button
                  type="button"
                  className="bd-btn bd-btn-blue bd-btn-lg"
                  onClick={onReturnMenu}
                >
                  <Home size={20} /> {t(langCode, "endScreen.backToMenu")}
                </button>
              </div>
            </section>
          )}
        </main>
      </div>

      {showRunInfo && (
        <RunInfoModal
          runState={runState}
          langCode={langCode}
          onClose={() => setShowRunInfo(false)}
        />
      )}

      {settings?.crtEnabled && <div className="bd-crt" />}
    </div>
  );
}

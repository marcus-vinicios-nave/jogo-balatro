import { useState } from "react";
import { ArrowLeftRight, Coins, Infinity as InfinityIcon, Sparkles, Trophy } from "lucide-react";
import { POWER_UP_MAP } from "../game/constants";
import { pickLoc, t } from "../i18n/translations";

export default function PhaseRewardModal({
  runState,
  langCode = "pt",
  onChoosePowerUp,
  onReplacePowerUp,
  onTakeCashFallback,
}) {
  const [selectedNewId, setSelectedNewId] = useState(null);
  const reward = runState.rewardState;
  if (!reward) return null;

  const { cashout, choices, expiredPowerUpIds = [], mode = "normal" } = reward;
  const isEndlessSwap = mode === "endless_swap";
  const slotsFull = runState.powerUps.length >= runState.maxPowerUpSlots;

  return (
    <div className="bd-shop-panel" style={{ borderColor: isEndlessSwap ? "#a855f7" : "#facc15" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 10 }}>
        <div>
          {isEndlessSwap && (
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                background: "#7c3aed",
                color: "#fff",
                padding: "3px 10px",
                borderRadius: 999,
                fontSize: 12,
                fontWeight: 700,
                marginBottom: 6,
              }}
            >
              <InfinityIcon size={14} /> {t(langCode, "reward.endlessSwapBadge")}
            </span>
          )}

          <h2
            style={{
              margin: 0,
              fontSize: 28,
              color: isEndlessSwap ? "#e9d5ff" : "#fde047",
              display: "flex",
              alignItems: "center",
              gap: 10,
            }}
          >
            {isEndlessSwap ? <ArrowLeftRight size={26} /> : <Trophy size={26} />}
            {isEndlessSwap ? t(langCode, "reward.endlessSwapTitle") : t(langCode, "reward.title")}
          </h2>
          <p style={{ margin: "4px 0 0", color: "#cbd5e1", fontSize: 15 }}>
            {isEndlessSwap ? t(langCode, "reward.endlessSwapSub") : t(langCode, "reward.subtitle")}
          </p>
        </div>
      </div>

      <div className="bd-cashout-list">
        <div style={{ fontWeight: 700, color: "#93c5fd", marginBottom: 4 }}>
          {t(langCode, "reward.cashout")}
        </div>
        <div className="bd-cashout-row">
          <span>{t(langCode, "reward.baseReward")}</span>
          <span style={{ color: "#4ade80" }}>+${cashout.baseReward}</span>
        </div>
        <div className="bd-cashout-row">
          <span>{t(langCode, "reward.handsBonus", { count: cashout.remainingHands })}</span>
          <span style={{ color: "#4ade80" }}>+${cashout.handsBonus}</span>
        </div>
        <div className="bd-cashout-row">
          <span>{t(langCode, "reward.interest")}</span>
          <span style={{ color: "#4ade80" }}>+${cashout.interest}</span>
        </div>
        {cashout.goldDiceBonus > 0 && (
          <div className="bd-cashout-row">
            <span>{t(langCode, "reward.goldDice")}</span>
            <span style={{ color: "#facc15" }}>+${cashout.goldDiceBonus}</span>
          </div>
        )}
        {cashout.powerUpBonus > 0 && (
          <div className="bd-cashout-row">
            <span>{t(langCode, "reward.powerUpBonus")}</span>
            <span style={{ color: "#facc15" }}>+${cashout.powerUpBonus}</span>
          </div>
        )}
        <div className="bd-cashout-row bd-cashout-total">
          <span>{t(langCode, "reward.totalEarned")}</span>
          <span>+${cashout.totalEarned}</span>
        </div>
      </div>

      {expiredPowerUpIds.length > 0 && (
        <div className="bd-warn-banner">
          {expiredPowerUpIds
            .map((id) => pickLoc(POWER_UP_MAP[id]?.name, langCode))
            .join(", ")}{" "}
          expirou ao final da fase!
        </div>
      )}

      {isEndlessSwap ? (
        <div>
          <div style={{ fontSize: 15, fontWeight: 700, color: "#fde047", marginBottom: 8 }}>
            {t(langCode, "reward.endlessStep1")}
          </div>

          <div
            className="bd-draft-grid"
            style={{ gridTemplateColumns: "repeat(2, minmax(0, 1fr))" }}
          >
            {choices.map((puId) => {
              const def = POWER_UP_MAP[puId];
              if (!def) return null;
              const isSelected = selectedNewId === puId;

              return (
                <div
                  key={puId}
                  className="bd-draft-card"
                  style={{
                    borderColor: isSelected ? "#facc15" : def.accent,
                    background: isSelected ? "#1d2636" : "#151a21",
                    boxShadow: isSelected ? "0 0 18px rgba(250, 204, 21, 0.35)" : "none",
                  }}
                >
                  <div>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                      <span className="bd-joker-badge" style={{ background: def.accent }}>
                        {def.badge}
                      </span>
                      <span className={`bd-rarity-tag rarity-${def.rarity}`}>{def.rarity}</span>
                    </div>
                    <div style={{ fontSize: 19, fontWeight: 700, marginBottom: 6 }}>
                      {pickLoc(def.name, langCode)}
                    </div>
                    <div style={{ fontSize: 14, color: "#cbd5e1", lineHeight: 1.3 }}>
                      {pickLoc(def.desc, langCode)}
                    </div>
                  </div>

                  <button
                    type="button"
                    className={`bd-btn ${isSelected ? "bd-btn-orange" : "bd-btn-purple"}`}
                    onClick={() => setSelectedNewId(puId)}
                  >
                    <Sparkles size={16} /> {t(langCode, "reward.pickPowerUp")}
                  </button>
                </div>
              );
            })}
          </div>

          {selectedNewId && (
            <div style={{ marginTop: 18 }}>
              <div style={{ fontSize: 15, fontWeight: 700, color: "#93c5fd", marginBottom: 10 }}>
                {t(langCode, "reward.endlessStep2")}
              </div>
              <div className="bd-shop-grid">
                {runState.powerUps.map((owned, idx) => {
                  const def = POWER_UP_MAP[owned.id];
                  if (!def) return null;
                  return (
                    <div key={owned.instanceId} className="bd-shop-item" style={{ borderColor: def.accent }}>
                      <div>
                        <span className="bd-joker-badge" style={{ background: def.accent }}>
                          {def.badge}
                        </span>
                        <div style={{ fontSize: 17, fontWeight: 700, marginTop: 6 }}>
                          {pickLoc(def.name, langCode)}
                        </div>
                        <div style={{ fontSize: 13, color: "#cbd5e1", marginTop: 3 }}>
                          {pickLoc(def.desc, langCode)}
                        </div>
                      </div>

                      <button
                        type="button"
                        className="bd-btn bd-btn-red bd-btn-sm"
                        onClick={() => onReplacePowerUp(idx, selectedNewId)}
                      >
                        <ArrowLeftRight size={14} /> {t(langCode, "reward.endlessReplaceBtn")}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 14 }}>
            <button
              type="button"
              className="bd-btn bd-btn-slate"
              onClick={() => onTakeCashFallback(8)}
            >
              <Coins size={18} /> {t(langCode, "reward.endlessSkipSwap")}
            </button>
          </div>
        </div>
      ) : (
        <>
          {slotsFull && (
            <div className="bd-warn-banner" style={{ background: "rgba(180, 83, 9, 0.88)", borderColor: "#fcd34d" }}>
              {t(langCode, "reward.slotsFullNote")}
            </div>
          )}

          <div className="bd-draft-grid">
            {choices.map((puId) => {
              const def = POWER_UP_MAP[puId];
              if (!def) return null;

              return (
                <div key={puId} className="bd-draft-card" style={{ borderColor: def.accent }}>
                  <div>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                      <span className="bd-joker-badge" style={{ background: def.accent }}>
                        {def.badge}
                      </span>
                      <span className={`bd-rarity-tag rarity-${def.rarity}`}>{def.rarity}</span>
                    </div>
                    <div style={{ fontSize: 19, fontWeight: 700, marginBottom: 6 }}>
                      {pickLoc(def.name, langCode)}
                    </div>
                    <div style={{ fontSize: 14, color: "#cbd5e1", lineHeight: 1.3 }}>
                      {pickLoc(def.desc, langCode)}
                    </div>
                  </div>

                  <button
                    type="button"
                    className="bd-btn bd-btn-green"
                    disabled={slotsFull}
                    onClick={() => onChoosePowerUp(puId)}
                  >
                    <Sparkles size={16} /> {t(langCode, "reward.pickPowerUp")}
                  </button>
                </div>
              );
            })}
          </div>

          {slotsFull && (
            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <button
                type="button"
                className="bd-btn bd-btn-orange"
                onClick={() => onTakeCashFallback(6)}
              >
                <Coins size={18} /> {t(langCode, "reward.takeCashFallback")}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

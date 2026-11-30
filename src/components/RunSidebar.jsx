import { BookOpen, Home, Settings, Skull } from "lucide-react";
import { BOSS_MAP, HAND_MAP, STAKE_MAP } from "../game/constants";
import { pickLoc, t } from "../i18n/translations";

export default function RunSidebar({
  runState,
  langCode = "pt",
  previewHand,
  displayChips,
  displayMult,
  scorePulseKey = 0,
  onOpenRunInfo,
  onOpenOptions,
  onReturnMenu,
}) {
  const blind = runState.blindState;
  const stake = STAKE_MAP[runState.stakeId] || STAKE_MAP.easy;
  const boss = blind?.bossId ? BOSS_MAP[blind.bossId] : null;
  const handDef = previewHand ? HAND_MAP[previewHand.handId] : null;

  const progressPct = blind
    ? Math.min(100, Math.round((blind.score / Math.max(1, blind.target)) * 100))
    : 0;
  const clearedGoal = blind && blind.score >= blind.target;

  const blindLabel =
    runState.currentBlindType === "boss"
      ? boss
        ? pickLoc(boss.name, langCode)
        : t(langCode, "blinds.boss")
      : runState.currentBlindType === "big"
        ? t(langCode, "blinds.big")
        : t(langCode, "blinds.small");

  return (
    <aside className="bd-sidebar">
      <div className="bd-panel-box">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
          <span style={{ fontSize: 13, color: stake.color, fontWeight: 700 }}>
            ● {pickLoc(stake.name, langCode)}
          </span>
          {runState.endless && (
            <span
              style={{
                fontSize: 11,
                background: "#7c3aed",
                padding: "2px 8px",
                borderRadius: 999,
                fontWeight: 700,
              }}
            >
              {t(langCode, "hud.endless")}
            </span>
          )}
        </div>

        <div className="bd-ante-row">
          <div className="bd-stat-pill">
            <div className="bd-stat-label">{t(langCode, "hud.ante")}</div>
            <div className="bd-stat-val" style={{ color: "#fb923c" }}>
              {runState.ante}
              {!runState.endless && <span style={{ fontSize: 14, color: "#94a3b8" }}>/8</span>}
            </div>
          </div>
          <div className="bd-stat-pill">
            <div className="bd-stat-label">{t(langCode, "hud.round")}</div>
            <div className="bd-stat-val" style={{ color: "#38bdf8" }}>
              {runState.phaseNumber}
            </div>
          </div>
        </div>

        {runState.endless && (
          <div
            style={{
              marginTop: 8,
              padding: "5px 8px",
              borderRadius: 8,
              background: "rgba(124, 58, 237, 0.25)",
              border: "1px solid #a855f7",
              fontSize: 12,
              textAlign: "center",
              color: "#e9d5ff",
              fontWeight: 700,
            }}
          >
            {runState.powerUps.length >= runState.maxPowerUpSlots &&
            ((runState.endlessBlindsCleared || 0) + 1) % 3 === 0
              ? t(langCode, "hud.endlessSwapReady")
              : t(langCode, "hud.endlessSwapCycle", {
                  cur: (runState.endlessBlindsCleared || 0) % 3,
                })}
          </div>
        )}
      </div>

      {blind ? (
        <>
          <div className={`bd-blind-banner ${boss ? "is-boss" : ""}`}>
            <div className="bd-blind-name">
              <span>{blindLabel}</span>
              {boss && <Skull size={18} color="#fca5a5" />}
            </div>
            {boss && (
              <div className="bd-boss-desc">
                <strong>{t(langCode, "hud.bossAlert")}:</strong> {pickLoc(boss.desc, langCode)}
              </div>
            )}
          </div>

          <div className="bd-panel-box">
            <div className="bd-goal-row">
              <span style={{ fontSize: 13, color: "#94a3b8" }}>{t(langCode, "hud.scoreGoal")}</span>
              <span className="bd-goal-num">{blind.target.toLocaleString()}</span>
            </div>
            <div className="bd-goal-row">
              <span style={{ fontSize: 13, color: "#94a3b8" }}>{t(langCode, "hud.roundScore")}</span>
              <span style={{ fontSize: 24, fontWeight: 700, color: clearedGoal ? "#4ade80" : "#f8fafc" }}>
                {blind.score.toLocaleString()}
              </span>
            </div>
            <div className="bd-progress-track">
              <div
                className={`bd-progress-fill ${clearedGoal ? "is-cleared" : ""}`}
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          <div className="bd-hand-box" key={scorePulseKey}>
            <div className="bd-hand-title">
              <span>{handDef ? pickLoc(handDef.name, langCode) : "---"}</span>
              {previewHand && (
                <span className="bd-lvl-tag">
                  {t(langCode, "hud.level")} {previewHand.level}
                </span>
              )}
            </div>
            <div className="bd-calc-row">
              <div className={`bd-chips-box ${scorePulseKey > 0 ? "bd-pulse" : ""}`}>
                {displayChips}
              </div>
              <span className="bd-times">×</span>
              <div className={`bd-mult-box ${scorePulseKey > 0 ? "bd-pulse" : ""}`}>
                {displayMult}
              </div>
            </div>
          </div>

          <div className="bd-counters-grid">
            <div className="bd-stat-pill">
              <div className="bd-stat-label">{t(langCode, "hud.hands")}</div>
              <div className="bd-stat-val" style={{ color: "#38bdf8" }}>
                {blind.handsLeft}
              </div>
            </div>
            <div className="bd-stat-pill">
              <div className="bd-stat-label">{t(langCode, "hud.rerolls")}</div>
              <div className="bd-stat-val" style={{ color: "#f87171" }}>
                {blind.rerollsLeft}
              </div>
            </div>
            <div className="bd-money-box">
              <span style={{ fontSize: 14, color: "#fde68a" }}>{t(langCode, "hud.money")}</span>
              <span>${runState.money}</span>
            </div>
          </div>
        </>
      ) : (
        <div className="bd-counters-grid">
          <div className="bd-money-box">
            <span style={{ fontSize: 14, color: "#fde68a" }}>{t(langCode, "hud.money")}</span>
            <span>${runState.money}</span>
          </div>
        </div>
      )}

      <div className="bd-sidebar-actions">
        <button type="button" className="bd-btn bd-btn-orange bd-btn-sm" onClick={onOpenRunInfo}>
          <BookOpen size={15} /> {t(langCode, "hud.runInfo")}
        </button>
        <button type="button" className="bd-btn bd-btn-slate bd-btn-sm" onClick={onOpenOptions}>
          <Settings size={15} /> {t(langCode, "hud.options")}
        </button>
      </div>

      <button type="button" className="bd-btn bd-btn-red bd-btn-sm" onClick={onReturnMenu}>
        <Home size={15} /> {t(langCode, "hud.mainMenu")}
      </button>
    </aside>
  );
}

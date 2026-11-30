import { ArrowLeft, ArrowRight, Coins, Sparkles } from "lucide-react";
import { POWER_UP_MAP } from "../game/constants";
import { getExtraLiveLabel } from "../game/extraPowerUps";
import { getPowerUpSellValue } from "../game/engine";
import { pickLoc, t } from "../i18n/translations";

function getLivePowerUpLabel(pu, runState, langCode) {
  if (pu.id === "snowball") return `+${pu.bonusChips || 0} Chips`;
  if (pu.id === "loaded_fate" || pu.id === "green_die") return `+${pu.bonusMult || 0} Mult`;
  if (pu.id === "stencil") {
    const empty = Math.max(0, runState.maxPowerUpSlots - runState.powerUps.length);
    return `×${(1 + empty * 0.5).toFixed(1)} Mult`;
  }
  if (pu.id === "vault_egg") return `${t(langCode, "table.sellFor", { val: getPowerUpSellValue(pu) })}`;
  return getExtraLiveLabel(pu, runState, langCode);
}

export default function PowerUpTray({
  runState,
  langCode = "pt",
  disabledIndex = -1,
  activePowerUpIndex = -1,
  powerUpPopMap = {},
  canSell = true,
  canReorder = true,
  onMoveLeft,
  onMoveRight,
  onSell,
}) {
  const emptyCount = Math.max(0, runState.maxPowerUpSlots - runState.powerUps.length);

  return (
    <section className="bd-powerups-bar" aria-label={t(langCode, "table.powerUpsTitle")}>
      <div className="bd-tray-head">
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontWeight: 700 }}>
          <Sparkles size={16} color="#facc15" /> {t(langCode, "table.powerUpsTitle")}
        </span>
        <span>
          {runState.powerUps.length} / {runState.maxPowerUpSlots} {t(langCode, "table.emptySlots")}
        </span>
      </div>

      <div className="bd-powerup-slots">
        {runState.powerUps.map((pu, idx) => {
          const def = POWER_UP_MAP[pu.id];
          if (!def) return null;
          const isDisabled = idx === disabledIndex;
          const isTriggered = idx === activePowerUpIndex;
          const sellVal = getPowerUpSellValue(pu);
          const liveText = getLivePowerUpLabel(pu, runState, langCode);
          const popText = powerUpPopMap[idx];

          return (
            <div
              key={pu.instanceId}
              className={`bd-joker-card ${isTriggered ? "is-triggered" : ""} ${isDisabled ? "is-disabled" : ""}`}
              style={{ borderColor: isTriggered ? "#facc15" : def.accent }}
            >
              {popText && <div className="bd-pop-float">{popText}</div>}

              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 4 }}>
                  <span className="bd-joker-badge" style={{ background: def.accent }}>
                    {def.badge}
                  </span>
                  {isDisabled && (
                    <span style={{ fontSize: 10, color: "#fca5a5", fontWeight: 700 }}>
                      {t(langCode, "hud.disabledPowerUp")}
                    </span>
                  )}
                </div>
                <div className="bd-joker-name">{pickLoc(def.name, langCode)}</div>
                {liveText && <div className="bd-joker-live">{liveText}</div>}
              </div>

              <div className="bd-joker-controls">
                <div style={{ display: "flex", gap: 3 }}>
                  {canReorder && (
                    <>
                      <button
                        type="button"
                        className="bd-mini-btn"
                        disabled={idx === 0}
                        onClick={() => onMoveLeft?.(idx)}
                        title={t(langCode, "table.moveLeft")}
                        aria-label={t(langCode, "table.moveLeft")}
                      >
                        <ArrowLeft size={12} />
                      </button>
                      <button
                        type="button"
                        className="bd-mini-btn"
                        disabled={idx === runState.powerUps.length - 1}
                        onClick={() => onMoveRight?.(idx)}
                        title={t(langCode, "table.moveRight")}
                        aria-label={t(langCode, "table.moveRight")}
                      >
                        <ArrowRight size={12} />
                      </button>
                    </>
                  )}
                </div>

                {canSell && onSell && (
                  <button
                    type="button"
                    className="bd-mini-btn is-sell"
                    onClick={() => onSell(idx)}
                    title={t(langCode, "table.sellFor", { val: sellVal })}
                  >
                    <Coins size={10} style={{ verticalAlign: "middle", marginRight: 2 }} />
                    +${sellVal}
                  </button>
                )}
              </div>

              <div className="bd-joker-tooltip" role="tooltip">
                <span className={`bd-rarity-tag rarity-${def.rarity}`}>{def.rarity}</span>
                <div style={{ fontWeight: 700, marginBottom: 4 }}>{pickLoc(def.name, langCode)}</div>
                <div>{pickLoc(def.desc, langCode)}</div>
                {liveText && (
                  <div style={{ marginTop: 4, color: "#fde047", fontWeight: 700 }}>{liveText}</div>
                )}
              </div>
            </div>
          );
        })}

        {Array.from({ length: emptyCount }).map((_, idx) => (
          <div key={`empty_${idx}`} className="bd-joker-empty">
            + SLOT
          </div>
        ))}
      </div>
    </section>
  );
}

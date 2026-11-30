import { Lock, Unlock } from "lucide-react";
import { DICE_EDITIONS, DICE_ENHANCEMENTS } from "../game/constants";
import { pickLoc, t } from "../i18n/translations";

// 3x3 grid positions (0..8) for standard d6 pip faces
const PIP_LAYOUTS = {
  1: [4],
  2: [0, 8],
  3: [0, 4, 8],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8],
};

export function DieFace({
  die,
  langCode = "pt",
  size = "lg",
  isScoring = false,
  isActiveHit = false,
  isRolling = false,
  hidden = false,
  popText = null,
  disabled = false,
  onClick = null,
  showDetails = true,
}) {
  const value = die.value || 1;
  const pips = PIP_LAYOUTS[value] || PIP_LAYOUTS[1];
  const enh = DICE_ENHANCEMENTS[die.enhancement || "none"] || DICE_ENHANCEMENTS.none;
  const ed = DICE_EDITIONS[die.edition || "none"] || DICE_EDITIONS.none;

  const classes = [
    "bd-die",
    size === "sm" ? "size-sm" : "",
    die.enhancement && die.enhancement !== "none" ? `enh-${die.enhancement}` : "",
    die.edition && die.edition !== "none" ? `ed-${die.edition}` : "",
    die.locked ? "is-locked" : "",
    isScoring ? "is-scoring" : "",
    isActiveHit ? "is-active-hit" : "",
    isRolling ? "is-rolling" : "",
    hidden ? "is-fog" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="bd-die-wrap">
      {die.locked && !hidden && (
        <span className="bd-die-lock-pill">
          <Lock size={12} /> {t(langCode, "table.locked")}
        </span>
      )}

      {popText && <div className="bd-pop-float">{popText}</div>}

      <button
        type="button"
        className={classes}
        onClick={onClick}
        disabled={disabled || !onClick}
        aria-label={
          hidden
            ? t(langCode, "table.fogHidden")
            : `${t(langCode, "table.dieLabel", { num: (die.index ?? 0) + 1 })}: ${value}`
        }
        title={
          hidden
            ? t(langCode, "table.fogHidden")
            : `${pickLoc(enh.name, langCode)}${ed.id !== "none" ? ` • ${pickLoc(ed.name, langCode)}` : ""}`
        }
      >
        {hidden ? (
          <span>?</span>
        ) : (
          Array.from({ length: 9 }).map((_, cellIdx) => (
            <span
              key={cellIdx}
              className={pips.includes(cellIdx) ? "bd-pip" : ""}
              aria-hidden="true"
            />
          ))
        )}
      </button>

      {showDetails && (
        <div className="bd-die-tags">
          {die.enhancement && die.enhancement !== "none" && (
            <span className="bd-tag-chip" style={{ borderColor: enh.color, color: enh.color }}>
              {pickLoc(enh.name, langCode)}
            </span>
          )}
          {die.edition && die.edition !== "none" && (
            <span className="bd-tag-chip" style={{ borderColor: "#f472b6", color: "#fbcfe8" }}>
              {pickLoc(ed.name, langCode)}
            </span>
          )}
          {(die.extraChips || 0) > 0 && (
            <span className="bd-tag-chip" style={{ borderColor: "#38bdf8", color: "#7dd3fc" }}>
              +{die.extraChips} Chips
            </span>
          )}
        </div>
      )}
    </div>
  );
}

export default function DiceTray({
  dice,
  langCode = "pt",
  scoringIndices = [],
  activeDieIndex = -1,
  diePopMap = {},
  isRolling = false,
  hiddenThird = false,
  disabled = false,
  onToggleLock,
  onUnlockAll,
}) {
  const anyLocked = dice.some((d) => d.locked);

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
      <div className="bd-dice-stage">
        {dice.map((die, idx) => (
          <DieFace
            key={die.index ?? idx}
            die={die}
            langCode={langCode}
            isScoring={!hiddenThird && scoringIndices.includes(idx)}
            isActiveHit={activeDieIndex === idx}
            isRolling={isRolling && !die.locked}
            hidden={hiddenThird && idx === 2}
            popText={diePopMap[idx] || null}
            disabled={disabled}
            onClick={onToggleLock ? () => onToggleLock(idx) : undefined}
          />
        ))}
      </div>

      {onUnlockAll && anyLocked && !disabled && (
        <button type="button" className="bd-btn bd-btn-slate bd-btn-sm" onClick={onUnlockAll}>
          <Unlock size={14} /> {t(langCode, "table.unlockAll")}
        </button>
      )}
    </div>
  );
}

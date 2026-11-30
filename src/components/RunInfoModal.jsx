import { X } from "lucide-react";
import { HAND_TYPES } from "../game/constants";
import { getHandStats } from "../game/engine";
import { pickLoc, t } from "../i18n/translations";
import { DieFace } from "./dices";

export default function RunInfoModal({ runState, langCode = "pt", onClose }) {
  const bossId = runState.blindState?.bossId || null;

  return (
    <div className="bd-modal-backdrop" role="dialog" aria-modal="true">
      <div className="bd-modal">
        <div className="bd-modal-head">
          <h2 className="bd-modal-title">{t(langCode, "runInfo.title")}</h2>
          <button type="button" className="bd-btn bd-btn-red bd-btn-sm" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <h3 style={{ marginTop: 0, color: "#93c5fd" }}>{t(langCode, "runInfo.handsHeader")}</h3>
        <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 20 }}>
          {HAND_TYPES.map((hand) => {
            const stats = getHandStats(hand.id, runState.handLevels, bossId);
            const played = runState.handPlayCounts?.[hand.id] || 0;

            return (
              <div
                key={hand.id}
                className="bd-panel-box"
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: 10,
                }}
              >
                <div style={{ minWidth: 200 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <strong style={{ fontSize: 18 }}>{pickLoc(hand.name, langCode)}</strong>
                    <span className="bd-lvl-tag">
                      {t(langCode, "hud.level")} {stats.level}
                    </span>
                    <span style={{ fontSize: 12, color: "#94a3b8" }}>
                      ({t(langCode, "collection.timesPlayed", { count: played })})
                    </span>
                  </div>
                  <div style={{ fontSize: 13, color: "#cbd5e1", marginTop: 2 }}>
                    {pickLoc(hand.desc, langCode)}
                  </div>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div style={{ display: "flex", gap: 4 }}>
                    {hand.example.map((val, i) => (
                      <DieFace
                        key={i}
                        die={{ index: i, value: val }}
                        size="sm"
                        showDetails={false}
                        langCode={langCode}
                      />
                    ))}
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, minWidth: 120, justifyContent: "flex-end" }}>
                    <span className="bd-chips-box" style={{ fontSize: 16, padding: "4px 10px" }}>
                      {stats.chips}
                    </span>
                    <span style={{ color: "#facc15", fontWeight: 700 }}>×</span>
                    <span className="bd-mult-box" style={{ fontSize: 16, padding: "4px 10px" }}>
                      {stats.mult}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <h3 style={{ color: "#fde047" }}>{t(langCode, "runInfo.diceHeader")}</h3>
        <div style={{ display: "flex", gap: 16, flexWrap: "wrap", justifyContent: "center" }}>
          {runState.dice.map((die, idx) => (
            <DieFace key={idx} die={die} langCode={langCode} />
          ))}
        </div>
      </div>
    </div>
  );
}

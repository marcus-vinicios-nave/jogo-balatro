import { useState } from "react";
import { Lock, X } from "lucide-react";
import {
  BOSS_BLINDS,
  DICE_EDITIONS,
  DICE_ENHANCEMENTS,
  HAND_TYPES,
  POWER_UPS,
} from "../game/constants";
import { pickLoc, t } from "../i18n/translations";
import { DieFace } from "./dices";

export default function CollectionModal({ profile, langCode = "pt", onClose }) {
  const [tab, setTab] = useState("powerups");
  const unlockedSet = new Set(profile?.unlockedPowerUps || []);

  return (
    <div className="bd-modal-backdrop" role="dialog" aria-modal="true">
      <div className="bd-modal">
        <div className="bd-modal-head">
          <h2 className="bd-modal-title">{t(langCode, "collection.title")}</h2>
          <button type="button" className="bd-btn bd-btn-red bd-btn-sm" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <div className="bd-tabs">
          <button
            type="button"
            className={`bd-tab ${tab === "powerups" ? "is-active" : ""}`}
            onClick={() => setTab("powerups")}
          >
            {t(langCode, "collection.powerUpsTab", {
              unlocked: unlockedSet.size,
              total: POWER_UPS.length,
            })}
          </button>
          <button
            type="button"
            className={`bd-tab ${tab === "hands" ? "is-active" : ""}`}
            onClick={() => setTab("hands")}
          >
            {t(langCode, "collection.handsTab")}
          </button>
          <button
            type="button"
            className={`bd-tab ${tab === "mods" ? "is-active" : ""}`}
            onClick={() => setTab("mods")}
          >
            {t(langCode, "collection.modsTab")}
          </button>
          <button
            type="button"
            className={`bd-tab ${tab === "bosses" ? "is-active" : ""}`}
            onClick={() => setTab("bosses")}
          >
            {t(langCode, "collection.bossesTab")}
          </button>
        </div>

        {tab === "powerups" && (
          <div className="bd-shop-grid">
            {POWER_UPS.map((pu) => {
              const unlocked = unlockedSet.has(pu.id);
              return (
                <div
                  key={pu.id}
                  className="bd-shop-item"
                  style={{
                    borderColor: unlocked ? pu.accent : "#334155",
                    opacity: unlocked ? 1 : 0.7,
                  }}
                >
                  <div>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                      <span
                        className="bd-joker-badge"
                        style={{ background: unlocked ? pu.accent : "#334155" }}
                      >
                        {unlocked ? pu.badge : <Lock size={14} />}
                      </span>
                      <span className={`bd-rarity-tag rarity-${pu.rarity}`}>{pu.rarity}</span>
                    </div>
                    <div style={{ fontSize: 17, fontWeight: 700 }}>{pickLoc(pu.name, langCode)}</div>
                    <div style={{ fontSize: 13, color: "#cbd5e1", marginTop: 4 }}>
                      {pickLoc(pu.desc, langCode)}
                    </div>
                  </div>
                  <div style={{ fontSize: 12, color: unlocked ? "#4ade80" : "#94a3b8", fontWeight: 700 }}>
                    {unlocked ? t(langCode, "collection.discovered") : t(langCode, "collection.undiscovered")}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {tab === "hands" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {HAND_TYPES.map((hand) => {
              const count = profile?.discoveredHands?.[hand.id] || 0;
              return (
                <div
                  key={hand.id}
                  className="bd-panel-box"
                  style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}
                >
                  <div>
                    <div style={{ fontSize: 18, fontWeight: 700 }}>
                      {pickLoc(hand.name, langCode)}{" "}
                      <span style={{ fontSize: 12, color: "#94a3b8" }}>
                        ({t(langCode, "collection.timesPlayed", { count })})
                      </span>
                    </div>
                    <div style={{ fontSize: 13, color: "#cbd5e1" }}>{pickLoc(hand.desc, langCode)}</div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <div style={{ display: "flex", gap: 4 }}>
                      {hand.example.map((v, i) => (
                        <DieFace key={i} die={{ index: i, value: v }} size="sm" showDetails={false} langCode={langCode} />
                      ))}
                    </div>
                    <span className="bd-chips-box" style={{ fontSize: 15, padding: "4px 10px" }}>
                      {hand.baseChips}
                    </span>
                    <span style={{ color: "#facc15", fontWeight: 700 }}>×</span>
                    <span className="bd-mult-box" style={{ fontSize: 15, padding: "4px 10px" }}>
                      {hand.baseMult}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {tab === "mods" && (
          <div className="bd-shop-grid">
            {Object.values(DICE_ENHANCEMENTS)
              .filter((e) => e.id !== "none")
              .map((enh) => (
                <div key={enh.id} className="bd-shop-item" style={{ borderColor: enh.color }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <DieFace
                      die={{ index: 0, value: 6, enhancement: enh.id }}
                      size="sm"
                      showDetails={false}
                      langCode={langCode}
                    />
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 16 }}>{pickLoc(enh.name, langCode)}</div>
                      <div style={{ fontSize: 13, color: "#cbd5e1", marginTop: 2 }}>{pickLoc(enh.desc, langCode)}</div>
                    </div>
                  </div>
                </div>
              ))}
            {Object.values(DICE_EDITIONS)
              .filter((e) => e.id !== "none")
              .map((ed) => (
                <div key={ed.id} className="bd-shop-item" style={{ borderColor: "#f472b6" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <DieFace
                      die={{ index: 0, value: 5, edition: ed.id }}
                      size="sm"
                      showDetails={false}
                      langCode={langCode}
                    />
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 16 }}>{pickLoc(ed.name, langCode)}</div>
                      <div style={{ fontSize: 13, color: "#cbd5e1", marginTop: 2 }}>{pickLoc(ed.desc, langCode)}</div>
                    </div>
                  </div>
                </div>
              ))}
          </div>
        )}

        {tab === "bosses" && (
          <div className="bd-shop-grid">
            {BOSS_BLINDS.map((boss) => (
              <div key={boss.id} className="bd-shop-item" style={{ borderColor: "#dc2626" }}>
                <div>
                  <div style={{ fontSize: 12, color: "#fca5a5", fontWeight: 700 }}>
                    Ante {boss.minAnte}+
                  </div>
                  <div style={{ fontSize: 18, fontWeight: 700, marginTop: 2 }}>
                    {pickLoc(boss.name, langCode)}
                  </div>
                  <div style={{ fontSize: 13, color: "#cbd5e1", marginTop: 4 }}>
                    {pickLoc(boss.desc, langCode)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

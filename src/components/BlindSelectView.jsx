import { FastForward, Play, Skull, Tag } from "lucide-react";
import { BOSS_MAP, SKIP_TAGS, STAKE_MAP } from "../game/constants";
import { getBlindTarget } from "../game/engine";
import { pickLoc, t } from "../i18n/translations";

export default function BlindSelectView({
  runState,
  langCode = "pt",
  onPlayBlind,
  onSkipBlind,
}) {
  const stake = STAKE_MAP[runState.stakeId] || STAKE_MAP.easy;
  const slots = [
    { key: "small", label: t(langCode, "blinds.small"), reward: stake.smallReward ? 3 : 0 },
    { key: "big", label: t(langCode, "blinds.big"), reward: 4 },
    { key: "boss", label: t(langCode, "blinds.boss"), reward: 5 },
  ];

  return (
    <section className="bd-table-felt" style={{ alignItems: "stretch", justifyContent: "flex-start" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
        <h2 style={{ margin: 0, fontSize: 28 }}>
          {t(langCode, "blinds.selectTitle", { ante: runState.ante })}
        </h2>
      </div>

      <div className="bd-blinds-grid">
        {slots.map(({ key, label, reward }) => {
          const info = runState.anteBlinds[key];
          const isBoss = key === "boss";
          const boss = isBoss ? BOSS_MAP[info.bossId] : null;
          const tag = !isBoss ? SKIP_TAGS.find((tg) => tg.id === info.skipTag) : null;
          const target = getBlindTarget(runState.ante, key, runState.stakeId, info.bossId);
          const isCurrent = info.status === "current";
          const isDone = info.status === "completed" || info.status === "skipped";

          return (
            <div
              key={key}
              className={`bd-blind-card ${isCurrent ? "is-current" : ""} ${isDone ? "is-completed" : ""} ${isBoss ? "is-boss-card" : ""}`}
            >
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, marginBottom: 8 }}>
                  <span style={{ fontSize: 22, fontWeight: 700, display: "inline-flex", alignItems: "center", gap: 6 }}>
                    {isBoss && <Skull size={20} color="#fca5a5" />}
                    {isBoss && boss ? pickLoc(boss.name, langCode) : label}
                  </span>
                  <span
                    style={{
                      fontSize: 11,
                      fontWeight: 700,
                      padding: "3px 8px",
                      borderRadius: 999,
                      background: isCurrent ? "#facc15" : isDone ? "#16a34a" : "#334155",
                      color: isCurrent ? "#1c1917" : "#f8fafc",
                    }}
                  >
                    {isCurrent
                      ? t(langCode, "blinds.current")
                      : isDone
                        ? t(langCode, "blinds.completed")
                        : t(langCode, "blinds.upcoming")}
                  </span>
                </div>

                {isBoss && boss && (
                  <div className="bd-boss-desc" style={{ marginBottom: 10 }}>
                    {pickLoc(boss.desc, langCode)}
                  </div>
                )}

                <div className="bd-panel-box" style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <span style={{ color: "#94a3b8" }}>{t(langCode, "blinds.target")}</span>
                    <strong style={{ color: "#fbbf24", fontSize: 20 }}>{target.toLocaleString()}</strong>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <span style={{ color: "#94a3b8" }}>{t(langCode, "blinds.reward")}</span>
                    <strong style={{ color: "#4ade80" }}>${reward} + juros</strong>
                  </div>
                </div>

                {!isBoss && tag && (
                  <div
                    style={{
                      marginTop: 10,
                      padding: "8px 10px",
                      borderRadius: 10,
                      background: "rgba(15, 23, 42, 0.65)",
                      border: "1px dashed #64748b",
                      fontSize: 13,
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 6, color: "#93c5fd", fontWeight: 700 }}>
                      <Tag size={14} /> {t(langCode, "blinds.skipReward")} {pickLoc(tag.name, langCode)}
                    </div>
                    <div style={{ color: "#cbd5e1", marginTop: 2 }}>{pickLoc(tag.desc, langCode)}</div>
                  </div>
                )}
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <button
                  type="button"
                  className="bd-btn bd-btn-blue"
                  disabled={!isCurrent}
                  onClick={() => onPlayBlind(key)}
                >
                  <Play size={18} fill="currentColor" /> {t(langCode, "blinds.playBlind")}
                </button>

                {!isBoss && (
                  <button
                    type="button"
                    className="bd-btn bd-btn-orange bd-btn-sm"
                    disabled={!isCurrent}
                    onClick={() => onSkipBlind(key)}
                  >
                    <FastForward size={15} /> {t(langCode, "blinds.skipBlind")}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

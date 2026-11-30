import { useState } from "react";
import { Trophy, User, X } from "lucide-react";
import { STAKE_MAP } from "../game/constants";
import { pickLoc, t } from "../i18n/translations";

export default function ProfileModal({
  profiles,
  activeProfile,
  runHistory = [],
  langCode = "pt",
  onSelectProfile,
  onRenameProfile,
  onClose,
}) {
  const [nameInput, setNameInput] = useState(activeProfile?.name || "");
  const slotIds = ["P1", "P2", "P3"];

  return (
    <div className="bd-modal-backdrop" role="dialog" aria-modal="true">
      <div className="bd-modal">
        <div className="bd-modal-head">
          <h2 className="bd-modal-title" style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <User size={24} /> {t(langCode, "profile.title")}
          </h2>
          <button type="button" className="bd-btn bd-btn-red bd-btn-sm" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <div style={{ marginBottom: 16 }}>
          <div style={{ fontSize: 14, color: "#94a3b8", marginBottom: 8 }}>
            {t(langCode, "profile.switchProfile")}
          </div>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            {slotIds.map((pid) => {
              const found = profiles.find((p) => p.id === pid);
              const isCurrent = activeProfile?.id === pid;
              return (
                <button
                  key={pid}
                  type="button"
                  className={`bd-btn ${isCurrent ? "bd-btn-blue" : "bd-btn-slate"}`}
                  onClick={() => {
                    onSelectProfile(pid);
                    setNameInput(found?.name || `Jogador ${pid.replace("P", "")}`);
                  }}
                >
                  {pid} — {found?.name || `Slot ${pid}`}
                </button>
              );
            })}
          </div>
        </div>

        <div className="bd-panel-box" style={{ marginBottom: 16, display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
          <label style={{ fontSize: 15, color: "#cbd5e1" }} htmlFor="bd-profile-name">
            {t(langCode, "profile.rename")}:
          </label>
          <input
            id="bd-profile-name"
            type="text"
            value={nameInput}
            maxLength={22}
            onChange={(e) => setNameInput(e.target.value)}
            style={{
              flex: 1,
              minWidth: 160,
              background: "#0f1419",
              border: "2px solid #475569",
              borderRadius: 8,
              color: "#fff",
              padding: "8px 12px",
              fontFamily: "inherit",
              fontSize: 16,
            }}
          />
          <button
            type="button"
            className="bd-btn bd-btn-green bd-btn-sm"
            onClick={() => onRenameProfile(nameInput.trim() || activeProfile.id)}
          >
            {t(langCode, "profile.saveName")}
          </button>
        </div>

        <div style={{ marginBottom: 18 }}>
          <h3 style={{ margin: "0 0 8px", color: "#93c5fd" }}>{t(langCode, "profile.stats")}</h3>
          <div className="bd-shop-grid" style={{ gridTemplateColumns: "repeat(4, minmax(0, 1fr))" }}>
            <div className="bd-stat-pill">
              <div className="bd-stat-label">{t(langCode, "profile.runsPlayed")}</div>
              <div className="bd-stat-val">{activeProfile?.stats?.runsPlayed || 0}</div>
            </div>
            <div className="bd-stat-pill">
              <div className="bd-stat-label">{t(langCode, "profile.runsWon")}</div>
              <div className="bd-stat-val" style={{ color: "#4ade80" }}>{activeProfile?.stats?.runsWon || 0}</div>
            </div>
            <div className="bd-stat-pill">
              <div className="bd-stat-label">{t(langCode, "profile.bestAnte")}</div>
              <div className="bd-stat-val" style={{ color: "#fb923c" }}>{activeProfile?.stats?.bestAnte || 0}</div>
            </div>
            <div className="bd-stat-pill">
              <div className="bd-stat-label">{t(langCode, "profile.bestHand")}</div>
              <div className="bd-stat-val" style={{ color: "#facc15" }}>
                {(activeProfile?.stats?.bestHandScore || 0).toLocaleString()}
              </div>
            </div>
          </div>
        </div>

        <div>
          <h3 style={{ margin: "0 0 8px", color: "#fde047", display: "flex", alignItems: "center", gap: 6 }}>
            <Trophy size={18} /> {t(langCode, "profile.history")}
          </h3>
          {runHistory.length === 0 ? (
            <div className="bd-panel-box" style={{ color: "#94a3b8", textAlign: "center" }}>
              {t(langCode, "profile.noHistory")}
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {runHistory.map((item) => (
                <div
                  key={item.id}
                  className="bd-panel-box"
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: 8,
                    borderColor: item.won ? "#16a34a" : "#7f1d1d",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span
                      style={{
                        padding: "3px 8px",
                        borderRadius: 6,
                        fontSize: 12,
                        fontWeight: 700,
                        background: item.won ? "#16a34a" : "#dc2626",
                      }}
                    >
                      {item.won ? t(langCode, "profile.won") : t(langCode, "profile.lost")}
                    </span>
                    <strong>Ante {item.anteReached}</strong>
                    {item.stake && STAKE_MAP[item.stake] && (
                      <span style={{ fontSize: 12, color: STAKE_MAP[item.stake].color, fontWeight: 700 }}>
                        • {pickLoc(STAKE_MAP[item.stake].name, langCode)}
                      </span>
                    )}
                    <span style={{ color: "#94a3b8", fontSize: 13 }}>
                      ({item.blindsCleared} fases)
                    </span>
                  </div>
                  <div style={{ fontSize: 14, color: "#fde047" }}>
                    Max Hand: {(item.maxHandScore || 0).toLocaleString()} • Total: {(item.totalScore || 0).toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

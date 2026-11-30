import { useState } from "react";
import { Check, Infinity as InfinityIcon, KeyRound, Lock, Play, RotateCcw, X } from "lucide-react";
import { GAME_MODES, MODE_MAP, STAKE_MAP, isModeUnlocked } from "../game/constants";
import { isUnlockTokenValid } from "../utils/unlockCode";
import { pickLoc, t } from "../i18n/translations";

export default function RunSetupModal({
  savedRun,
  completedModes = [],
  unlockToken = null,
  langCode = "pt",
  onContinueRun,
  onStartNewRun,
  onUnlockWithCode,
  onClose,
}) {
  const defaultUnlocked =
    GAME_MODES.find(
      (m) =>
        m.id === (savedRun?.stakeId || "easy") &&
        isModeUnlocked(m.id, completedModes, unlockToken)
    )?.id || "easy";

  const [selectedMode, setSelectedMode] = useState(defaultUnlocked);
  const [codeInput, setCodeInput] = useState("");
  const [codeStatus, setCodeStatus] = useState(null); // null | "error" | "success"

  const codeUnlocked = isUnlockTokenValid(unlockToken);

  const blindLabel = savedRun
    ? savedRun.currentBlindType === "boss"
      ? t(langCode, "blinds.boss")
      : savedRun.currentBlindType === "big"
        ? t(langCode, "blinds.big")
        : t(langCode, "blinds.small")
    : "";

  const savedMode = savedRun ? STAKE_MAP[savedRun.stakeId] || MODE_MAP.easy : null;

  return (
    <div className="bd-modal-backdrop" role="dialog" aria-modal="true">
      <div className="bd-modal" style={{ width: "min(700px, 100%)" }}>
        <div className="bd-modal-head">
          <h2 className="bd-modal-title">{t(langCode, "runSetup.title")}</h2>
          <button type="button" className="bd-btn bd-btn-red bd-btn-sm" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        {savedRun && (
          <div
            className="bd-panel-box"
            style={{
              borderColor: "#38bdf8",
              background: "#132234",
              marginBottom: 18,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 12,
            }}
          >
            <div>
              <div style={{ fontSize: 20, fontWeight: 700, color: "#7dd3fc" }}>
                {t(langCode, "runSetup.continueTitle")}
              </div>
              <div style={{ fontSize: 14, color: "#e2e8f0", marginTop: 4 }}>
                {t(langCode, "runSetup.continueDesc", {
                  mode: pickLoc(savedMode?.name, langCode),
                  ante: savedRun.ante,
                  blind: blindLabel,
                  money: savedRun.money,
                  powerUps: savedRun.powerUps?.length || 0,
                })}
              </div>
            </div>

            <button type="button" className="bd-btn bd-btn-blue" onClick={onContinueRun}>
              <Play size={18} fill="currentColor" /> {t(langCode, "runSetup.continueBtn")}
            </button>
          </div>
        )}

        <div className="bd-panel-box">
          <h3 style={{ margin: "0 0 10px", fontSize: 20 }}>{t(langCode, "runSetup.newRunTitle")}</h3>
          <div style={{ fontSize: 14, color: "#94a3b8", marginBottom: 10 }}>
            {t(langCode, "runSetup.chooseStake")}
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 14 }}>
            {GAME_MODES.map((mode) => {
              const unlocked = isModeUnlocked(mode.id, completedModes, unlockToken);
              const completed = completedModes.includes(mode.id);
              const active = selectedMode === mode.id;
              const prevMode = mode.requiresMode ? MODE_MAP[mode.requiresMode] : null;

              const lockText = mode.isEndless
                ? t(langCode, "runSetup.modeLockedEndless")
                : prevMode
                  ? t(langCode, "runSetup.modeLocked", { prev: pickLoc(prevMode.name, langCode) })
                  : "";

              return (
                <button
                  key={mode.id}
                  type="button"
                  disabled={!unlocked}
                  onClick={() => unlocked && setSelectedMode(mode.id)}
                  style={{
                    textAlign: "left",
                    padding: "10px 14px",
                    borderRadius: 10,
                    border: `2px solid ${active ? "#facc15" : unlocked ? "#334155" : "#1e293b"}`,
                    background: active ? "#1e293b" : unlocked ? "#0f1419" : "#0b0e13",
                    color: unlocked ? "#f8fafc" : "#64748b",
                    fontFamily: "inherit",
                    cursor: unlocked ? "pointer" : "not-allowed",
                    opacity: unlocked ? 1 : 0.72,
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 17, fontWeight: 700 }}>
                      {mode.isEndless ? (
                        <InfinityIcon size={18} color={unlocked ? mode.color : "#64748b"} />
                      ) : (
                        <span style={{ color: unlocked ? mode.color : "#64748b" }}>●</span>
                      )}
                      <span>{pickLoc(mode.name, langCode)}</span>
                    </div>

                    {!unlocked ? (
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 12, color: "#fca5a5", fontWeight: 700 }}>
                        <Lock size={13} /> {lockText}
                      </span>
                    ) : completed ? (
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 12, color: "#4ade80", fontWeight: 700 }}>
                        <Check size={14} /> {t(langCode, "runSetup.modeCompleted")}
                      </span>
                    ) : (
                      <span style={{ fontSize: 11, color: "#93c5fd", fontWeight: 700 }}>
                        {t(langCode, "runSetup.modeUnlocked")}
                      </span>
                    )}
                  </div>
                  <div style={{ fontSize: 13, color: unlocked ? "#cbd5e1" : "#64748b", marginTop: 3 }}>
                    {pickLoc(mode.desc, langCode)}
                  </div>
                </button>
              );
            })}
          </div>

          {savedRun && (
            <p style={{ fontSize: 13, color: "#fca5a5", margin: "0 0 12px" }}>
              {t(langCode, "runSetup.overwriteWarn")}
            </p>
          )}

          <button
            type="button"
            className="bd-btn bd-btn-green"
            style={{ width: "100%" }}
            onClick={() => onStartNewRun(selectedMode)}
          >
            <RotateCcw size={18} /> {t(langCode, "runSetup.startNewBtn")}
          </button>

          {/* Unlock Code Box */}
          <div
            style={{
              marginTop: 14,
              paddingTop: 12,
              borderTop: "2px dashed #334155",
            }}
          >
            {codeUnlocked ? (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 8,
                  color: "#4ade80",
                  fontSize: 14,
                  fontWeight: 700,
                }}
              >
                <Check size={16} /> {t(langCode, "runSetup.codeActive")}
              </div>
            ) : (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const ok = await onUnlockWithCode?.(codeInput);
                  if (ok) {
                    setCodeStatus("success");
                    setCodeInput("");
                  } else {
                    setCodeStatus("error");
                  }
                }}
                style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}
              >
                <label
                  htmlFor="bd-unlock-code"
                  style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 13, color: "#94a3b8" }}
                >
                  <KeyRound size={15} color="#facc15" /> {t(langCode, "runSetup.codeLabel")}:
                </label>
                <input
                  id="bd-unlock-code"
                  type="password"
                  value={codeInput}
                  onChange={(e) => {
                    setCodeInput(e.target.value);
                    if (codeStatus) setCodeStatus(null);
                  }}
                  placeholder={t(langCode, "runSetup.codePlaceholder")}
                  style={{
                    flex: 1,
                    minWidth: 150,
                    background: "#0f1419",
                    border: "2px solid #475569",
                    borderRadius: 8,
                    color: "#fff",
                    padding: "6px 10px",
                    fontFamily: "inherit",
                    fontSize: 14,
                  }}
                />
                <button type="submit" className="bd-btn bd-btn-orange bd-btn-sm">
                  {t(langCode, "runSetup.codeBtn")}
                </button>
              </form>
            )}

            {codeStatus === "error" && (
              <div style={{ color: "#fca5a5", fontSize: 13, marginTop: 6 }}>
                {t(langCode, "runSetup.codeInvalid")}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

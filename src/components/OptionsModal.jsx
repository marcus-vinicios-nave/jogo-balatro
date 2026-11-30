import { useState } from "react";
import { Trash2, X } from "lucide-react";
import { t } from "../i18n/translations";

export default function OptionsModal({
  settings,
  langCode = "pt",
  languages = ["Português", "English", "Español"],
  onUpdateSettings,
  onResetProfile,
  onClose,
}) {
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <div className="bd-modal-backdrop" role="dialog" aria-modal="true">
      <div className="bd-modal" style={{ width: "min(560px, 100%)" }}>
        <div className="bd-modal-head">
          <h2 className="bd-modal-title">{t(langCode, "options.title")}</h2>
          <button type="button" className="bd-btn bd-btn-red bd-btn-sm" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div className="bd-panel-box" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: 17 }}>{t(langCode, "options.crt")}</span>
            <button
              type="button"
              className={`bd-btn bd-btn-sm ${settings.crtEnabled ? "bd-btn-green" : "bd-btn-slate"}`}
              onClick={() => onUpdateSettings({ crtEnabled: !settings.crtEnabled })}
            >
              {settings.crtEnabled ? "ON" : "OFF"}
            </button>
          </div>

          <div className="bd-panel-box" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: 17 }}>{t(langCode, "options.sound")}</span>
            <button
              type="button"
              className={`bd-btn bd-btn-sm ${settings.soundEnabled ? "bd-btn-green" : "bd-btn-slate"}`}
              onClick={() => onUpdateSettings({ soundEnabled: !settings.soundEnabled })}
            >
              {settings.soundEnabled ? "ON" : "OFF"}
            </button>
          </div>

          <div className="bd-panel-box" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: 17 }}>{t(langCode, "options.animSpeed")}</span>
            <div style={{ display: "flex", gap: 8 }}>
              <button
                type="button"
                className={`bd-btn bd-btn-sm ${settings.animSpeed === 1 ? "bd-btn-blue" : "bd-btn-slate"}`}
                onClick={() => onUpdateSettings({ animSpeed: 1 })}
              >
                {t(langCode, "options.speedNormal")}
              </button>
              <button
                type="button"
                className={`bd-btn bd-btn-sm ${settings.animSpeed === 2 ? "bd-btn-blue" : "bd-btn-slate"}`}
                onClick={() => onUpdateSettings({ animSpeed: 2 })}
              >
                {t(langCode, "options.speedFast")}
              </button>
            </div>
          </div>

          <div className="bd-panel-box" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
            <span style={{ fontSize: 17 }}>{t(langCode, "options.language")}</span>
            <div style={{ display: "flex", gap: 6 }}>
              {languages.map((lang) => (
                <button
                  key={lang}
                  type="button"
                  className={`bd-btn bd-btn-sm ${settings.language === lang ? "bd-btn-orange" : "bd-btn-slate"}`}
                  onClick={() => onUpdateSettings({ language: lang })}
                >
                  {lang}
                </button>
              ))}
            </div>
          </div>

          {onResetProfile && (
            <div className="bd-panel-box" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderColor: "#7f1d1d" }}>
              <span style={{ fontSize: 16, color: "#fca5a5" }}>{t(langCode, "options.resetData")}</span>
              <button
                type="button"
                className="bd-btn bd-btn-red bd-btn-sm"
                onClick={() => {
                  if (!confirmReset) {
                    setConfirmReset(true);
                  } else {
                    onResetProfile();
                    setConfirmReset(false);
                  }
                }}
              >
                <Trash2 size={15} /> {confirmReset ? t(langCode, "options.resetConfirm") : "RESET"}
              </button>
            </div>
          )}

          <p style={{ margin: 0, fontSize: 13, color: "#94a3b8", textAlign: "center" }}>
            {t(langCode, "options.savedNotice")}
          </p>
        </div>
      </div>
    </div>
  );
}

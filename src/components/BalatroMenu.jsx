import { useState } from "react";
import { Languages, Layers, LogOut, Play, Settings } from "lucide-react";
import { HAND_MAP } from "../game/constants";
import { evaluateDiceHand } from "../game/engine";
import { getLangCode, pickLoc, t } from "../i18n/translations";
import { playDiceRoll } from "../utils/sound";
import { DieFace } from "./dices";
import FractalBackground from "./FractalBackground";
import "./BalatroMenu.css";

const SHOWCASE_ENH = ["bonus", "gold", "mult"];

export default function BalatroMenu({
  title = "BALADICE",
  version = "1.0.1m-FULL",
  profile = "P1",
  languages = ["Português", "English", "Español"],
  language,
  crtEnabled = true,
  hasSavedRun = false,
  onLanguageChange,
  onPlay = () => {},
  onOptions = () => {},
  onQuit = () => {},
  onCollection = () => {},
  onProfile = () => {},
}) {
  const [internalLangIdx, setInternalLangIdx] = useState(0);
  const [demoDice, setDemoDice] = useState([
    { index: 0, value: 2, enhancement: "bonus" },
    { index: 1, value: 4, enhancement: "gold" },
    { index: 2, value: 6, enhancement: "mult" },
  ]);

  const activeLanguage = language || languages[internalLangIdx] || languages[0];
  const langCode = getLangCode(activeLanguage);
  const preview = evaluateDiceHand(demoDice);
  const handDef = HAND_MAP[preview.handId];

  const handleCycleLanguage = () => {
    const curIdx = Math.max(0, languages.indexOf(activeLanguage));
    const nextLang = languages[(curIdx + 1) % languages.length];
    setInternalLangIdx((curIdx + 1) % languages.length);
    onLanguageChange?.(nextLang);
  };

  const handleRollDemo = () => {
    playDiceRoll();
    setDemoDice(
      [0, 1, 2].map((index) => ({
        index,
        value: Math.floor(Math.random() * 6) + 1,
        enhancement: SHOWCASE_ENH[index],
      }))
    );
  };

  return (
    <div className="bm-root">
      <FractalBackground />

      <span className="bm-version">{version}</span>

      <main className="bm-stage">
        <div className="bm-logo-wrap">
          <h1 className="bm-logo" aria-label={title}>
            {title}
          </h1>
          <p className="bm-subtitle">{t(langCode, "menu.subtitle")}</p>

          {hasSavedRun && <span className="bm-saved-pill">★ {t(langCode, "menu.savedBadge")}</span>}

          <div
            className="bm-showcase"
            onClick={handleRollDemo}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                handleRollDemo();
              }
            }}
            title={t(langCode, "menu.clickDice")}
          >
            <div className="bm-showcase-dice">
              {demoDice.map((die, idx) => (
                <DieFace
                  key={idx}
                  die={die}
                  size="sm"
                  showDetails={false}
                  isScoring={preview.scoringIndices.includes(idx)}
                  langCode={langCode}
                />
              ))}
            </div>
            <div className="bm-showcase-caption">
              <strong>{pickLoc(handDef?.name, langCode)}</strong>
              <span>•</span>
              <span>{t(langCode, "menu.clickDice")}</span>
            </div>
          </div>
        </div>
      </main>

      <button type="button" className="bm-corner bm-profile" onClick={onProfile}>
        <span>{t(langCode, "menu.profile")}</span>
        <span className="bm-pill">{profile}</span>
      </button>

      <nav className="bm-dock" aria-label="Main menu">
        <button type="button" className="bm-btn bm-play" onClick={onPlay}>
          <Play size={24} fill="currentColor" />
          {t(langCode, "menu.play")}
        </button>
        <button type="button" className="bm-btn bm-options" onClick={onOptions}>
          <Settings size={20} />
          {t(langCode, "menu.options")}
        </button>
        <button type="button" className="bm-btn bm-quit" onClick={onQuit}>
          <LogOut size={20} />
          {t(langCode, "menu.quit")}
        </button>
        <button type="button" className="bm-btn bm-collection" onClick={onCollection}>
          <Layers size={22} />
          {t(langCode, "menu.collection")}
        </button>
      </nav>

      <div className="bm-corner bm-right">
        <button type="button" className="bm-pill bm-lang" onClick={handleCycleLanguage}>
          <Languages size={20} />
          {activeLanguage}
        </button>
      </div>

      {crtEnabled && <div className="bm-crt" />}
    </div>
  );
}

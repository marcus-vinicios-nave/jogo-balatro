import { useCallback, useEffect, useMemo, useState } from "react";
import BalatroMenu from "./components/BalatroMenu";
import CollectionModal from "./components/CollectionModal";
import GameBoard from "./components/GameBoard";
import OptionsModal from "./components/OptionsModal";
import ProfileModal from "./components/ProfileModal";
import RunSetupModal from "./components/RunSetupModal";
import "./components/GameStyles.css";
import "./App.css";
import {
  clearActiveRun,
  createDefaultProfile,
  ensureDefaultProfiles,
  getActiveRun,
  getAllProfiles,
  getProfile,
  getRunHistory,
  recordRunHistory,
  resetProfileProgress,
  saveActiveRun,
  saveProfile,
} from "./db/indexedDb";
import { createNewRunState } from "./game/engine";
import { getLangCode, t } from "./i18n/translations";
import { playBlindWin, playButtonClick, playLockToggle, setSoundEnabled } from "./utils/sound";
import { verifyUnlockCode } from "./utils/unlockCode";

const LANGUAGES = ["Português", "English", "Español"];

export default function App() {
  const [profiles, setProfiles] = useState([createDefaultProfile("P1", "Jogador 1")]);
  const [activeProfileId, setActiveProfileId] = useState("P1");
  const [activeProfile, setActiveProfile] = useState(() => createDefaultProfile("P1", "Jogador 1"));
  const [savedRun, setSavedRun] = useState(null);
  const [runHistory, setRunHistory] = useState([]);

  const [screen, setScreen] = useState("menu"); // menu | game
  const [activeGameRun, setActiveGameRun] = useState(null);
  const [runSessionKey, setRunSessionKey] = useState(1);

  const [modal, setModal] = useState(null); // null | run_setup | collection | options | profile | quit

  const loadProfileData = useCallback(async (profileId) => {
    await ensureDefaultProfiles();
    let prof = await getProfile(profileId);
    if (!prof) {
      prof = createDefaultProfile(profileId);
      await saveProfile(prof);
    }
    const [all, run, hist] = await Promise.all([
      getAllProfiles(),
      getActiveRun(profileId),
      getRunHistory(profileId),
    ]);
    setProfiles(all.length > 0 ? all : [prof]);
    setActiveProfile(prof);
    setActiveProfileId(profileId);
    setSavedRun(run);
    setRunHistory(hist);
    setSoundEnabled(prof.settings?.soundEnabled ?? true);
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadProfileData("P1");
  }, [loadProfileData]);

  const settings = useMemo(
    () =>
      activeProfile.settings || {
        language: "Português",
        crtEnabled: true,
        soundEnabled: true,
        animSpeed: 1,
      },
    [activeProfile.settings]
  );
  const langCode = getLangCode(settings.language);

  const updateSettings = useCallback(
    async (patch) => {
      const nextSettings = { ...settings, ...patch };
      if ("soundEnabled" in patch) {
        setSoundEnabled(patch.soundEnabled);
      }
      const nextProfile = { ...activeProfile, settings: nextSettings };
      setActiveProfile(nextProfile);
      setProfiles((prev) => prev.map((p) => (p.id === nextProfile.id ? nextProfile : p)));
      await saveProfile(nextProfile);
    },
    [activeProfile, settings]
  );

  const handleStartNewRun = async (stakeId = "easy") => {
    playButtonClick();
    const freshRun = createNewRunState(stakeId);
    await saveActiveRun(activeProfileId, freshRun);
    setSavedRun(freshRun);
    setActiveGameRun(freshRun);
    setRunSessionKey((k) => k + 1);
    setModal(null);
    setScreen("game");
  };

  const handleContinueSavedRun = () => {
    if (!savedRun) return;
    playButtonClick();
    setActiveGameRun(savedRun);
    setRunSessionKey((k) => k + 1);
    setModal(null);
    setScreen("game");
  };

  const handleSaveActiveRun = useCallback(
    async (runState) => {
      setSavedRun(runState);
      await saveActiveRun(activeProfileId, runState);
    },
    [activeProfileId]
  );

  const handleUnlockPowerUp = useCallback(
    async (powerUpId) => {
      setActiveProfile((prev) => {
        if (prev.unlockedPowerUps.includes(powerUpId)) return prev;
        const next = {
          ...prev,
          unlockedPowerUps: [...prev.unlockedPowerUps, powerUpId],
        };
        saveProfile(next);
        return next;
      });
    },
    []
  );

  const handleRecordHandPlayed = useCallback(async (handId, handScore) => {
    setActiveProfile((prev) => {
      const next = {
        ...prev,
        discoveredHands: {
          ...prev.discoveredHands,
          [handId]: (prev.discoveredHands?.[handId] || 0) + 1,
        },
        stats: {
          ...prev.stats,
          totalHandsPlayed: (prev.stats.totalHandsPlayed || 0) + 1,
          bestHandScore: Math.max(prev.stats.bestHandScore || 0, handScore || 0),
        },
      };
      saveProfile(next);
      return next;
    });
  }, []);

  const handleFinishRun = useCallback(
    async (runState, won) => {
      await clearActiveRun(activeProfileId);
      setSavedRun(null);

      await recordRunHistory({
        profileId: activeProfileId,
        anteReached: runState.ante,
        blindsCleared: runState.blindsCleared || 0,
        maxHandScore: runState.bestHandScore || 0,
        totalScore: runState.totalScore || 0,
        won,
        stake: runState.stakeId,
        powerUps: runState.powerUps.map((p) => p.id),
      });

      setActiveProfile((prev) => {
        const prevCompleted = Array.isArray(prev.completedModes) ? prev.completedModes : [];
        const normalizedModeId =
          runState.stakeId === "white"
            ? "easy"
            : runState.stakeId === "red"
              ? "medium"
              : runState.stakeId === "gold"
                ? "hard"
                : runState.stakeId || "easy";
        const nextCompleted =
          won && !prevCompleted.includes(normalizedModeId)
            ? [...prevCompleted, normalizedModeId]
            : prevCompleted;

        const next = {
          ...prev,
          completedModes: nextCompleted,
          stats: {
            ...prev.stats,
            runsPlayed: (prev.stats.runsPlayed || 0) + 1,
            runsWon: (prev.stats.runsWon || 0) + (won ? 1 : 0),
            bestAnte: Math.max(prev.stats.bestAnte || 0, runState.ante || 1),
            bestScore: Math.max(prev.stats.bestScore || 0, runState.totalScore || 0),
            bestHandScore: Math.max(prev.stats.bestHandScore || 0, runState.bestHandScore || 0),
          },
        };
        saveProfile(next);
        return next;
      });

      const hist = await getRunHistory(activeProfileId);
      setRunHistory(hist);
    },
    [activeProfileId]
  );

  const handleReturnMenu = async () => {
    playButtonClick();
    const freshSaved = await getActiveRun(activeProfileId);
    setSavedRun(freshSaved);
    setScreen("menu");
  };

  const handleRenameProfile = async (newName) => {
    const next = { ...activeProfile, name: newName };
    setActiveProfile(next);
    setProfiles((prev) => prev.map((p) => (p.id === next.id ? next : p)));
    await saveProfile(next);
  };

  const handleResetProfile = async () => {
    const fresh = await resetProfileProgress(activeProfileId);
    setActiveProfile(fresh);
    setSavedRun(null);
    setRunHistory([]);
    setProfiles((prev) => prev.map((p) => (p.id === fresh.id ? fresh : p)));
  };

  const handleUnlockWithCode = async (rawCode) => {
    const { valid, token } = await verifyUnlockCode(rawCode);
    if (!valid) {
      playLockToggle(false);
      return false;
    }
    playBlindWin();
    const next = { ...activeProfile, unlockToken: token };
    setActiveProfile(next);
    setProfiles((prev) => prev.map((p) => (p.id === next.id ? next : p)));
    await saveProfile(next);
    return true;
  };

  return (
    <>
      {screen === "menu" ? (
        <BalatroMenu
          title="BALADICE"
          version="1.0.1m-3d6"
          profile={`${activeProfile.id}`}
          languages={LANGUAGES}
          language={settings.language}
          crtEnabled={settings.crtEnabled}
          hasSavedRun={Boolean(savedRun)}
          onLanguageChange={(lang) => updateSettings({ language: lang })}
          onPlay={() => {
            playButtonClick();
            setModal("run_setup");
          }}
          onOptions={() => {
            playButtonClick();
            setModal("options");
          }}
          onQuit={() => {
            playButtonClick();
            setModal("quit");
          }}
          onCollection={() => {
            playButtonClick();
            setModal("collection");
          }}
          onProfile={() => {
            playButtonClick();
            setModal("profile");
          }}
        />
      ) : (
        activeGameRun && (
          <GameBoard
            key={runSessionKey}
            initialRunState={activeGameRun}
            langCode={langCode}
            settings={settings}
            onSaveRun={handleSaveActiveRun}
            onUnlockPowerUp={handleUnlockPowerUp}
            onRecordHandPlayed={handleRecordHandPlayed}
            onFinishRun={handleFinishRun}
            onOpenOptions={() => setModal("options")}
            onReturnMenu={handleReturnMenu}
            onStartFreshRun={handleStartNewRun}
          />
        )
      )}

      {modal === "run_setup" && (
        <RunSetupModal
          savedRun={savedRun}
          completedModes={activeProfile.completedModes || []}
          unlockToken={activeProfile.unlockToken || null}
          langCode={langCode}
          onContinueRun={handleContinueSavedRun}
          onStartNewRun={handleStartNewRun}
          onUnlockWithCode={handleUnlockWithCode}
          onClose={() => setModal(null)}
        />
      )}

      {modal === "collection" && (
        <CollectionModal
          profile={activeProfile}
          langCode={langCode}
          onClose={() => setModal(null)}
        />
      )}

      {modal === "options" && (
        <OptionsModal
          settings={settings}
          langCode={langCode}
          languages={LANGUAGES}
          onUpdateSettings={updateSettings}
          onResetProfile={screen === "menu" ? handleResetProfile : null}
          onClose={() => setModal(null)}
        />
      )}

      {modal === "profile" && (
        <ProfileModal
          profiles={profiles}
          activeProfile={activeProfile}
          runHistory={runHistory}
          langCode={langCode}
          onSelectProfile={(pid) => loadProfileData(pid)}
          onRenameProfile={handleRenameProfile}
          onClose={() => setModal(null)}
        />
      )}

      {modal === "quit" && (
        <div className="bd-modal-backdrop" role="dialog" aria-modal="true">
          <div className="bd-modal" style={{ width: "min(440px, 100%)", textAlign: "center" }}>
            <h2 className="bd-modal-title" style={{ marginBottom: 12 }}>
              {t(langCode, "menu.quitTitle")}
            </h2>
            <p style={{ color: "#cbd5e1", lineHeight: 1.45, marginBottom: 18 }}>
              {t(langCode, "menu.quitBody")}
            </p>
            <button type="button" className="bd-btn bd-btn-blue" onClick={() => setModal(null)}>
              {t(langCode, "menu.close")}
            </button>
          </div>
        </div>
      )}
    </>
  );
}

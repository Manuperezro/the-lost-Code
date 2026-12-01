import React, { useState } from 'react';
import {
  BookOpen,
  GraduationCap,
  Volume2,
  VolumeX,
  RotateCcw,
  Sparkles,
  Accessibility,
  ShieldCheck,
  Map,
} from 'lucide-react';
import { WORLDS } from './data/worlds';
import { ALL_MISSIONS, getMissionById } from './data/missions';
import { useGameProgress } from './hooks/useGameProgress';
import { WorldMap } from './components/WorldMap';
import { MissionScreen } from './components/MissionScreen';
import { CodeJournalModal } from './components/CodeJournalModal';
import { TeacherMenuModal } from './components/TeacherMenuModal';
import { FinalResultsScreen } from './components/FinalResultsScreen';
import { sound } from './engine/sound';

type ViewMode = 'map' | 'mission' | 'results';

export const App: React.FC = () => {
  const {
    state,
    totalXp,
    rankInfo,
    completedSet,
    completedWorlds,
    unlockedJournalIds,
    isWorldUnlocked,
    isMissionUnlocked,
    recordAttempt,
    recordHintUsed,
    saveDraftCode,
    completeMission,
    setLastPlayed,
    toggleMute,
    toggleReducedMotion,
    toggleTeacherUnlockAll,
    toggleTeacherDemoBanner,
    resetProgress,
  } = useGameProgress();

  const [view, setView] = useState<ViewMode>('map');
  const [activeMissionId, setActiveMissionId] = useState<number>(state.lastPlayedMissionId || 1);
  const [journalOpen, setJournalOpen] = useState(false);
  const [teacherOpen, setTeacherOpen] = useState(false);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);

  const openMission = (missionId: number) => {
    const m = getMissionById(missionId);
    if (!m) return;
    setActiveMissionId(missionId);
    setLastPlayed(m.worldId, m.id);
    setView('mission');
    window.scrollTo({ top: 0, behavior: state.reducedMotion ? 'auto' : 'smooth' });
  };

  const activeMission = getMissionById(activeMissionId) ?? ALL_MISSIONS[0];
  const activeWorld = WORLDS.find((w) => w.id === activeMission.worldId) ?? WORLDS[0];
  const nextMission = getMissionById(activeMission.id + 1);

  return (
    <div className="app-shell">
      {/* Persistent Classroom Demo Banner (when Teacher Demo Mode is toggled on) */}
      {state.teacherDemoBanner && (
        <div className="teacher-live-banner" role="status">
          <GraduationCap size={15} />
          <span>
            Local Classroom Demo Mode Active — All worlds unlocked &amp; worked solutions visible on screen.
          </span>
          <button type="button" className="banner-close-btn" onClick={toggleTeacherDemoBanner}>
            Hide Demo Mode
          </button>
        </div>
      )}

      {/* Top Navigation & HUD Bar */}
      <header className="top-hud">
        <button
          type="button"
          className="brand-btn"
          onClick={() => {
            sound.click();
            setView('map');
          }}
        >
          <span className="brand-icon" aria-hidden="true">
            <ShieldCheck size={20} />
          </span>
          <span className="brand-text">
            <strong>THE LOST CODE</strong>
            <small>Python Adventure</small>
          </span>
        </button>

        <div className="hud-rank-block" aria-label={`Rank Level ${rankInfo.current.level}: ${rankInfo.current.title}`}>
          <div className="hud-rank-row">
            <span className="rank-level">LVL {rankInfo.current.level}</span>
            <span className="rank-title">{rankInfo.current.title}</span>
            <span className="rank-xp">
              <Sparkles size={13} /> {totalXp} XP
            </span>
          </div>
          <div className="xp-bar-track" title={rankInfo.next ? `Next rank: ${rankInfo.next.title} (${rankInfo.next.minXp} XP)` : 'Max Rank Reached!'}>
            <div className="xp-bar-fill" style={{ width: `${rankInfo.progressPercent}%` }} />
          </div>
        </div>

        <nav className="hud-actions" aria-label="Game tools">
          {view !== 'map' && (
            <button
              type="button"
              className="hud-btn"
              onClick={() => {
                sound.click();
                setView('map');
              }}
            >
              <Map size={16} /> <span>Map</span>
            </button>
          )}

          <button
            type="button"
            className="hud-btn hud-btn-journal"
            onClick={() => {
              sound.click();
              setJournalOpen(true);
            }}
          >
            <BookOpen size={16} />
            <span>Journal</span>
            <span className="hud-count">{unlockedJournalIds.size}</span>
          </button>

          <button
            type="button"
            className="hud-btn"
            onClick={() => {
              sound.click();
              setTeacherOpen(true);
            }}
            title="Teacher & Classroom Demonstration Menu"
          >
            <GraduationCap size={16} /> <span>Teacher</span>
          </button>

          <button
            type="button"
            className={`hud-icon-btn ${state.muted ? 'is-off' : ''}`}
            onClick={toggleMute}
            aria-label={state.muted ? 'Unmute sound effects' : 'Mute sound effects'}
            title={state.muted ? 'Sound Muted (Click to unmute)' : 'Mute Sound'}
          >
            {state.muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
          </button>

          <button
            type="button"
            className={`hud-icon-btn ${state.reducedMotion ? 'is-active' : ''}`}
            onClick={toggleReducedMotion}
            aria-label={state.reducedMotion ? 'Disable reduced motion' : 'Enable reduced motion'}
            title={state.reducedMotion ? 'Reduced Motion: ON' : 'Reduced Motion: OFF'}
          >
            <Accessibility size={16} />
          </button>

          <button
            type="button"
            className="hud-icon-btn"
            onClick={() => setResetConfirmOpen(true)}
            aria-label="Reset adventure progress"
            title="Reset Saved Progress"
          >
            <RotateCcw size={16} />
          </button>
        </nav>
      </header>

      {/* Main Content Area */}
      <main className="main-stage">
        {view === 'map' && (
          <WorldMap
            completedSet={completedSet}
            completedWorlds={completedWorlds}
            unlockedAchievements={state.unlockedAchievements}
            isWorldUnlocked={isWorldUnlocked}
            isMissionUnlocked={isMissionUnlocked}
            lastPlayedWorldId={state.lastPlayedWorldId}
            onSelectMission={openMission}
            onOpenResults={() => setView('results')}
          />
        )}

        {view === 'mission' && (
          <MissionScreen
            world={activeWorld}
            mission={activeMission}
            alreadyCompleted={completedSet.has(activeMission.id)}
            savedCode={state.missions[activeMission.id]?.savedCode}
            onBackToMap={() => setView('map')}
            onAttempt={recordAttempt}
            onHintUsed={recordHintUsed}
            onDraftChange={saveDraftCode}
            onMissionComplete={(id, hints, saved) => {
              completeMission(id, hints, saved);
            }}
            onNextMission={() => {
              if (nextMission) openMission(nextMission.id);
            }}
            hasNextMission={Boolean(nextMission)}
            isFinalMission={activeMission.id === 40}
            onOpenResults={() => setView('results')}
            onOpenJournal={() => setJournalOpen(true)}
            teacherShowSolution={state.teacherDemoBanner}
          />
        )}

        {view === 'results' && (
          <FinalResultsScreen
            missionsProgress={state.missions}
            completedSet={completedSet}
            completedWorlds={completedWorlds}
            unlockedAchievements={state.unlockedAchievements}
            totalXp={totalXp}
            rank={rankInfo.current}
            onBackToMap={() => setView('map')}
            onReplayMission={openMission}
            onOpenJournal={() => setJournalOpen(true)}
          />
        )}
      </main>

      {/* Modals */}
      <CodeJournalModal
        open={journalOpen}
        onClose={() => setJournalOpen(false)}
        unlockedIds={unlockedJournalIds}
      />

      <TeacherMenuModal
        open={teacherOpen}
        onClose={() => setTeacherOpen(false)}
        unlockAll={state.teacherUnlockAll}
        onToggleUnlockAll={toggleTeacherUnlockAll}
        demoBanner={state.teacherDemoBanner}
        onToggleDemoBanner={toggleTeacherDemoBanner}
        onJumpToMission={openMission}
        onResetProgress={() => {
          resetProgress();
          setView('map');
        }}
      />

      {/* Reset Progress Confirmation Modal */}
      {resetConfirmOpen && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Reset progress confirmation">
          <div className="modal-card modal-narrow">
            <h2>Reset Adventure Progress?</h2>
            <p>
              This will clear all saved missions, XP, collected relics, and Code Journal unlocks in
              this browser so you can start a fresh adventure.
            </p>
            <div className="modal-footer-actions">
              <button
                type="button"
                className="btn-ghost"
                onClick={() => setResetConfirmOpen(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn-danger"
                onClick={() => {
                  resetProgress();
                  setResetConfirmOpen(false);
                  setView('map');
                }}
              >
                Yes, Reset Progress
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;

import React, { useMemo } from 'react';
import {
  Crown,
  Trophy,
  CheckCircle2,
  AlertTriangle,
  BookOpen,
  RotateCcw,
  ArrowLeft,
  Sparkles,
  Award,
} from 'lucide-react';
import { WORLDS } from '../data/worlds';
import { getMissionsForWorld } from '../data/missions';
import { ACHIEVEMENTS } from '../data/progression';
import { MissionProgressRecord, RankDefinition } from '../types/game';

interface FinalResultsScreenProps {
  missionsProgress: Record<number, MissionProgressRecord>;
  completedSet: Set<number>;
  completedWorlds: number[];
  unlockedAchievements: string[];
  totalXp: number;
  rank: RankDefinition;
  onBackToMap: () => void;
  onReplayMission: (missionId: number) => void;
  onOpenJournal: () => void;
}

export const FinalResultsScreen: React.FC<FinalResultsScreenProps> = ({
  missionsProgress,
  completedSet,
  completedWorlds,
  unlockedAchievements,
  totalXp,
  rank,
  onBackToMap,
  onReplayMission,
  onOpenJournal,
}) => {
  const defeatedBoss = completedSet.has(40);

  const worldAnalytics = useMemo(() => {
    return WORLDS.map((w) => {
      const missions = getMissionsForWorld(w.id);
      const completed = missions.filter((m) => completedSet.has(m.id)).length;
      const totalHints = missions.reduce(
        (sum, m) => sum + (missionsProgress[m.id]?.hintsUsed ?? 0),
        0
      );
      const totalAttempts = missions.reduce(
        (sum, m) => sum + (missionsProgress[m.id]?.attempts ?? 0),
        0
      );
      const avgAttempts = completed > 0 ? totalAttempts / completed : 0;

      let status: 'mastered' | 'practice' | 'not-started' = 'not-started';
      if (completed === 5 && totalHints <= 2 && avgAttempts <= 2.2) {
        status = 'mastered';
      } else if (completed > 0) {
        status = 'practice';
      }

      return {
        world: w,
        completed,
        totalHints,
        totalAttempts,
        status,
        firstMissionId: missions[0].id,
      };
    });
  }, [completedSet, missionsProgress]);

  const masteredWorlds = worldAnalytics.filter((a) => a.status === 'mastered');
  const practiceWorlds = worldAnalytics.filter((a) => a.status === 'practice');
  const unstartedWorlds = worldAnalytics.filter((a) => a.status === 'not-started');

  const revisionSummary = useMemo(() => {
    if (completedSet.size === 0) {
      return 'Start with World 1 (Starter Village) to begin repairing the Lost Code!';
    }
    if (defeatedBoss && practiceWorlds.length === 0) {
      return 'Outstanding work! You restored all 8 worlds with minimal hints and strong accuracy across syntax, variables, input/conversion, decisions, loops, and debugging.';
    }
    if (practiceWorlds.length > 0) {
      const names = practiceWorlds
        .slice(0, 3)
        .map((p) => `${p.world.subtitle} (${p.world.name})`)
        .join(', ');
      return `Great persistence! You have completed ${completedSet.size} of 40 missions. For extra confidence before your assessment, review your Code Journal notes and replay: ${names}.`;
    }
    return `You have completed ${completedSet.size} of 40 missions so far and mastered ${masteredWorlds.length} world(s). Keep going to defeat The Bug!`;
  }, [completedSet.size, defeatedBoss, masteredWorlds.length, practiceWorlds]);

  return (
    <div className="results-page">
      <div className={`results-hero ${defeatedBoss ? 'is-victory' : ''}`}>
        <div className="results-crown">
          {defeatedBoss ? <Crown size={42} /> : <Trophy size={38} />}
        </div>
        <span className="banner-kicker">
          {defeatedBoss ? 'KINGDOM RESTORED — PYTHON HERO!' : 'ADVENTURE PROGRESS SUMMARY'}
        </span>
        <h1>
          {defeatedBoss
            ? 'Congratulations! You Defeated The Bug!'
            : 'Your Python Adventure Report'}
        </h1>
        <p className="results-sub">{revisionSummary}</p>

        <div className="results-kpi-row">
          <div className="kpi-card">
            <span className="kpi-val">{completedSet.size} / 40</span>
            <span className="kpi-lbl">Missions Completed</span>
          </div>
          <div className="kpi-card">
            <span className="kpi-val">{totalXp} XP</span>
            <span className="kpi-lbl">Rank: {rank.title}</span>
          </div>
          <div className="kpi-card">
            <span className="kpi-val">{completedWorlds.length} / 8</span>
            <span className="kpi-lbl">Worlds Restored</span>
          </div>
          <div className="kpi-card">
            <span className="kpi-val">
              {unlockedAchievements.length} / {ACHIEVEMENTS.length}
            </span>
            <span className="kpi-lbl">Achievements</span>
          </div>
        </div>

        <div className="results-actions">
          <button type="button" className="btn-primary" onClick={onBackToMap}>
            <ArrowLeft size={16} /> Back to World Map
          </button>
          <button type="button" className="btn-secondary" onClick={() => onReplayMission(1)}>
            <RotateCcw size={16} /> Replay Missions
          </button>
          <button type="button" className="btn-ghost" onClick={onOpenJournal}>
            <BookOpen size={16} /> Open Code Journal
          </button>
        </div>
      </div>

      {/* Mastery & Practice Breakdown */}
      <div className="results-columns">
        <section className="results-panel">
          <h3>
            <CheckCircle2 size={18} className="txt-emerald" /> Topics Mastered ({masteredWorlds.length})
          </h3>
          {masteredWorlds.length === 0 ? (
            <p className="empty-note">
              Complete all 5 missions in a world with steady accuracy to earn Mastery here!
            </p>
          ) : (
            <div className="topic-cards-list">
              {masteredWorlds.map((item) => (
                <div key={item.world.id} className="topic-summary-card is-mastered">
                  <div>
                    <strong>
                      World {item.world.id}: {item.world.subtitle}
                    </strong>
                    <p>{item.world.learningObjective}</p>
                  </div>
                  <button
                    type="button"
                    className="btn-ghost btn-sm"
                    onClick={() => onReplayMission(item.firstMissionId)}
                  >
                    Replay
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="results-panel">
          <h3>
            <AlertTriangle size={18} className="txt-amber" /> Topics for Extra Practice (
            {practiceWorlds.length + unstartedWorlds.length})
          </h3>
          {practiceWorlds.length === 0 && unstartedWorlds.length === 0 ? (
            <p className="empty-note">
              Amazing — you have mastered every single topic in the kingdom!
            </p>
          ) : (
            <div className="topic-cards-list">
              {practiceWorlds.map((item) => (
                <div key={item.world.id} className="topic-summary-card is-practice">
                  <div>
                    <strong>
                      World {item.world.id}: {item.world.subtitle} ({item.completed}/5)
                    </strong>
                    <p>
                      Hints used: {item.totalHints} · Attempts: {item.totalAttempts} — try replaying
                      without hints to build muscle memory!
                    </p>
                  </div>
                  <button
                    type="button"
                    className="btn-secondary btn-sm"
                    onClick={() => onReplayMission(item.firstMissionId)}
                  >
                    Practise
                  </button>
                </div>
              ))}
              {unstartedWorlds.map((item) => (
                <div key={item.world.id} className="topic-summary-card is-unstarted">
                  <div>
                    <strong>
                      World {item.world.id}: {item.world.subtitle} (Not started yet)
                    </strong>
                    <p>{item.world.learningObjective}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Achievements Showcase */}
      <section className="results-panel">
        <h3>
          <Award size={18} /> Achievements Unlocked
        </h3>
        <div className="achievements-grid">
          {ACHIEVEMENTS.map((ach) => {
            const unlocked = unlockedAchievements.includes(ach.id);
            return (
              <div key={ach.id} className={`ach-card ${unlocked ? 'is-unlocked' : 'is-locked'}`}>
                <div className="ach-title">
                  <Sparkles size={14} />
                  <span>{ach.title}</span>
                </div>
                <p>{ach.description}</p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

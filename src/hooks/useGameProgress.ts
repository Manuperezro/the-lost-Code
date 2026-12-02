import { useCallback, useEffect, useMemo, useState } from 'react';
import { GameProgressState, JournalTopicId, MissionProgressRecord } from '../types/game';
import { ALL_MISSIONS, getMissionsForWorld } from '../data/missions';
import { WORLDS } from '../data/worlds';
import { getRankForXp } from '../data/progression';
import { sound } from '../engine/sound';

const STORAGE_KEY = 'python_adventure_lost_code_v1';

const DEFAULT_STATE: GameProgressState = {
  playerNickname: 'ByteRunner',
  missions: {},
  unlockedAchievements: [],
  muted: true,
  reducedMotion: false,
  teacherUnlockAll: false,
  teacherDemoBanner: false,
  lastPlayedWorldId: 1,
  lastPlayedMissionId: 1,
};

function loadInitialState(): GameProgressState {
  if (typeof window === 'undefined') return DEFAULT_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const prefersReduced =
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      return { ...DEFAULT_STATE, reducedMotion: prefersReduced };
    }
    const parsed = JSON.parse(raw) as Partial<GameProgressState>;
    return {
      ...DEFAULT_STATE,
      ...parsed,
      missions: parsed.missions ?? {},
      unlockedAchievements: Array.isArray(parsed.unlockedAchievements)
        ? parsed.unlockedAchievements
        : [],
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export function useGameProgress() {
  const [state, setState] = useState<GameProgressState>(loadInitialState);

  useEffect(() => {
    sound.setMuted(state.muted);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [state]);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.classList.toggle('reduced-motion', state.reducedMotion);
    }
  }, [state.reducedMotion]);

  const totalXp = useMemo(() => {
    return Object.values(state.missions).reduce((sum, rec) => sum + (rec.xpEarned || 0), 0);
  }, [state.missions]);

  const completedMissionIds = useMemo(() => {
    return Object.entries(state.missions)
      .filter(([, rec]) => rec.completed)
      .map(([id]) => Number(id));
  }, [state.missions]);

  const completedSet = useMemo(() => new Set(completedMissionIds), [completedMissionIds]);

  const rankInfo = useMemo(() => getRankForXp(totalXp), [totalXp]);

  const completedWorlds = useMemo(() => {
    return WORLDS.filter((w) => {
      const worldMissions = getMissionsForWorld(w.id);
      return worldMissions.every((m) => completedSet.has(m.id));
    }).map((w) => w.id);
  }, [completedSet]);

  const unlockedJournalIds = useMemo(() => {
    const set = new Set<JournalTopicId>();
    if (state.teacherUnlockAll) {
      ALL_MISSIONS.forEach((m) => m.unlocksJournal.forEach((j) => set.add(j)));
      return set;
    }
    ALL_MISSIONS.forEach((m) => {
      if (completedSet.has(m.id)) {
        m.unlocksJournal.forEach((j) => set.add(j));
      }
    });
    return set;
  }, [completedSet, state.teacherUnlockAll]);

  const isWorldUnlocked = useCallback(
    (worldId: number): boolean => {
      if (worldId === 1 || state.teacherUnlockAll) return true;
      const prevMissions = getMissionsForWorld(worldId - 1);
      return prevMissions.every((m) => completedSet.has(m.id));
    },
    [completedSet, state.teacherUnlockAll]
  );

  const isMissionUnlocked = useCallback(
    (missionId: number): boolean => {
      if (state.teacherUnlockAll) return true;
      const mission = ALL_MISSIONS.find((m) => m.id === missionId);
      if (!mission) return false;
      if (!isWorldUnlocked(mission.worldId)) return false;
      if (mission.orderInWorld === 1) return true;
      const worldMissions = getMissionsForWorld(mission.worldId);
      const prev = worldMissions.find((m) => m.orderInWorld === mission.orderInWorld - 1);
      return prev ? completedSet.has(prev.id) : true;
    },
    [completedSet, isWorldUnlocked, state.teacherUnlockAll]
  );

  const recordAttempt = useCallback((missionId: number, savedCode?: string) => {
    setState((prev) => {
      const current: MissionProgressRecord = prev.missions[missionId] ?? {
        completed: false,
        attempts: 0,
        hintsUsed: 0,
        xpEarned: 0,
      };
      return {
        ...prev,
        missions: {
          ...prev.missions,
          [missionId]: {
            ...current,
            attempts: current.attempts + 1,
            savedCode: savedCode ?? current.savedCode,
          },
        },
      };
    });
  }, []);

  const recordHintUsed = useCallback((missionId: number, hintLevel: number) => {
    setState((prev) => {
      const current: MissionProgressRecord = prev.missions[missionId] ?? {
        completed: false,
        attempts: 0,
        hintsUsed: 0,
        xpEarned: 0,
      };
      return {
        ...prev,
        missions: {
          ...prev.missions,
          [missionId]: {
            ...current,
            hintsUsed: Math.max(current.hintsUsed, hintLevel),
          },
        },
      };
    });
  }, []);

  const saveDraftCode = useCallback((missionId: number, code: string) => {
    setState((prev) => {
      const current: MissionProgressRecord = prev.missions[missionId] ?? {
        completed: false,
        attempts: 0,
        hintsUsed: 0,
        xpEarned: 0,
      };
      return {
        ...prev,
        missions: {
          ...prev.missions,
          [missionId]: {
            ...current,
            savedCode: code,
          },
        },
      };
    });
  }, []);

  const completeMission = useCallback(
    (missionId: number, hintsUsedThisRun: number, savedCode?: string) => {
      const mission = ALL_MISSIONS.find((m) => m.id === missionId);
      if (!mission) return { newlyEarnedXp: 0, unlockedWorldReward: null as string | null, newAchievements: [] as string[] };

      let newlyEarnedXp = 0;
      let unlockedWorldReward: string | null = null;
      const newAchievements: string[] = [];

      setState((prev) => {
        const existing = prev.missions[missionId];
        const totalHints = Math.max(existing?.hintsUsed ?? 0, hintsUsedThisRun);
        const earned =
          existing?.completed
            ? existing.xpEarned
            : mission.xpReward + (totalHints === 0 ? mission.noHintBonusXp : 0);

        if (!existing?.completed) {
          newlyEarnedXp = earned;
        }

        const nextMissions: Record<number, MissionProgressRecord> = {
          ...prev.missions,
          [missionId]: {
            completed: true,
            attempts: (existing?.attempts ?? 0) + 1,
            hintsUsed: totalHints,
            xpEarned: earned,
            savedCode: savedCode ?? existing?.savedCode,
            completedAt: existing?.completedAt ?? new Date().toISOString(),
          },
        };

        const achSet = new Set(prev.unlockedAchievements);
        if (!achSet.has('first-bug-fixed')) {
          achSet.add('first-bug-fixed');
          newAchievements.push('first-bug-fixed');
        }

        // Check if world is now complete
        const worldMissions = getMissionsForWorld(mission.worldId);
        const worldNowDone = worldMissions.every((m) => nextMissions[m.id]?.completed);
        const worldObj = WORLDS.find((w) => w.id === mission.worldId);
        if (worldNowDone && worldObj && !achSet.has(worldObj.achievementId)) {
          achSet.add(worldObj.achievementId);
          newAchievements.push(worldObj.achievementId);
          unlockedWorldReward = worldObj.rewardName;
        }

        return {
          ...prev,
          missions: nextMissions,
          unlockedAchievements: Array.from(achSet),
          lastPlayedWorldId: mission.worldId,
          lastPlayedMissionId: mission.id,
        };
      });

      return { newlyEarnedXp, unlockedWorldReward, newAchievements };
    },
    []
  );

  const setLastPlayed = useCallback((worldId: number, missionId: number) => {
    setState((prev) => ({
      ...prev,
      lastPlayedWorldId: worldId,
      lastPlayedMissionId: missionId,
    }));
  }, []);

  const toggleMute = useCallback(() => {
    setState((prev) => ({ ...prev, muted: !prev.muted }));
  }, []);

  const toggleReducedMotion = useCallback(() => {
    setState((prev) => ({ ...prev, reducedMotion: !prev.reducedMotion }));
  }, []);

  const toggleTeacherUnlockAll = useCallback(() => {
    setState((prev) => ({ ...prev, teacherUnlockAll: !prev.teacherUnlockAll }));
  }, []);

  const toggleTeacherDemoBanner = useCallback(() => {
    setState((prev) => ({ ...prev, teacherDemoBanner: !prev.teacherDemoBanner }));
  }, []);

  const setPlayerNickname = useCallback((nickname: string) => {
    const cleaned = nickname.slice(0, 18);
    setState((prev) => ({
      ...prev,
      playerNickname: cleaned || 'ByteRunner',
    }));
  }, []);

  const resetProgress = useCallback(() => {
    setState((prev) => ({
      ...DEFAULT_STATE,
      playerNickname: prev.playerNickname || 'ByteRunner',
      muted: prev.muted,
      reducedMotion: prev.reducedMotion,
    }));
  }, []);

  return {
    state,
    totalXp,
    rankInfo,
    completedMissionIds,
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
    setPlayerNickname,
    toggleMute,
    toggleReducedMotion,
    toggleTeacherUnlockAll,
    toggleTeacherDemoBanner,
    resetProgress,
  };
}

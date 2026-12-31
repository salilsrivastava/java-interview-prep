import { useState, useEffect, useCallback } from 'react';
import { MasteryStatus, MockRating, PrepStoreState } from '../types';

const STORAGE_KEY = 'jvm_atlas_prep_state_v1';

function getDefaultTargetDate(): string {
  const target = new Date();
  target.setDate(target.getDate() + 90);
  return target.toISOString().split('T')[0];
}

export function createInitialState(): PrepStoreState {
  return {
    targetDate: getDefaultTargetDate(),
    completedTasks: {},
    deepDiveMastery: {},
    deepDiveNotes: {},
    completedDsaProblems: {},
    completedDesignSteps: {},
    watchedVideos: {},
    quizAnswers: {},
    practicedQuestions: {},
    qbankNotes: {},
    mockRatings: {},
    mockNotes: {},
    lastActiveWeek: 1,
    updatedAt: new Date().toISOString(),
  };
}

function loadState(): PrepStoreState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as Partial<PrepStoreState>;
    return {
      ...createInitialState(),
      ...parsed,
      completedTasks: parsed.completedTasks ?? {},
      deepDiveMastery: parsed.deepDiveMastery ?? {},
      deepDiveNotes: parsed.deepDiveNotes ?? {},
      completedDsaProblems: parsed.completedDsaProblems ?? {},
      completedDesignSteps: parsed.completedDesignSteps ?? {},
      watchedVideos: parsed.watchedVideos ?? {},
      quizAnswers: parsed.quizAnswers ?? {},
      practicedQuestions: parsed.practicedQuestions ?? {},
      qbankNotes: parsed.qbankNotes ?? {},
      mockRatings: parsed.mockRatings ?? {},
      mockNotes: parsed.mockNotes ?? {},
    };
  } catch {
    return createInitialState();
  }
}

export function usePrepStore() {
  const [state, setState] = useState<PrepStoreState>(() => loadState());

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors in restricted frames
    }
  }, [state]);

  const setTargetDate = useCallback((targetDate: string) => {
    setState((prev) => ({
      ...prev,
      targetDate,
      updatedAt: new Date().toISOString(),
    }));
  }, []);

  const toggleTask = useCallback((taskId: string, weekNumber?: number) => {
    setState((prev) => {
      const next = { ...prev.completedTasks };
      if (next[taskId]) {
        delete next[taskId];
      } else {
        next[taskId] = true;
      }
      return {
        ...prev,
        completedTasks: next,
        lastActiveWeek: weekNumber ?? prev.lastActiveWeek,
        updatedAt: new Date().toISOString(),
      };
    });
  }, []);

  const setDeepDiveMastery = useCallback((id: string, status: MasteryStatus) => {
    setState((prev) => ({
      ...prev,
      deepDiveMastery: { ...prev.deepDiveMastery, [id]: status },
      updatedAt: new Date().toISOString(),
    }));
  }, []);

  const setDeepDiveNote = useCallback((id: string, note: string) => {
    setState((prev) => ({
      ...prev,
      deepDiveNotes: { ...prev.deepDiveNotes, [id]: note },
      updatedAt: new Date().toISOString(),
    }));
  }, []);

  const toggleDsaProblem = useCallback((problemId: string) => {
    setState((prev) => {
      const next = { ...prev.completedDsaProblems };
      if (next[problemId]) {
        delete next[problemId];
      } else {
        next[problemId] = true;
      }
      return {
        ...prev,
        completedDsaProblems: next,
        updatedAt: new Date().toISOString(),
      };
    });
  }, []);

  const toggleDesignStep = useCallback((stepId: string) => {
    setState((prev) => {
      const next = { ...prev.completedDesignSteps };
      if (next[stepId]) {
        delete next[stepId];
      } else {
        next[stepId] = true;
      }
      return {
        ...prev,
        completedDesignSteps: next,
        updatedAt: new Date().toISOString(),
      };
    });
  }, []);

  const toggleWatchedVideo = useCallback((videoId: string) => {
    setState((prev) => {
      const next = { ...prev.watchedVideos };
      if (next[videoId]) {
        delete next[videoId];
      } else {
        next[videoId] = true;
      }
      return {
        ...prev,
        watchedVideos: next,
        updatedAt: new Date().toISOString(),
      };
    });
  }, []);

  const setQuizAnswer = useCallback((questionId: string, optionIndex: number) => {
    setState((prev) => ({
      ...prev,
      quizAnswers: { ...prev.quizAnswers, [questionId]: optionIndex },
      updatedAt: new Date().toISOString(),
    }));
  }, []);

  const togglePracticedQuestion = useCallback((id: string) => {
    setState((prev) => {
      const next = { ...prev.practicedQuestions };
      if (next[id]) {
        delete next[id];
      } else {
        next[id] = true;
      }
      return {
        ...prev,
        practicedQuestions: next,
        updatedAt: new Date().toISOString(),
      };
    });
  }, []);

  const setQbankNote = useCallback((id: string, note: string) => {
    setState((prev) => ({
      ...prev,
      qbankNotes: { ...prev.qbankNotes, [id]: note },
      updatedAt: new Date().toISOString(),
    }));
  }, []);

  const setMockRating = useCallback((id: string, rating: MockRating) => {
    setState((prev) => ({
      ...prev,
      mockRatings: { ...prev.mockRatings, [id]: rating },
      updatedAt: new Date().toISOString(),
    }));
  }, []);

  const setMockNote = useCallback((id: string, note: string) => {
    setState((prev) => ({
      ...prev,
      mockNotes: { ...prev.mockNotes, [id]: note },
      updatedAt: new Date().toISOString(),
    }));
  }, []);

  const importState = useCallback((jsonText: string): { ok: boolean; error?: string } => {
    try {
      const parsed = JSON.parse(jsonText) as Partial<PrepStoreState>;
      if (!parsed || typeof parsed !== 'object') {
        return { ok: false, error: 'Invalid backup format.' };
      }
      const next: PrepStoreState = {
        ...createInitialState(),
        ...parsed,
        completedTasks: parsed.completedTasks ?? {},
        deepDiveMastery: parsed.deepDiveMastery ?? {},
        deepDiveNotes: parsed.deepDiveNotes ?? {},
        completedDsaProblems: parsed.completedDsaProblems ?? {},
        completedDesignSteps: parsed.completedDesignSteps ?? {},
        watchedVideos: parsed.watchedVideos ?? {},
        quizAnswers: parsed.quizAnswers ?? {},
        practicedQuestions: parsed.practicedQuestions ?? {},
        qbankNotes: parsed.qbankNotes ?? {},
        mockRatings: parsed.mockRatings ?? {},
        mockNotes: parsed.mockNotes ?? {},
        updatedAt: new Date().toISOString(),
      };
      setState(next);
      return { ok: true };
    } catch {
      return { ok: false, error: 'Could not parse JSON backup file.' };
    }
  }, []);

  const resetAll = useCallback(() => {
    setState(createInitialState());
  }, []);

  return {
    state,
    setTargetDate,
    toggleTask,
    setDeepDiveMastery,
    setDeepDiveNote,
    toggleDsaProblem,
    toggleDesignStep,
    toggleWatchedVideo,
    setQuizAnswer,
    togglePracticedQuestion,
    setQbankNote,
    setMockRating,
    setMockNote,
    importState,
    resetAll,
  };
}

import { useState, useEffect, useMemo } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import { MOCK_QUESTIONS } from '../data/mockQuestionsData';
import { MockRating } from '../types';

interface MockDrillViewProps {
  ratings: Record<string, MockRating>;
  notes: Record<string, string>;
  onRate: (id: string, rating: MockRating) => void;
  onNote: (id: string, note: string) => void;
}

type DrillFilter =
  | 'All'
  | 'Weak Areas'
  | 'JVM & GC'
  | 'Concurrency & JMM'
  | 'Spring Boot Internals'
  | 'Microservices & Data'
  | 'System Design';

const FILTER_OPTIONS: DrillFilter[] = [
  'All',
  'Weak Areas',
  'JVM & GC',
  'Concurrency & JMM',
  'Spring Boot Internals',
  'Microservices & Data',
  'System Design',
];

export function MockDrillView({ ratings, notes, onRate, onNote }: MockDrillViewProps) {
  const [filter, setFilter] = useState<DrillFilter>('All');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);

  const deck = useMemo(() => {
    return MOCK_QUESTIONS.filter((q) => {
      if (filter === 'All') return true;
      if (filter === 'Weak Areas') {
        const r = ratings[q.id];
        return r === 'missed' || r === 'partial';
      }
      return q.track === filter;
    });
  }, [filter, ratings]);

  const safeIndex = deck.length > 0 ? Math.min(currentIndex, deck.length - 1) : 0;
  const current = deck[safeIndex];

  const [timerPresetMin, setTimerPresetMin] = useState<2 | 5 | 10>(
    current?.recommendedMinutes ?? 2
  );
  const [secondsLeft, setSecondsLeft] = useState((current?.recommendedMinutes ?? 2) * 60);
  const [timerRunning, setTimerRunning] = useState(false);

  useEffect(() => {
    if (!current) return;
    setRevealed(false);
    setTimerRunning(false);
    setTimerPresetMin(current.recommendedMinutes);
    setSecondsLeft(current.recommendedMinutes * 60);
  }, [current?.id]);

  useEffect(() => {
    if (!timerRunning) return;
    const handle = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(handle);
  }, [timerRunning]);

  const formatTimer = (totalSec: number) => {
    const m = Math.floor(totalSec / 60);
    const s = totalSec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const applyPreset = (mins: 2 | 5 | 10) => {
    setTimerRunning(false);
    setTimerPresetMin(mins);
    setSecondsLeft(mins * 60);
  };

  const stats = useMemo(() => {
    const nailed = MOCK_QUESTIONS.filter((q) => ratings[q.id] === 'nailed').length;
    const partial = MOCK_QUESTIONS.filter((q) => ratings[q.id] === 'partial').length;
    const missed = MOCK_QUESTIONS.filter((q) => ratings[q.id] === 'missed').length;
    return { nailed, partial, missed, total: MOCK_QUESTIONS.length };
  }, [ratings]);

  const handleFilterChange = (next: DrillFilter) => {
    setFilter(next);
    setCurrentIndex(0);
    setRevealed(false);
    setTimerRunning(false);
  };

  const goPrev = () => {
    if (deck.length === 0) return;
    setCurrentIndex((prev) => (prev - 1 + deck.length) % deck.length);
  };

  const goNext = () => {
    if (deck.length === 0) return;
    setCurrentIndex((prev) => (prev + 1) % deck.length);
  };

  const currentRating = current ? ratings[current.id] : undefined;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E2E8F0] pb-5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A] tracking-tight">
            Timed Mock Interview Drill
          </h1>
          <p className="text-sm text-[#475569] mt-1">
            Practice crisp, trade-off-first verbal answers under real time pressure. Reveal the rubric only after speaking aloud.
          </p>
        </div>

        <div className="flex items-center gap-4 text-xs text-[#475569] tabular-nums shrink-0">
          <span>
            <strong className="text-[#047857] font-semibold">{stats.nailed}</strong> Nailed
          </span>
          <span aria-hidden="true">·</span>
          <span>
            <strong className="text-[#B45309] font-semibold">{stats.partial}</strong> Partial
          </span>
          <span aria-hidden="true">·</span>
          <span>
            <strong className="text-[#B91C1C] font-semibold">{stats.missed}</strong> Missed
          </span>
          <span aria-hidden="true">·</span>
          <span>{stats.total} Total</span>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex items-center gap-1 p-1 bg-[#E2E8F0]/70 rounded-lg overflow-x-auto w-fit max-w-full">
        {FILTER_OPTIONS.map((opt) => (
          <button
            key={opt}
            type="button"
            onClick={() => handleFilterChange(opt)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              filter === opt
                ? 'bg-white text-[#0F172A] shadow-xs'
                : 'text-[#475569] hover:text-[#0F172A]'
            }`}
          >
            {opt}
          </button>
        ))}
      </div>

      {!current ? (
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-10 text-center space-y-3">
          <p className="text-base font-semibold text-[#0F172A]">
            No questions in your Weak Areas queue right now.
          </p>
          <p className="text-sm text-[#64748B]">
            Rate any missed or partial prompts in the full deck to build a focused review queue.
          </p>
          <button
            type="button"
            onClick={() => handleFilterChange('All')}
            className="px-4 py-2 text-xs font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors cursor-pointer"
          >
            Return to All Questions
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Primary Drill Card */}
          <article className="lg:col-span-8 bg-white border border-[#E2E8F0] rounded-xl p-6 sm:p-8 space-y-7">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E2E8F0] pb-4">
              <div className="text-xs text-[#64748B] tabular-nums">
                Question {safeIndex + 1} of {deck.length} · {current.track} · {current.tier}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={goPrev}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#334155] bg-[#F8FAFC] border border-[#CBD5E1] hover:bg-[#F1F5F9] rounded-md cursor-pointer"
                  aria-label="Previous question"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  Prev
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#334155] bg-[#F8FAFC] border border-[#CBD5E1] hover:bg-[#F1F5F9] rounded-md cursor-pointer"
                  aria-label="Next question"
                >
                  Next
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="space-y-2.5">
              <div className="text-xs font-medium text-[#1D4ED8]">{current.context}</div>
              <h2 className="text-xl sm:text-[23px] font-bold text-[#0F172A] leading-snug tracking-tight text-balance">
                {current.question}
              </h2>
            </div>

            {/* Spoken / Draft Scratchpad */}
            <div className="space-y-1.5">
              <label
                htmlFor={`mock-note-${current.id}`}
                className="text-xs font-medium text-[#64748B]"
              >
                Optional bullet outline before revealing rubric (saved locally)
              </label>
              <textarea
                id={`mock-note-${current.id}`}
                rows={3}
                value={notes[current.id] ?? ''}
                onChange={(e) => onNote(current.id, e.target.value)}
                placeholder="Write 2–3 keywords for your opening framing, trade-off, and failure mode..."
                className="w-full rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] px-4 py-2.5 text-sm text-[#0F172A] focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#1D4ED8]/25 focus:border-[#1D4ED8]"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => setRevealed((prev) => !prev)}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors cursor-pointer"
              >
                {revealed ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                {revealed ? 'Hide Model Answer' : 'Reveal Rubric & Model Answer'}
              </button>

              {currentRating && (
                <span
                  className={`text-xs font-medium ${
                    currentRating === 'nailed'
                      ? 'text-[#047857]'
                      : currentRating === 'partial'
                      ? 'text-[#B45309]'
                      : 'text-[#B91C1C]'
                  }`}
                >
                  Last rating:{' '}
                  {currentRating === 'nailed'
                    ? 'Nailed It'
                    : currentRating === 'partial'
                    ? 'Partial'
                    : 'Missed'}
                </span>
              )}
            </div>

            {/* Revealed Comparison & Rubric */}
            {revealed && (
              <div className="space-y-5 pt-5 border-t border-[#E2E8F0]">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-lg bg-[#FEF2F2]/60 border border-[#FECACA] space-y-1.5">
                    <div className="text-xs font-semibold text-[#991B1B]">
                      Mid-level trap answer
                    </div>
                    <p className="text-[13.5px] text-[#7F1D1D] leading-relaxed">
                      {current.midLevelAnswer}
                    </p>
                  </div>
                  <div className="p-4 rounded-lg bg-[#ECFDF5]/70 border border-[#A7F3D0] space-y-1.5">
                    <div className="text-xs font-semibold text-[#065F46]">
                      High-paying senior answer
                    </div>
                    <p className="text-[13.5px] text-[#064E3B] leading-relaxed">
                      {current.seniorAnswer}
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="text-xs font-semibold text-[#0F172A]">
                    Self-check rubric points
                  </div>
                  <ul className="space-y-1.5 text-[13.5px] text-[#334155]">
                    {current.rubricPoints.map((pt, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="text-[#1D4ED8] font-mono text-xs mt-1">
                          0{i + 1}.
                        </span>
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-4 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs font-medium text-[#475569]">
                    How strongly did you hit the rubric?
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onRate(current.id, 'missed')}
                      className={`px-3.5 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                        currentRating === 'missed'
                          ? 'bg-[#B91C1C] border-[#B91C1C] text-white'
                          : 'bg-white border-[#FCA5A5] text-[#991B1B] hover:bg-[#FEF2F2]'
                      }`}
                    >
                      Missed
                    </button>
                    <button
                      type="button"
                      onClick={() => onRate(current.id, 'partial')}
                      className={`px-3.5 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                        currentRating === 'partial'
                          ? 'bg-[#B45309] border-[#B45309] text-white'
                          : 'bg-white border-[#FCD34D] text-[#92400E] hover:bg-[#FFFBEB]'
                      }`}
                    >
                      Partial
                    </button>
                    <button
                      type="button"
                      onClick={() => onRate(current.id, 'nailed')}
                      className={`px-3.5 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                        currentRating === 'nailed'
                          ? 'bg-[#047857] border-[#047857] text-white'
                          : 'bg-white border-[#6EE7B7] text-[#065F46] hover:bg-[#ECFDF5]'
                      }`}
                    >
                      Nailed It
                    </button>
                  </div>
                </div>
              </div>
            )}
          </article>

          {/* Timer & Deck Sidebar */}
          <aside className="lg:col-span-4 space-y-5">
            <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-5">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-[#0F172A]">Answer Timer</h3>
                <span className="text-xs text-[#64748B]">
                  Target: {current.recommendedMinutes}m
                </span>
              </div>

              <div
                className={`text-4xl font-bold font-mono tabular-nums tracking-tight ${
                  secondsLeft === 0
                    ? 'text-[#B91C1C]'
                    : secondsLeft <= 30
                    ? 'text-[#B45309]'
                    : 'text-[#0F172A]'
                }`}
              >
                {formatTimer(secondsLeft)}
              </div>

              <div className="flex items-center gap-1.5">
                {([2, 5, 10] as const).map((min) => (
                  <button
                    key={min}
                    type="button"
                    onClick={() => applyPreset(min)}
                    className={`flex-1 py-1.5 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                      timerPresetMin === min
                        ? 'bg-[#EFF6FF] border-[#1D4ED8] text-[#1D4ED8]'
                        : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#475569] hover:border-[#94A3B8]'
                    }`}
                  >
                    {min} min
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setTimerRunning((prev) => !prev)}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#0F172A] hover:bg-[#1E293B] rounded-lg transition-colors cursor-pointer"
                >
                  {timerRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  {timerRunning ? 'Pause' : secondsLeft === 0 ? 'Restart' : 'Start Timer'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTimerRunning(false);
                    setSecondsLeft(timerPresetMin * 60);
                  }}
                  aria-label="Reset timer"
                  className="px-3 py-2 text-xs font-medium text-[#334155] bg-[#F8FAFC] border border-[#CBD5E1] hover:bg-[#F1F5F9] rounded-lg cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-2.5">
              <h3 className="text-xs font-semibold text-[#0F172A]">
                How to structure a senior answer
              </h3>
              <ol className="space-y-2 text-[13px] text-[#475569] leading-relaxed">
                <li>
                  <span className="font-mono text-xs text-[#1D4ED8] mr-1.5">01.</span>
                  State the root cause or core invariant in the first sentence.
                </li>
                <li>
                  <span className="font-mono text-xs text-[#1D4ED8] mr-1.5">02.</span>
                  Name at least one concrete trade-off (cost, latency, complexity).
                </li>
                <li>
                  <span className="font-mono text-xs text-[#1D4ED8] mr-1.5">03.</span>
                  End with how you observe, roll back, or guard against failure.
                </li>
              </ol>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

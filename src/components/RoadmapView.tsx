import { useState, useMemo } from 'react';
import {
  ArrowRight,
  Calendar,
  Check,
  ChevronDown,
  ChevronUp,
  Layers,
} from 'lucide-react';
import { ROADMAP_WEEKS } from '../data/roadmapData';
import { VIDEO_RESOURCES } from '../data/videoResourcesData';
import { PrepStoreState } from '../types';
import heroJvmArch from '../assets/images/hero_jvm_architecture_1798745104125.jpg';

interface RoadmapViewProps {
  state: PrepStoreState;
  onToggleTask: (taskId: string, weekNumber: number) => void;
  onSetTargetDate: (date: string) => void;
  onOpenDeepDive: (id: string) => void;
  onOpenDesign: (id: string) => void;
  onOpenDsa: (id: string) => void;
  onOpenBasics: () => void;
  onOpenLabs: () => void;
  onOpenWatch: () => void;
  onStartMock: () => void;
}

type PhaseFilter = 'all' | 'm1' | 'm2' | 'm3' | 'incomplete';

export function RoadmapView({
  state,
  onToggleTask,
  onSetTargetDate,
  onOpenDeepDive,
  onOpenDesign,
  onOpenDsa,
  onOpenBasics,
  onOpenLabs,
  onOpenWatch,
  onStartMock,
}: RoadmapViewProps) {
  const [phaseFilter, setPhaseFilter] = useState<PhaseFilter>('all');
  const [expandedWeeks, setExpandedWeeks] = useState<Record<number, boolean>>(() => ({
    [state.lastActiveWeek || 1]: true,
    [(state.lastActiveWeek || 1) + 1]: true,
  }));
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const stats = useMemo(() => {
    const totalTasks = ROADMAP_WEEKS.reduce((acc, w) => acc + w.tasks.length, 0);
    const doneTasks = ROADMAP_WEEKS.reduce(
      (acc, w) => acc + w.tasks.filter((t) => state.completedTasks[t.id]).length,
      0
    );
    const watchedCount = VIDEO_RESOURCES.filter((v) => state.watchedVideos[v.id]).length;
    const weakMocks = Object.values(state.mockRatings).filter(
      (v) => v === 'missed' || v === 'partial'
    ).length;

    const target = new Date(`${state.targetDate}T00:00:00`);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const daysLeft = Math.max(0, Math.ceil((target.getTime() - today.getTime()) / 86400000));

    return { totalTasks, doneTasks, watchedCount, weakMocks, daysLeft };
  }, [state]);

  const filteredWeeks = useMemo(() => {
    return ROADMAP_WEEKS.filter((w) => {
      if (phaseFilter === 'm1') return w.month === 1;
      if (phaseFilter === 'm2') return w.month === 2;
      if (phaseFilter === 'm3') return w.month === 3;
      if (phaseFilter === 'incomplete') {
        return w.tasks.some((t) => !state.completedTasks[t.id]);
      }
      return true;
    });
  }, [phaseFilter, state.completedTasks]);

  const toggleWeek = (weekNum: number) => {
    setExpandedWeeks((prev) => ({ ...prev, [weekNum]: !prev[weekNum] }));
  };

  const progressPct =
    stats.totalTasks > 0 ? Math.round((stats.doneTasks / stats.totalTasks) * 100) : 0;

  return (
    <div className="space-y-10">
      {/* Editorial Hero Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
        <div className="lg:col-span-7 p-8 lg:p-10 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <p className="text-[13px] font-medium text-[#475569]">
              5+ YOE Java Developer Track · Zero Basics · 90-Day Plan
            </p>
            <h1 className="text-[clamp(2rem,3.6vw,3.1rem)] font-bold tracking-[-0.025em] leading-[1.08] text-[#0F172A] text-balance">
              Senior Java, Spring Boot &amp; System Design in 12 Weeks
            </h1>
            <p className="text-[15.5px] leading-[1.65] text-[#475569] max-w-[60ch]">
              Built for experienced engineers tired of beginner tutorials. Go straight to JVM
              pause diagnostics, JMM ordering, Spring proxy traps, Kafka rebalancing, outbox
              patterns, HLD capacity math, and high-level DSA pattern recognition.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={onOpenLabs}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Try Interactive Labs
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onOpenWatch}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-[#0F172A] bg-[#F8FAFC] border border-[#CBD5E1] hover:bg-[#F1F5F9] rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Watch Videos ({VIDEO_RESOURCES.length})
            </button>
            <button
              type="button"
              onClick={onOpenBasics}
              className="inline-flex items-center gap-1.5 px-3 py-2.5 text-sm font-medium text-[#1D4ED8] hover:underline cursor-pointer whitespace-nowrap shrink-0"
            >
              Refresh Basics
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 relative min-h-[240px] bg-[#F1F5F9] border-t lg:border-t-0 lg:border-l border-[#E2E8F0] overflow-hidden">
          {!heroImgFailed ? (
            <img
              src={heroJvmArch}
              alt="Isometric architectural illustration of modular Java microservices and layered server architecture"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgFailed(true)}
              className="w-full h-full object-cover lg:h-full"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#F8FAFC] to-[#E2E8F0]">
              <Layers className="w-10 h-10 text-[#1D4ED8] mb-3" />
              <p className="text-sm font-semibold text-[#0F172A]">Distributed Systems Blueprint</p>
              <p className="text-xs text-[#64748B] mt-1">JVM · Spring Boot · Kafka · HLD</p>
            </div>
          )}
        </div>
      </section>

      {/* Real Progress Strip (4 columns below hero) */}
      <section className="grid grid-cols-2 lg:grid-cols-4 bg-white border border-[#E2E8F0] rounded-xl divide-y lg:divide-y-0 lg:divide-x divide-[#E2E8F0]">
        <div className="p-5 sm:p-6">
          <div className="text-xs font-medium text-[#64748B]">Roadmap Completion</div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-[#0F172A] tabular-nums font-display">
              {stats.doneTasks}/{stats.totalTasks}
            </span>
            <span className="text-sm text-[#64748B] tabular-nums">({progressPct}%)</span>
          </div>
          <div className="mt-3 h-1.5 w-full bg-[#E2E8F0] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#1D4ED8] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        <div className="p-5 sm:p-6 border-l border-[#E2E8F0] lg:border-l-0">
          <div className="text-xs font-medium text-[#64748B]">Videos Watched</div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-[#0F172A] tabular-nums font-display">
              {stats.watchedCount}/{VIDEO_RESOURCES.length}
            </span>
            <button
              type="button"
              onClick={onOpenWatch}
              className="text-xs font-medium text-[#1D4ED8] hover:underline cursor-pointer"
            >
              Open
            </button>
          </div>
          <p className="mt-2 text-xs text-[#64748B]">Embedded talks &amp; playlists</p>
        </div>

        <div className="p-5 sm:p-6">
          <div className="text-xs font-medium text-[#64748B]">Mock Weak Areas</div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-[#0F172A] tabular-nums font-display">
              {stats.weakMocks}
            </span>
            <span className="text-xs text-[#64748B]">queued for re-drill</span>
          </div>
          <p className="mt-2 text-xs text-[#64748B]">Missed or partial self-ratings</p>
        </div>

        <div className="p-5 sm:p-6 border-l border-[#E2E8F0] lg:border-l-0">
          <label
            htmlFor="target-interview-date"
            className="text-xs font-medium text-[#64748B] flex items-center gap-1.5"
          >
            <Calendar className="w-3.5 h-3.5" />
            Target Interview Date
          </label>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span className="text-2xl font-bold text-[#0F172A] tabular-nums font-display">
              {stats.daysLeft}d
            </span>
            <span className="text-xs text-[#64748B]">remaining</span>
          </div>
          <input
            id="target-interview-date"
            type="date"
            value={state.targetDate}
            onChange={(e) => onSetTargetDate(e.target.value)}
            className="mt-2 w-full text-xs text-[#334155] bg-[#F8FAFC] border border-[#CBD5E1] rounded-md px-2 py-1 focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/30"
          />
        </div>
      </section>

      {/* Filters & 12-Week Execution List */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#E2E8F0] pb-4">
          <div>
            <h2 className="text-xl font-bold text-[#0F172A] tracking-tight">
              12-Week Execution Roadmap
            </h2>
            <p className="text-sm text-[#64748B] mt-0.5">
              10–13 focused hours per week. Check off deliverables as you finish them—saved in your browser.
            </p>
          </div>

          <div
            className="inline-flex items-center gap-1 p-1 bg-[#E2E8F0]/70 rounded-lg self-start overflow-x-auto max-w-full"
            role="tablist"
            aria-label="Filter roadmap by month"
          >
            {[
              { id: 'all', label: 'All 12 Weeks' },
              { id: 'm1', label: 'Month 1' },
              { id: 'm2', label: 'Month 2' },
              { id: 'm3', label: 'Month 3' },
              { id: 'incomplete', label: 'Remaining' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={phaseFilter === tab.id}
                onClick={() => setPhaseFilter(tab.id as PhaseFilter)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  phaseFilter === tab.id
                    ? 'bg-white text-[#0F172A] shadow-xs'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {filteredWeeks.length === 0 ? (
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-10 text-center">
            <p className="text-base font-semibold text-[#0F172A]">
              Every task in this view is completed.
            </p>
            <p className="text-sm text-[#64748B] mt-1">
              Switch to the Mock Drill tab to stress-test your answers under a timer.
            </p>
            <button
              type="button"
              onClick={() => setPhaseFilter('all')}
              className="mt-4 px-4 py-2 text-xs font-medium text-[#1D4ED8] bg-[#EFF6FF] hover:bg-[#DBEAFE] rounded-lg transition-colors cursor-pointer"
            >
              Show All Weeks
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredWeeks.map((week) => {
              const completedInWeek = week.tasks.filter((t) => state.completedTasks[t.id]).length;
              const isOpen = !!expandedWeeks[week.week];
              const weekDone = completedInWeek === week.tasks.length;

              return (
                <article
                  key={week.week}
                  className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => toggleWeek(week.week)}
                    aria-expanded={isOpen}
                    className="w-full px-6 py-4 flex items-center justify-between gap-4 text-left hover:bg-[#F8FAFC] transition-colors cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#64748B]">
                        <span className="font-mono font-medium text-[#0F172A] tabular-nums">
                          Week {String(week.week).padStart(2, '0')}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{week.monthLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{week.weeklyHours} hrs</span>
                      </div>
                      <h3 className="text-[16px] font-semibold text-[#0F172A] mt-1 truncate">
                        {week.title}
                      </h3>
                    </div>

                    <div className="flex items-center gap-4 shrink-0">
                      <span
                        className={`text-xs font-medium tabular-nums whitespace-nowrap ${
                          weekDone ? 'text-[#059669]' : 'text-[#475569]'
                        }`}
                      >
                        {weekDone
                          ? 'Completed'
                          : `${completedInWeek}/${week.tasks.length} done`}
                      </span>
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4 text-[#64748B]" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-[#64748B]" />
                      )}
                    </div>
                  </button>

                  {isOpen && (
                    <div className="border-t border-[#E2E8F0]">
                      <div className="px-6 py-4 bg-[#F8FAFC] border-b border-[#E2E8F0] grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                        <div>
                          <div className="text-xs font-medium text-[#64748B] mb-1">
                            Why this week matters
                          </div>
                          <p className="text-[#334155] leading-relaxed">{week.focus}</p>
                        </div>
                        <div>
                          <div className="text-xs font-medium text-[#64748B] mb-1">
                            Senior hiring bar
                          </div>
                          <p className="text-[#0F172A] leading-relaxed">{week.seniorBar}</p>
                        </div>
                      </div>

                      <ul className="divide-y divide-[#E2E8F0]">
                        {week.tasks.map((task) => {
                          const checked = !!state.completedTasks[task.id];
                          return (
                            <li
                              key={task.id}
                              className="px-6 py-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3 hover:bg-[#F8FAFC]/60 transition-colors"
                            >
                              <div className="flex items-start gap-3.5 min-w-0">
                                <button
                                  type="button"
                                  onClick={() => onToggleTask(task.id, week.week)}
                                  aria-label={`Mark "${task.title}" as ${
                                    checked ? 'incomplete' : 'complete'
                                  }`}
                                  className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                                    checked
                                      ? 'bg-[#1D4ED8] border-[#1D4ED8] text-white'
                                      : 'bg-white border-[#CBD5E1] hover:border-[#1D4ED8]'
                                  }`}
                                >
                                  {checked && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                                </button>
                                <div className="min-w-0">
                                  <div
                                    className={`text-sm font-medium ${
                                      checked
                                        ? 'text-[#64748B] line-through'
                                        : 'text-[#0F172A]'
                                    }`}
                                  >
                                    {task.title}
                                  </div>
                                  <p className="text-[13px] text-[#475569] mt-0.5 leading-relaxed">
                                    {task.deliverable}
                                  </p>
                                </div>
                              </div>

                              <div className="flex items-center gap-3 pl-8 sm:pl-0 shrink-0">
                                <span className="text-xs text-[#64748B] tabular-nums whitespace-nowrap">
                                  {task.duration}
                                </span>
                                {task.linkedDeepDiveId && (
                                  <button
                                    type="button"
                                    onClick={() => onOpenDeepDive(task.linkedDeepDiveId!)}
                                    className="text-xs font-medium text-[#1D4ED8] hover:underline whitespace-nowrap cursor-pointer"
                                  >
                                    Read Brief
                                  </button>
                                )}
                                {task.linkedDesignId && (
                                  <button
                                    type="button"
                                    onClick={() => onOpenDesign(task.linkedDesignId!)}
                                    className="text-xs font-medium text-[#1D4ED8] hover:underline whitespace-nowrap cursor-pointer"
                                  >
                                    Open Blueprint
                                  </button>
                                )}
                                {task.linkedDsaId && (
                                  <button
                                    type="button"
                                    onClick={() => onOpenDsa(task.linkedDsaId!)}
                                    className="text-xs font-medium text-[#1D4ED8] hover:underline whitespace-nowrap cursor-pointer"
                                  >
                                    View Pattern
                                  </button>
                                )}
                              </div>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

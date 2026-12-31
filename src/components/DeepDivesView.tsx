import { useState, useMemo } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  ExternalLink,
  Play,
  Search,
} from 'lucide-react';
import { DEEP_DIVES } from '../data/deepDivesData';
import { DEEP_DIVE_QUIZZES, VIDEO_RESOURCES } from '../data/videoResourcesData';
import { DeepDiveTrack, MasteryStatus, VideoTrack } from '../types';

interface DeepDivesViewProps {
  selectedId: string;
  onSelectId: (id: string) => void;
  masteryMap: Record<string, MasteryStatus>;
  notesMap: Record<string, string>;
  quizAnswers: Record<string, number>;
  onSetMastery: (id: string, status: MasteryStatus) => void;
  onSetNote: (id: string, note: string) => void;
  onAnswerQuiz: (questionId: string, optionIndex: number) => void;
  onOpenWatchTrack: (track: VideoTrack) => void;
}

const TRACKS: Array<'All' | DeepDiveTrack> = [
  'All',
  'JVM & GC',
  'Concurrency & JMM',
  'Spring Boot Internals',
  'Microservices & Data',
];

const MASTERY_OPTIONS: { value: MasteryStatus; label: string; activeClass: string }[] = [
  { value: 'not-started', label: 'Unread', activeClass: 'bg-[#0F172A] text-white' },
  { value: 'review', label: 'Needs Review', activeClass: 'bg-[#B45309] text-white' },
  { value: 'mastered', label: 'Mastered', activeClass: 'bg-[#047857] text-white' },
];

export function DeepDivesView({
  selectedId,
  onSelectId,
  masteryMap,
  notesMap,
  quizAnswers,
  onSetMastery,
  onSetNote,
  onAnswerQuiz,
  onOpenWatchTrack,
}: DeepDivesViewProps) {
  const [trackFilter, setTrackFilter] = useState<'All' | DeepDiveTrack>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [openFollowUps, setOpenFollowUps] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [embedVideoId, setEmbedVideoId] = useState<string | null>(null);

  const filteredTopics = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return DEEP_DIVES.filter((t) => {
      if (trackFilter !== 'All' && t.track !== trackFilter) return false;
      if (!q) return true;
      return (
        t.title.toLowerCase().includes(q) ||
        t.summary.toLowerCase().includes(q) ||
        t.track.toLowerCase().includes(q) ||
        t.codeSnippet.toLowerCase().includes(q)
      );
    });
  }, [trackFilter, searchQuery]);

  const activeTopic =
    DEEP_DIVES.find((t) => t.id === selectedId) ?? filteredTopics[0] ?? DEEP_DIVES[0];

  const activeMastery = masteryMap[activeTopic.id] ?? 'not-started';
  const relatedVideos = VIDEO_RESOURCES.filter((v) => v.linkedDeepDiveId === activeTopic.id);
  const quizQuestions = DEEP_DIVE_QUIZZES[activeTopic.id] ?? [];

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(activeTopic.codeSnippet);
      setCopiedId(activeTopic.id);
      window.setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // Clipboard blocked
    }
  };

  const toggleFollowUp = (key: string) => {
    setOpenFollowUps((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E2E8F0] pb-5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A] tracking-tight">
            Watch, Quiz &amp; Deep Dives
          </h1>
          <p className="text-sm text-[#475569] mt-1">
            Start with the recommended video, test yourself with the quick interactive quiz, then skim the interview traps below.
          </p>
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search GC, HikariCP, Saga, proxy..."
            aria-label="Search deep dive topics"
            className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-[#CBD5E1] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/25 focus:border-[#1D4ED8]"
          />
        </div>
      </div>

      {/* Track filter bar */}
      <div className="flex items-center gap-1 p-1 bg-[#E2E8F0]/70 rounded-lg overflow-x-auto w-fit max-w-full">
        {TRACKS.map((track) => (
          <button
            key={track}
            type="button"
            onClick={() => setTrackFilter(track)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              trackFilter === track
                ? 'bg-white text-[#0F172A] shadow-xs'
                : 'text-[#475569] hover:text-[#0F172A]'
            }`}
          >
            {track}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Topic Index */}
        <aside className="lg:col-span-4 bg-white border border-[#E2E8F0] rounded-xl overflow-hidden divide-y divide-[#E2E8F0]">
          {filteredTopics.length === 0 ? (
            <div className="p-6 text-sm text-[#64748B]">
              No briefs match “{searchQuery}”.
            </div>
          ) : (
            filteredTopics.map((topic) => {
              const isSelected = topic.id === activeTopic.id;
              const status = masteryMap[topic.id] ?? 'not-started';
              const vidsCount = VIDEO_RESOURCES.filter((v) => v.linkedDeepDiveId === topic.id).length;
              return (
                <button
                  key={topic.id}
                  type="button"
                  onClick={() => {
                    setEmbedVideoId(null);
                    onSelectId(topic.id);
                  }}
                  className={`w-full text-left px-5 py-4 transition-colors cursor-pointer block ${
                    isSelected ? 'bg-[#EFF6FF]' : 'hover:bg-[#F8FAFC]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs text-[#64748B]">
                    <span>
                      {topic.track}
                      {vidsCount > 0 ? ` · ${vidsCount} video${vidsCount > 1 ? 's' : ''}` : ''}
                    </span>
                    <span
                      className={`font-medium whitespace-nowrap ${
                        status === 'mastered'
                          ? 'text-[#047857]'
                          : status === 'review'
                          ? 'text-[#B45309]'
                          : 'text-[#64748B]'
                      }`}
                    >
                      {status === 'mastered'
                        ? 'Mastered'
                        : status === 'review'
                        ? 'Review'
                        : topic.readTime}
                    </span>
                  </div>
                  <div
                    className={`mt-1.5 text-sm font-semibold leading-snug ${
                      isSelected ? 'text-[#1E3A8A]' : 'text-[#0F172A]'
                    }`}
                  >
                    {topic.title}
                  </div>
                </button>
              );
            })
          )}
        </aside>

        {/* Right Interactive Reader */}
        <article className="lg:col-span-8 bg-white border border-[#E2E8F0] rounded-xl p-6 sm:p-8 space-y-8">
          <header className="space-y-4 border-b border-[#E2E8F0] pb-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="text-xs text-[#64748B]">
                {activeTopic.track} · {activeTopic.tier} · {activeTopic.readTime} brief
              </div>

              <div
                className="inline-flex items-center gap-1 p-1 bg-[#F1F5F9] rounded-lg"
                role="group"
                aria-label="Mastery status"
              >
                {MASTERY_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => onSetMastery(activeTopic.id, opt.value)}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                      activeMastery === opt.value
                        ? opt.activeClass
                        : 'text-[#475569] hover:text-[#0F172A]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <h2 className="text-2xl sm:text-[28px] font-bold text-[#0F172A] leading-tight tracking-tight text-balance">
              {activeTopic.title}
            </h2>
            <p className="text-[15px] leading-[1.6] text-[#475569]">{activeTopic.summary}</p>
          </header>

          {/* 1. WATCH FIRST Strip */}
          {relatedVideos.length > 0 && (
            <section className="p-5 rounded-xl bg-[#EFF6FF]/70 border border-[#BFDBFE] space-y-3">
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-sm font-bold text-[#1E3A8A]">
                  Watch First (Easier than reading!)
                </h3>
                <button
                  type="button"
                  onClick={() => onOpenWatchTrack(relatedVideos[0].track)}
                  className="text-xs font-medium text-[#1D4ED8] hover:underline cursor-pointer"
                >
                  Open full library
                </button>
              </div>

              <div className="space-y-2.5">
                {relatedVideos.slice(0, 2).map((vid) => (
                  <div
                    key={vid.id}
                    className="p-3.5 rounded-lg bg-white border border-[#BFDBFE] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-[#0F172A] leading-snug">
                        {vid.title}
                      </div>
                      <div className="text-[11.5px] text-[#64748B] mt-0.5">
                        {vid.creator} · {vid.level}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {vid.youtubeId && (
                        <button
                          type="button"
                          onClick={() =>
                            setEmbedVideoId((prev) =>
                              prev === vid.youtubeId ? null : vid.youtubeId!
                            )
                          }
                          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-md cursor-pointer"
                        >
                          <Play className="w-3 h-3" />
                          {embedVideoId === vid.youtubeId ? 'Hide' : 'Play'}
                        </button>
                      )}
                      <a
                        href={vid.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-[#0F172A] bg-[#F8FAFC] border border-[#CBD5E1] hover:bg-[#F1F5F9] rounded-md"
                      >
                        YouTube
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>

              {embedVideoId && (
                <div className="aspect-video w-full rounded-lg overflow-hidden bg-[#0F172A] mt-3 border border-[#CBD5E1]">
                  <iframe
                    className="w-full h-full"
                    src={`https://www.youtube.com/embed/${embedVideoId}?rel=0`}
                    title="Embedded engineering talk"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              )}
            </section>
          )}

          {/* 2. Quick Interactive Quiz */}
          {quizQuestions.length > 0 && (
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-[#0F172A]">
                  Quick Interactive Check
                </h3>
                <span className="text-xs text-[#64748B]">
                  Click an option to test yourself instantly
                </span>
              </div>

              <div className="space-y-4">
                {quizQuestions.map((q, qIdx) => {
                  const chosen = quizAnswers[q.id];
                  const answered = chosen !== undefined;
                  const isCorrect = chosen === q.correctIndex;
                  return (
                    <div
                      key={q.id}
                      className="p-5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-3"
                    >
                      <p className="text-sm font-semibold text-[#0F172A] leading-snug">
                        {qIdx + 1}. {q.prompt}
                      </p>
                      <div className="space-y-2">
                        {q.options.map((opt, optIdx) => {
                          const isThisChosen = chosen === optIdx;
                          const isThisCorrect = optIdx === q.correctIndex;
                          let style =
                            'bg-white border-[#CBD5E1] text-[#334155] hover:border-[#1D4ED8]';
                          if (answered && isThisCorrect) {
                            style = 'bg-[#ECFDF5] border-[#059669] text-[#065F46] font-medium';
                          } else if (answered && isThisChosen && !isThisCorrect) {
                            style = 'bg-[#FEF2F2] border-[#DC2626] text-[#991B1B]';
                          }
                          return (
                            <button
                              key={optIdx}
                              type="button"
                              onClick={() => onAnswerQuiz(q.id, optIdx)}
                              className={`w-full text-left px-3.5 py-2.5 text-xs sm:text-[13px] rounded-lg border transition-colors cursor-pointer ${style}`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                      {answered && (
                        <p
                          className={`text-xs leading-relaxed pt-1 ${
                            isCorrect ? 'text-[#065F46]' : 'text-[#991B1B]'
                          }`}
                        >
                          <strong>{isCorrect ? 'Correct! ' : 'Not quite — '}</strong>
                          {q.explanation}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Senior Signal vs Mid-Level Trap */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] space-y-2.5">
              <div className="text-xs font-semibold text-[#0F172A]">
                Key interview points
              </div>
              <ul className="space-y-2 text-[13.5px] leading-relaxed text-[#334155]">
                {activeTopic.seniorSignal.map((sig, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-[#1D4ED8] font-mono text-xs mt-1 shrink-0">
                      0{i + 1}.
                    </span>
                    <span>{sig}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-5 rounded-lg bg-[#FEF2F2]/60 border border-[#FECACA] space-y-2.5">
              <div className="text-xs font-semibold text-[#991B1B]">Common trap</div>
              <p className="text-[13.5px] leading-relaxed text-[#7F1D1D]">
                {activeTopic.midLevelTrap}
              </p>
              <div className="pt-2 border-t border-[#FECACA]/70">
                <div className="text-xs font-semibold text-[#991B1B]">
                  Real bug: {activeTopic.productionTrap.title}
                </div>
                <p className="text-[13px] leading-relaxed text-[#7F1D1D] mt-1">
                  {activeTopic.productionTrap.detail}
                </p>
              </div>
            </div>
          </section>

          {/* Code Block */}
          <section className="rounded-lg overflow-hidden border border-[#1E293B] bg-[#0F172A]">
            <div className="px-4 py-2.5 bg-[#1E293B] flex items-center justify-between gap-3">
              <span className="text-xs font-medium text-[#E2E8F0] truncate">
                {activeTopic.codeTitle}
              </span>
              <button
                type="button"
                onClick={handleCopyCode}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs text-[#CBD5E1] hover:text-white bg-[#0F172A]/60 rounded transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {copiedId === activeTopic.id ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#34D399]" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    Copy
                  </>
                )}
              </button>
            </div>
            <pre className="p-4 overflow-x-auto text-[12.5px] leading-[1.6] text-[#E2E8F0] font-mono code-scroll">
              <code>{activeTopic.codeSnippet}</code>
            </pre>
          </section>

          {/* Expandable Reference Notes */}
          <section className="space-y-4">
            <h3 className="text-base font-bold text-[#0F172A]">
              Quick Reference Breakdown
            </h3>
            <div className="space-y-4">
              {activeTopic.coreExplanation.map((sec, i) => (
                <div key={i} className="space-y-1.5">
                  <h4 className="text-sm font-semibold text-[#0F172A]">
                    {i + 1}. {sec.heading}
                  </h4>
                  <ul className="space-y-1.5 text-[14px] leading-relaxed text-[#334155]">
                    {sec.points.map((pt, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <span
                          aria-hidden="true"
                          className="mt-2 w-1.5 h-1.5 rounded-full bg-[#94A3B8] shrink-0"
                        />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          {/* Follow-up Q&A */}
          <section className="space-y-3 pt-2">
            <h3 className="text-base font-bold text-[#0F172A]">
              Likely Follow-Up Questions
            </h3>
            <div className="divide-y divide-[#E2E8F0] border border-[#E2E8F0] rounded-lg overflow-hidden">
              {activeTopic.followUps.map((fq, idx) => {
                const key = `${activeTopic.id}-${idx}`;
                const expanded = !!openFollowUps[key];
                return (
                  <div key={key}>
                    <button
                      type="button"
                      onClick={() => toggleFollowUp(key)}
                      aria-expanded={expanded}
                      className="w-full px-5 py-3.5 flex items-center justify-between gap-4 text-left hover:bg-[#F8FAFC] transition-colors cursor-pointer"
                    >
                      <span className="text-sm font-medium text-[#0F172A]">
                        {fq.question}
                      </span>
                      {expanded ? (
                        <ChevronUp className="w-4 h-4 text-[#64748B] shrink-0" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-[#64748B] shrink-0" />
                      )}
                    </button>
                    {expanded && (
                      <div className="px-5 pb-4 text-[14px] leading-[1.6] text-[#334155] bg-[#F8FAFC]">
                        {fq.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* Personal Study Notes */}
          <section className="space-y-2 pt-2 border-t border-[#E2E8F0]">
            <label
              htmlFor={`notes-${activeTopic.id}`}
              className="block text-sm font-semibold text-[#0F172A]"
            >
              Your Own Notes &amp; Work Examples
            </label>
            <textarea
              id={`notes-${activeTopic.id}`}
              rows={3}
              value={notesMap[activeTopic.id] ?? ''}
              onChange={(e) => onSetNote(activeTopic.id, e.target.value)}
              placeholder="Write a quick reminder or real bug from your job so you can explain it naturally..."
              className="w-full rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] px-4 py-3 text-sm text-[#0F172A] leading-relaxed focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#1D4ED8]/25 focus:border-[#1D4ED8]"
            />
          </section>
        </article>
      </div>
    </div>
  );
}

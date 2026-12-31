import { useState, useMemo } from 'react';
import { Check, Copy, Eye, EyeOff, Lightbulb, Search } from 'lucide-react';
import { QUESTION_BANK } from '../data/questionBankData';
import { QuestionBankCategory } from '../types';

interface QuestionBankViewProps {
  practicedMap: Record<string, boolean>;
  notesMap: Record<string, string>;
  onTogglePracticed: (id: string) => void;
  onSetNote: (id: string, note: string) => void;
}

const CATEGORIES: Array<'All' | QuestionBankCategory> = [
  'All',
  'LLD & Patterns',
  'Streams & Java 21',
  'SQL & Redis',
  'Cloud & K8s',
  'Testing & Behavioral',
];

export function QuestionBankView({
  practicedMap,
  notesMap,
  onTogglePracticed,
  onSetNote,
}: QuestionBankViewProps) {
  const [category, setCategory] = useState<'All' | QuestionBankCategory>('All');
  const [priority, setPriority] = useState<'All' | 'Must-Know' | 'Senior' | 'Staff'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [hidePracticed, setHidePracticed] = useState(false);
  const [shownHints, setShownHints] = useState<Record<string, boolean>>({});
  const [shownAnswers, setShownAnswers] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return QUESTION_BANK.filter((item) => {
      if (category !== 'All' && item.category !== category) return false;
      if (priority !== 'All' && item.priority !== priority) return false;
      if (hidePracticed && practicedMap[item.id]) return false;
      if (!q) return true;
      return (
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        (item.code?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [category, priority, hidePracticed, searchQuery, practicedMap]);

  const practicedCount = QUESTION_BANK.filter((i) => practicedMap[i.id]).length;
  const pct = Math.round((practicedCount / QUESTION_BANK.length) * 100);

  const handleCopy = async (id: string, code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1500);
    } catch {
      // Clipboard blocked
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E2E8F0] pb-5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A] tracking-tight">
            Interview Question Bank
          </h1>
          <p className="text-sm text-[#475569] mt-1">
            LLD &amp; patterns, Java 8–21 Streams, SQL window queries, Redis caching, Kubernetes/Observability, Spring testing, and behavioral stories.
          </p>
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search Parking Lot, Redis, DENSE_RANK..."
            aria-label="Search question bank"
            className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-[#CBD5E1] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/25 focus:border-[#1D4ED8]"
          />
        </div>
      </div>

      {/* Category + Priority + Progress Controls */}
      <div className="space-y-3">
        <div className="flex items-center gap-1 p-1 bg-[#E2E8F0]/70 rounded-lg overflow-x-auto w-fit max-w-full">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                category === c
                  ? 'bg-white text-[#0F172A] shadow-xs'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 text-xs text-[#475569]">
          <div className="flex items-center gap-3">
            <label htmlFor="qb-priority" className="font-medium text-[#334155]">
              Level:
            </label>
            <select
              id="qb-priority"
              value={priority}
              onChange={(e) =>
                setPriority(e.target.value as 'All' | 'Must-Know' | 'Senior' | 'Staff')
              }
              className="px-2.5 py-1 bg-white border border-[#CBD5E1] rounded-md text-xs text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/25"
            >
              <option value="All">All Levels</option>
              <option value="Must-Know">Must-Know</option>
              <option value="Senior">Senior</option>
              <option value="Staff">Staff</option>
            </select>

            <label className="inline-flex items-center gap-1.5 cursor-pointer select-none ml-2">
              <input
                type="checkbox"
                checked={hidePracticed}
                onChange={(e) => setHidePracticed(e.target.checked)}
                className="accent-[#1D4ED8] w-3.5 h-3.5"
              />
              <span>Hide practiced</span>
            </label>
          </div>

          <div className="tabular-nums">
            <strong className="text-[#0F172A] font-semibold">
              {practicedCount}/{QUESTION_BANK.length}
            </strong>{' '}
            practiced ({pct}%)
          </div>
        </div>
      </div>

      {/* Question Cards */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-10 text-center space-y-3">
          <p className="text-sm font-semibold text-[#0F172A]">
            No questions match your current filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setCategory('All');
              setPriority('All');
              setSearchQuery('');
              setHidePracticed(false);
            }}
            className="px-4 py-2 text-xs font-medium text-[#1D4ED8] bg-[#EFF6FF] rounded-lg cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((item) => {
            const practiced = !!practicedMap[item.id];
            const showHint = !!shownHints[item.id];
            const showAnswer = !!shownAnswers[item.id];

            return (
              <article
                key={item.id}
                className={`bg-white border rounded-xl p-5 sm:p-6 space-y-4 transition-colors ${
                  practiced ? 'border-[#A7F3D0] bg-[#F8FAFC]/60' : 'border-[#E2E8F0]'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1.5 min-w-0">
                    <div className="text-xs text-[#64748B]">
                      {item.category} ·{' '}
                      <span
                        className={
                          item.priority === 'Must-Know'
                            ? 'text-[#1D4ED8] font-medium'
                            : item.priority === 'Staff'
                            ? 'text-[#B45309] font-medium'
                            : 'text-[#475569] font-medium'
                        }
                      >
                        {item.priority}
                      </span>
                    </div>
                    <h2 className="text-[16px] font-bold text-[#0F172A] leading-snug">
                      {item.question}
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={() => onTogglePracticed(item.id)}
                    aria-label={`Mark question as ${practiced ? 'unpracticed' : 'practiced'}`}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border transition-colors cursor-pointer shrink-0 whitespace-nowrap ${
                      practiced
                        ? 'bg-[#047857] border-[#047857] text-white'
                        : 'bg-white border-[#CBD5E1] text-[#334155] hover:border-[#1D4ED8]'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                    {practiced ? 'Practiced' : 'Mark Practiced'}
                  </button>
                </div>

                {/* Action buttons */}
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setShownHints((prev) => ({ ...prev, [item.id]: !prev[item.id] }))
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#92400E] bg-[#FFFBEB] border border-[#FCD34D] hover:bg-[#FEF3C7] rounded-lg cursor-pointer"
                  >
                    <Lightbulb className="w-3.5 h-3.5" />
                    {showHint ? 'Hide Hint' : 'Hint'}
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setShownAnswers((prev) => ({ ...prev, [item.id]: !prev[item.id] }))
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg cursor-pointer"
                  >
                    {showAnswer ? (
                      <>
                        <EyeOff className="w-3.5 h-3.5" />
                        Hide Answer
                      </>
                    ) : (
                      <>
                        <Eye className="w-3.5 h-3.5" />
                        Show Answer
                      </>
                    )}
                  </button>
                </div>

                {showHint && (
                  <div className="p-3.5 rounded-lg bg-[#FFFBEB]/70 border border-[#FDE68A] text-xs text-[#92400E] leading-relaxed">
                    <strong>Hint:</strong> {item.hint}
                  </div>
                )}

                {showAnswer && (
                  <div className="space-y-4 pt-3 border-t border-[#E2E8F0]">
                    <p className="text-[14px] leading-[1.65] text-[#1E293B] whitespace-pre-line">
                      {item.answer}
                    </p>

                    {item.code && (
                      <div className="rounded-lg overflow-hidden border border-[#1E293B] bg-[#0F172A]">
                        <div className="px-4 py-2 bg-[#1E293B] flex items-center justify-between gap-2">
                          <span className="text-xs font-medium text-[#E2E8F0]">
                            {item.codeTitle ?? 'Code Example'}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopy(item.id, item.code!)}
                            className="inline-flex items-center gap-1 px-2 py-0.5 text-xs text-[#CBD5E1] hover:text-white cursor-pointer"
                          >
                            {copiedId === item.id ? (
                              <>
                                <Check className="w-3 h-3 text-[#34D399]" />
                                Copied
                              </>
                            ) : (
                              <>
                                <Copy className="w-3 h-3" />
                                Copy
                              </>
                            )}
                          </button>
                        </div>
                        <pre className="p-4 overflow-x-auto text-[12.5px] leading-[1.6] text-[#E2E8F0] font-mono code-scroll">
                          <code>{item.code}</code>
                        </pre>
                      </div>
                    )}

                    <div className="p-3.5 rounded-lg bg-[#EFF6FF] border border-[#BFDBFE] text-xs text-[#1E3A8A]">
                      <strong>Interview bonus tip:</strong> {item.followUpTip}
                    </div>

                    <div className="space-y-1">
                      <label
                        htmlFor={`qb-note-${item.id}`}
                        className="text-xs font-medium text-[#64748B]"
                      >
                        Your own answer / story draft (auto-saved)
                      </label>
                      <textarea
                        id={`qb-note-${item.id}`}
                        rows={2}
                        value={notesMap[item.id] ?? ''}
                        onChange={(e) => onSetNote(item.id, e.target.value)}
                        placeholder="Write your real project example or short bullet reminder..."
                        className="w-full rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] px-3 py-2 text-xs text-[#0F172A] focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#1D4ED8]/25"
                      />
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

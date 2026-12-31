import { useState, useMemo } from 'react';
import { Check, Copy, ExternalLink, Play, RotateCcw } from 'lucide-react';
import { BASICS_TOPICS, BasicsCategory } from '../data/basicsData';

interface BasicsViewProps {
  quizAnswers: Record<string, number>;
  onAnswerQuiz: (questionId: string, optionIndex: number) => void;
}

const CATEGORIES: Array<'All' | BasicsCategory> = ['All', 'Core Java', 'Spring Boot', 'Web & SQL'];

export function BasicsView({ quizAnswers, onAnswerQuiz }: BasicsViewProps) {
  const [category, setCategory] = useState<'All' | BasicsCategory>('All');
  const [selectedId, setSelectedId] = useState(BASICS_TOPICS[0].id);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [embedId, setEmbedId] = useState<string | null>(null);

  const filtered = useMemo(
    () => BASICS_TOPICS.filter((t) => category === 'All' || t.category === category),
    [category]
  );

  const active = BASICS_TOPICS.find((t) => t.id === selectedId) ?? filtered[0] ?? BASICS_TOPICS[0];

  const quizCorrectCount = BASICS_TOPICS.filter(
    (t) => quizAnswers[t.quiz.id] === t.quiz.correctIndex
  ).length;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(active.code);
      setCopiedId(active.id);
      window.setTimeout(() => setCopiedId(null), 1500);
    } catch {
      // Clipboard blocked
    }
  };

  const chosen = quizAnswers[active.quiz.id];
  const answered = chosen !== undefined;
  const isCorrect = chosen === active.quiz.correctIndex;

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E2E8F0] pb-5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A] tracking-tight">
            Core Basics Refresher
          </h1>
          <p className="text-sm text-[#475569] mt-1">
            Quick, plain-English refreshers for the foundational Java, Spring Boot, REST, and SQL questions interviewers still ask in every round.
          </p>
        </div>
        <div className="text-xs text-[#475569] tabular-nums shrink-0">
          <strong className="text-[#047857] font-semibold">
            {quizCorrectCount}/{BASICS_TOPICS.length}
          </strong>{' '}
          basics quizzes passed
        </div>
      </div>

      {/* Interactive HashMap Bucket Playground */}
      <HashMapBucketPlayground />

      {/* Category Filter */}
      <div className="flex items-center gap-1 p-1 bg-[#E2E8F0]/70 rounded-lg overflow-x-auto w-fit max-w-full">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCategory(c)}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              category === c
                ? 'bg-white text-[#0F172A] shadow-xs'
                : 'text-[#475569] hover:text-[#0F172A]'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Topic Index */}
        <aside className="lg:col-span-4 bg-white border border-[#E2E8F0] rounded-xl overflow-hidden divide-y divide-[#E2E8F0]">
          {filtered.map((topic) => {
            const isSelected = topic.id === active.id;
            const passed = quizAnswers[topic.quiz.id] === topic.quiz.correctIndex;
            return (
              <button
                key={topic.id}
                type="button"
                onClick={() => {
                  setEmbedId(null);
                  setSelectedId(topic.id);
                }}
                className={`w-full text-left px-5 py-4 transition-colors cursor-pointer block ${
                  isSelected ? 'bg-[#EFF6FF]' : 'hover:bg-[#F8FAFC]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs text-[#64748B]">
                  <span>
                    {topic.category} · {topic.time}
                  </span>
                  {passed && <span className="font-medium text-[#047857]">Passed</span>}
                </div>
                <div
                  className={`mt-1 text-sm font-semibold leading-snug ${
                    isSelected ? 'text-[#1E3A8A]' : 'text-[#0F172A]'
                  }`}
                >
                  {topic.title}
                </div>
              </button>
            );
          })}
        </aside>

        {/* Active Basics Card */}
        <article className="lg:col-span-8 bg-white border border-[#E2E8F0] rounded-xl p-6 sm:p-8 space-y-6">
          <header className="space-y-3 border-b border-[#E2E8F0] pb-5">
            <div className="text-xs text-[#64748B]">
              {active.category} · {active.time} quick refresher
            </div>
            <h2 className="text-2xl font-bold text-[#0F172A] tracking-tight">{active.title}</h2>
            <div className="p-4 rounded-lg bg-[#EFF6FF] border border-[#BFDBFE] text-sm text-[#1E3A8A] leading-relaxed">
              <strong>Simple idea:</strong> {active.simpleIdea}
            </div>
          </header>

          {/* Key Bullets */}
          <ul className="space-y-2 text-[14.5px] leading-relaxed text-[#334155]">
            {active.keyPoints.map((pt, i) => (
              <li key={i} className="flex items-start gap-2.5">
                <span className="text-[#1D4ED8] font-mono text-xs mt-1.5 shrink-0">
                  0{i + 1}.
                </span>
                <span>{pt}</span>
              </li>
            ))}
          </ul>

          {/* Watch Video Link */}
          <div className="flex flex-wrap items-center gap-2.5 p-4 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]">
            <span className="text-xs font-medium text-[#334155] mr-auto">
              Prefer to watch? {active.videoLabel}
            </span>
            {active.youtubeId && (
              <button
                type="button"
                onClick={() =>
                  setEmbedId((prev) => (prev === active.youtubeId ? null : active.youtubeId!))
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-md cursor-pointer"
              >
                <Play className="w-3 h-3" />
                {embedId === active.youtubeId ? 'Hide Video' : 'Play Here'}
              </button>
            )}
            <a
              href={active.videoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#0F172A] bg-white border border-[#CBD5E1] hover:bg-[#F1F5F9] rounded-md"
            >
              Open YouTube
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>

          {embedId && (
            <div className="aspect-video w-full rounded-lg overflow-hidden bg-[#0F172A] border border-[#CBD5E1]">
              <iframe
                className="w-full h-full"
                src={`https://www.youtube.com/embed/${embedId}?rel=0`}
                title={active.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          )}

          {/* Code Block */}
          <section className="rounded-lg overflow-hidden border border-[#1E293B] bg-[#0F172A]">
            <div className="px-4 py-2.5 bg-[#1E293B] flex items-center justify-between gap-3">
              <span className="text-xs font-medium text-[#E2E8F0]">{active.codeTitle}</span>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs text-[#CBD5E1] hover:text-white bg-[#0F172A]/60 rounded cursor-pointer"
              >
                {copiedId === active.id ? (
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
              <code>{active.code}</code>
            </pre>
          </section>

          {/* Common Mistake */}
          <div className="p-4 rounded-lg bg-[#FEF2F2]/60 border border-[#FECACA] text-[13.5px] text-[#7F1D1D]">
            <strong className="text-[#991B1B]">Common interview mistake:</strong>{' '}
            {active.commonMistake}
          </div>

          {/* Instant Mini-Quiz */}
          <section className="p-5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-3">
            <div className="text-xs font-semibold text-[#0F172A]">Quick Check</div>
            <p className="text-sm font-medium text-[#0F172A]">{active.quiz.prompt}</p>
            <div className="space-y-2">
              {active.quiz.options.map((opt, idx) => {
                const thisChosen = chosen === idx;
                const thisCorrect = idx === active.quiz.correctIndex;
                let style = 'bg-white border-[#CBD5E1] text-[#334155] hover:border-[#1D4ED8]';
                if (answered && thisCorrect) {
                  style = 'bg-[#ECFDF5] border-[#059669] text-[#065F46] font-medium';
                } else if (answered && thisChosen && !thisCorrect) {
                  style = 'bg-[#FEF2F2] border-[#DC2626] text-[#991B1B]';
                }
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => onAnswerQuiz(active.quiz.id, idx)}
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
                <strong>{isCorrect ? 'Correct! ' : 'Try remembering: '}</strong>
                {active.quiz.explanation}
              </p>
            )}
          </section>
        </article>
      </div>
    </div>
  );
}

/* -----------------------------------------------------------
   Interactive HashMap Bucket & Collision Visualizer
----------------------------------------------------------- */
function javaStringHash(str: string): number {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (Math.imul(31, h) + str.charCodeAt(i)) | 0;
  }
  return h;
}

function spreadHash(h: number): number {
  return h ^ (h >>> 16);
}

function HashMapBucketPlayground() {
  const BUCKET_COUNT = 8;
  const [inputKey, setInputKey] = useState('Alice');
  const [buckets, setBuckets] = useState<string[][]>(() => {
    const init: string[][] = Array.from({ length: BUCKET_COUNT }, () => []);
    ['Java', 'Spring', 'Kafka'].forEach((k) => {
      const idx = (BUCKET_COUNT - 1) & spreadHash(javaStringHash(k));
      init[idx].push(k);
    });
    return init;
  });
  const [lastTrace, setLastTrace] = useState<string>(
    'Try adding "Alice", "Bob", "Order", or "User" to see live bucket hashing and collisions!'
  );

  const insertKey = (e: React.FormEvent) => {
    e.preventDefault();
    const key = inputKey.trim();
    if (!key) return;

    const raw = javaStringHash(key);
    const spread = spreadHash(raw);
    const index = (BUCKET_COUNT - 1) & spread;

    const exists = buckets[index].includes(key);
    if (!exists) {
      setBuckets((prev) =>
        prev.map((list, i) => (i === index ? [...list, key] : list))
      );
    }

    const collision = !exists && buckets[index].length > 0;
    setLastTrace(
      exists
        ? `"${key}" already lives in Bucket [${index}] -> equals() matched -> value overwritten.`
        : `"${key}" -> hash=${spread} -> (${BUCKET_COUNT - 1} & hash) = Bucket [${index}]${
            collision ? ' (Collision! Appended to LinkedList)' : ' (Empty bucket)'
          }`
    );
    setInputKey('');
  };

  const reset = () => {
    setBuckets(Array.from({ length: BUCKET_COUNT }, () => []));
    setLastTrace('Buckets cleared. Insert any key to watch HashMap hashing live.');
  };

  return (
    <section className="bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-[#0F172A]">
            Interactive HashMap Bucket Visualizer
          </h2>
          <p className="text-xs text-[#64748B]">
            Uses Java’s exact <code className="font-mono">String.hashCode()</code> +{' '}
            <code className="font-mono">(n - 1) &amp; hash</code> formula across 8 buckets so you can watch collisions form live.
          </p>
        </div>

        <form onSubmit={insertKey} className="flex items-center gap-2">
          <input
            type="text"
            value={inputKey}
            onChange={(e) => setInputKey(e.target.value)}
            placeholder="Enter key..."
            maxLength={16}
            aria-label="HashMap key to insert"
            className="w-36 px-3 py-1.5 text-xs bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/25"
          />
          <button
            type="submit"
            className="px-3.5 py-1.5 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg cursor-pointer whitespace-nowrap"
          >
            put(key)
          </button>
          <button
            type="button"
            onClick={reset}
            aria-label="Clear buckets"
            className="p-1.5 text-[#475569] border border-[#CBD5E1] rounded-lg hover:bg-[#F8FAFC] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </form>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
        {buckets.map((list, idx) => (
          <div
            key={idx}
            className={`p-2.5 rounded-lg border min-h-[76px] flex flex-col gap-1.5 ${
              list.length > 1
                ? 'bg-[#FFFBEB] border-[#FCD34D]'
                : list.length === 1
                ? 'bg-[#EFF6FF] border-[#BFDBFE]'
                : 'bg-[#F8FAFC] border-[#E2E8F0]'
            }`}
          >
            <div className="text-[10px] font-mono text-[#64748B]">Bucket [{idx}]</div>
            <div className="flex flex-col gap-1">
              {list.length === 0 ? (
                <span className="text-[11px] text-[#94A3B8]">empty</span>
              ) : (
                list.map((k) => (
                  <span
                    key={k}
                    className="px-1.5 py-0.5 text-[11px] font-mono bg-white border border-[#CBD5E1] rounded truncate text-[#0F172A]"
                  >
                    {k}
                  </span>
                ))
              )}
            </div>
          </div>
        ))}
      </div>

      <p className="text-xs font-mono text-[#334155] bg-[#F8FAFC] border border-[#E2E8F0] rounded-md px-3 py-2">
        {lastTrace}
      </p>
    </section>
  );
}

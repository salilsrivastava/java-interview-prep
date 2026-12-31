import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { COMPLEXITY_MATRIX, DSA_PATTERNS } from '../data/dsaData';

interface DsaPatternsViewProps {
  selectedId: string;
  onSelectId: (id: string) => void;
  completedProblems: Record<string, boolean>;
  onToggleProblem: (problemId: string) => void;
}

export function DsaPatternsView({
  selectedId,
  onSelectId,
  completedProblems,
  onToggleProblem,
}: DsaPatternsViewProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const activePattern = DSA_PATTERNS.find((p) => p.id === selectedId) ?? DSA_PATTERNS[0];

  const totalProblems = DSA_PATTERNS.reduce((acc, p) => acc + p.problems.length, 0);
  const doneProblems = DSA_PATTERNS.reduce(
    (acc, p) => acc + p.problems.filter((prob) => completedProblems[prob.id]).length,
    0
  );

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activePattern.javaTemplate);
      setCopiedId(activePattern.id);
      window.setTimeout(() => setCopiedId(null), 1500);
    } catch {
      // Clipboard blocked
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E2E8F0] pb-5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A] tracking-tight">
            High-Level DSA Patterns
          </h1>
          <p className="text-sm text-[#475569] mt-1">
            No 500-problem grind. Master 8 trigger-to-invariant templates that cover the vast majority of senior Java coding screens.
          </p>
        </div>
        <div className="text-sm text-[#475569] tabular-nums shrink-0">
          <span className="font-semibold text-[#0F172A]">
            {doneProblems}/{totalProblems}
          </span>{' '}
          must-solve reps done
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Pattern Index */}
        <aside className="lg:col-span-4 bg-white border border-[#E2E8F0] rounded-xl overflow-hidden divide-y divide-[#E2E8F0]">
          {DSA_PATTERNS.map((pattern) => {
            const isSelected = pattern.id === activePattern.id;
            const solvedCount = pattern.problems.filter((p) => completedProblems[p.id]).length;
            return (
              <button
                key={pattern.id}
                type="button"
                onClick={() => onSelectId(pattern.id)}
                className={`w-full text-left px-5 py-4 transition-colors cursor-pointer block ${
                  isSelected ? 'bg-[#EFF6FF]' : 'hover:bg-[#F8FAFC]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs text-[#64748B]">
                  <span>{pattern.roi} ROI</span>
                  <span className="font-mono tabular-nums">
                    {solvedCount}/{pattern.problems.length}
                  </span>
                </div>
                <div
                  className={`mt-1 text-sm font-semibold ${
                    isSelected ? 'text-[#1E3A8A]' : 'text-[#0F172A]'
                  }`}
                >
                  {pattern.name}
                </div>
                <div className="text-xs font-mono text-[#64748B] mt-0.5 tabular-nums">
                  {pattern.timeComplexity} · {pattern.spaceComplexity}
                </div>
              </button>
            );
          })}
        </aside>

        {/* Active Pattern Detail */}
        <article className="lg:col-span-8 bg-white border border-[#E2E8F0] rounded-xl p-6 sm:p-8 space-y-7">
          <header className="space-y-3 border-b border-[#E2E8F0] pb-5">
            <div className="text-xs text-[#64748B]">
              {activePattern.roi} ROI · Time{' '}
              <span className="font-mono text-[#0F172A]">{activePattern.timeComplexity}</span> ·
              Space{' '}
              <span className="font-mono text-[#0F172A]">{activePattern.spaceComplexity}</span>
            </div>
            <h2 className="text-2xl font-bold text-[#0F172A] tracking-tight">
              {activePattern.name}
            </h2>
            <p className="text-[15px] leading-[1.65] text-[#475569]">
              {activePattern.summary}
            </p>
          </header>

          <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] space-y-2">
              <h3 className="text-xs font-semibold text-[#0F172A]">
                Prompt Trigger Signals
              </h3>
              <ul className="space-y-1.5 text-[13.5px] text-[#334155] leading-relaxed">
                {activePattern.triggers.map((tr, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-[#1D4ED8] font-mono text-xs mt-1">0{i + 1}.</span>
                    <span>{tr}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] space-y-3">
              <div>
                <h3 className="text-xs font-semibold text-[#0F172A]">Core Invariant</h3>
                <p className="text-[13.5px] text-[#334155] leading-relaxed mt-1">
                  {activePattern.invariant}
                </p>
              </div>
              <div className="pt-2.5 border-t border-[#E2E8F0]">
                <h3 className="text-xs font-semibold text-[#1E3A8A]">Senior Verbal Edge</h3>
                <p className="text-[13px] text-[#334155] leading-relaxed mt-1">
                  {activePattern.seniorTip}
                </p>
              </div>
            </div>
          </section>

          {/* Java 21 Template */}
          <section className="rounded-lg overflow-hidden border border-[#1E293B] bg-[#0F172A]">
            <div className="px-4 py-2.5 bg-[#1E293B] flex items-center justify-between gap-3">
              <span className="text-xs font-medium text-[#E2E8F0]">
                {activePattern.javaTemplateTitle}
              </span>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs text-[#CBD5E1] hover:text-white bg-[#0F172A]/60 rounded transition-colors cursor-pointer whitespace-nowrap"
              >
                {copiedId === activePattern.id ? (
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
              <code>{activePattern.javaTemplate}</code>
            </pre>
          </section>

          {/* Curated Problems */}
          <section className="space-y-3">
            <h3 className="text-base font-bold text-[#0F172A]">
              Curated Must-Solve Problems ({activePattern.problems.length})
            </h3>
            <ul className="divide-y divide-[#E2E8F0] border border-[#E2E8F0] rounded-lg overflow-hidden">
              {activePattern.problems.map((prob) => {
                const checked = !!completedProblems[prob.id];
                return (
                  <li
                    key={prob.id}
                    className="px-5 py-3.5 flex items-start justify-between gap-4 hover:bg-[#F8FAFC] transition-colors"
                  >
                    <div className="flex items-start gap-3">
                      <button
                        type="button"
                        onClick={() => onToggleProblem(prob.id)}
                        aria-label={`Mark ${prob.title} as solved`}
                        className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                          checked
                            ? 'bg-[#1D4ED8] border-[#1D4ED8] text-white'
                            : 'bg-white border-[#CBD5E1] hover:border-[#1D4ED8]'
                        }`}
                      >
                        {checked && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                      </button>
                      <div>
                        <div
                          className={`text-sm font-medium ${
                            checked ? 'text-[#64748B] line-through' : 'text-[#0F172A]'
                          }`}
                        >
                          {prob.title}
                        </div>
                        <p className="text-[13px] text-[#475569] mt-0.5">{prob.whyItMatters}</p>
                      </div>
                    </div>
                    <span
                      className={`text-xs font-medium whitespace-nowrap shrink-0 ${
                        prob.difficulty === 'Hard' ? 'text-[#B45309]' : 'text-[#475569]'
                      }`}
                    >
                      {prob.difficulty}
                    </span>
                  </li>
                );
              })}
            </ul>
          </section>
        </article>
      </div>

      {/* Big-O Constraint Recall Table */}
      <section className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E2E8F0]">
          <h2 className="text-base font-bold text-[#0F172A]">
            Input Constraint to Target Complexity Cheat Matrix
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-xs text-[#64748B]">
                <th className="py-3 px-6 font-semibold">Constraint Size</th>
                <th className="py-3 px-6 font-semibold">Target Big-O</th>
                <th className="py-3 px-6 font-semibold">First Pattern to Try</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {COMPLEXITY_MATRIX.map((row) => (
                <tr key={row.constraint} className="hover:bg-[#F8FAFC]">
                  <td className="py-3 px-6 font-mono text-xs text-[#0F172A] tabular-nums whitespace-nowrap">
                    {row.constraint}
                  </td>
                  <td className="py-3 px-6 font-mono text-xs font-medium text-[#1D4ED8] tabular-nums whitespace-nowrap">
                    {row.target}
                  </td>
                  <td className="py-3 px-6 text-[#334155] text-[13.5px]">{row.approach}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

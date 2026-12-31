import { useState, useEffect, useMemo } from 'react';
import { Check, RotateCcw } from 'lucide-react';
import { SYSTEM_DESIGN_BLUEPRINTS } from '../data/systemDesignData';

interface SystemDesignViewProps {
  selectedId: string;
  onSelectId: (id: string) => void;
  completedSteps: Record<string, boolean>;
  onToggleStep: (stepId: string) => void;
}

export function SystemDesignView({
  selectedId,
  onSelectId,
  completedSteps,
  onToggleStep,
}: SystemDesignViewProps) {
  const blueprint =
    SYSTEM_DESIGN_BLUEPRINTS.find((b) => b.id === selectedId) ?? SYSTEM_DESIGN_BLUEPRINTS[0];

  const [selectedNodeId, setSelectedNodeId] = useState<string>(blueprint.nodes[0].id);
  const [writesPerSec, setWritesPerSec] = useState(blueprint.capacityDefaults.writesPerSec);
  const [readsPerSec, setReadsPerSec] = useState(blueprint.capacityDefaults.readsPerSec);
  const [payloadKb, setPayloadKb] = useState(blueprint.capacityDefaults.payloadKb);
  const [retentionYears, setRetentionYears] = useState(blueprint.capacityDefaults.retentionYears);
  const [replicationFactor, setReplicationFactor] = useState(
    blueprint.capacityDefaults.replicationFactor
  );

  useEffect(() => {
    setSelectedNodeId(blueprint.nodes[0].id);
    setWritesPerSec(blueprint.capacityDefaults.writesPerSec);
    setReadsPerSec(blueprint.capacityDefaults.readsPerSec);
    setPayloadKb(blueprint.capacityDefaults.payloadKb);
    setRetentionYears(blueprint.capacityDefaults.retentionYears);
    setReplicationFactor(blueprint.capacityDefaults.replicationFactor);
  }, [blueprint.id]);

  const activeNode =
    blueprint.nodes.find((n) => n.id === selectedNodeId) ?? blueprint.nodes[0];

  const calc = useMemo(() => {
    const peakMultiplier = 3;
    const peakWrites = writesPerSec * peakMultiplier;
    const peakReads = readsPerSec * peakMultiplier;
    const dailyWrites = writesPerSec * 86400;
    const dailyGb = (dailyWrites * payloadKb) / (1024 * 1024);
    const totalTbRaw = (dailyGb * 365 * retentionYears) / 1024;
    const totalTbReplicated = totalTbRaw * replicationFactor;
    const peakBandwidthMbps = ((peakReads + peakWrites) * payloadKb) / 1024;
    const estAppPods = Math.max(2, Math.ceil((peakReads + peakWrites) / 2500));
    const estTotalDbConns = Math.max(8, Math.min(200, Math.ceil(peakWrites / 150)));
    const readWriteRatio = writesPerSec > 0 ? (readsPerSec / writesPerSec).toFixed(1) : '∞';

    return {
      peakWrites,
      peakReads,
      dailyGb,
      totalTbRaw,
      totalTbReplicated,
      peakBandwidthMbps,
      estAppPods,
      estTotalDbConns,
      readWriteRatio,
    };
  }, [writesPerSec, readsPerSec, payloadKb, retentionYears, replicationFactor]);

  const resetCapacity = () => {
    setWritesPerSec(blueprint.capacityDefaults.writesPerSec);
    setReadsPerSec(blueprint.capacityDefaults.readsPerSec);
    setPayloadKb(blueprint.capacityDefaults.payloadKb);
    setRetentionYears(blueprint.capacityDefaults.retentionYears);
    setReplicationFactor(blueprint.capacityDefaults.replicationFactor);
  };

  const nodeMap = useMemo(() => {
    const m = new Map<string, (typeof blueprint.nodes)[number]>();
    blueprint.nodes.forEach((n) => m.set(n.id, n));
    return m;
  }, [blueprint.nodes]);

  const NODE_W = 152;
  const NODE_H = 68;

  return (
    <div className="space-y-8">
      <div className="border-b border-[#E2E8F0] pb-5">
        <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A] tracking-tight">
          System Design Lab
        </h1>
        <p className="text-sm text-[#475569] mt-1">
          Interactive HLD blueprints for high-paying Java &amp; distributed systems interviews. Click any component node to inspect failure modes and Java stack choices.
        </p>
      </div>

      {/* Blueprint selector tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {SYSTEM_DESIGN_BLUEPRINTS.map((bp) => {
          const active = bp.id === blueprint.id;
          return (
            <button
              key={bp.id}
              type="button"
              onClick={() => onSelectId(bp.id)}
              className={`px-4 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-[#0F172A] border-[#0F172A] text-white'
                  : 'bg-white border-[#E2E8F0] text-[#334155] hover:border-[#94A3B8]'
              }`}
            >
              {bp.title}
            </button>
          );
        })}
      </div>

      {/* Active Blueprint Header */}
      <section className="bg-white border border-[#E2E8F0] rounded-xl p-6 sm:p-8 space-y-6">
        <div className="space-y-2 border-b border-[#E2E8F0] pb-5">
          <div className="text-xs text-[#64748B]">
            {blueprint.tier} · {blueprint.scaleHeadline} · {blueprint.readTime} walkthrough
          </div>
          <h2 className="text-2xl font-bold text-[#0F172A] tracking-tight">
            {blueprint.title}
          </h2>
          <p className="text-[15px] leading-[1.6] text-[#475569] max-w-[78ch]">
            {blueprint.prompt}
          </p>
        </div>

        {/* Key metrics strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {blueprint.keyMetrics.map((m) => (
            <div
              key={m.label}
              className="p-4 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]"
            >
              <div className="text-xs text-[#64748B]">{m.label}</div>
              <div className="text-sm font-semibold text-[#0F172A] mt-1">{m.value}</div>
            </div>
          ))}
        </div>

        {/* Functional & NFR */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-1">
          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-[#0F172A]">Functional Requirements</h3>
            <ul className="space-y-1.5 text-[13.5px] text-[#334155] leading-relaxed">
              {blueprint.functionalReqs.map((req, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="text-[#1D4ED8] font-mono text-xs mt-1">0{i + 1}.</span>
                  <span>{req}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-[#0F172A]">Non-Functional Targets</h3>
            <ul className="space-y-1.5 text-[13.5px] text-[#334155] leading-relaxed">
              {blueprint.nonFunctionalReqs.map((req, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="mt-2 w-1.5 h-1.5 rounded-full bg-[#64748B] shrink-0" />
                  <span>{req}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Two-Zone Interactive Architecture Stage + Inspector */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-8 bg-white border border-[#E2E8F0] rounded-xl p-5 flex flex-col">
          <div className="flex items-center justify-between gap-4 mb-3">
            <h3 className="text-sm font-semibold text-[#0F172A]">
              Interactive Architecture Topology
            </h3>
            <span className="text-xs text-[#64748B]">
              Solid: sync path · Dashed: async / fallback
            </span>
          </div>

          <div className="w-full overflow-x-auto bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg flex-1 flex items-center">
            <svg
              viewBox="0 0 880 355"
              className="w-full min-w-[680px] h-auto block"
              role="img"
              aria-label={`Architecture diagram for ${blueprint.title}`}
            >
              <defs>
                <marker
                  id="arrow-solid"
                  viewBox="0 0 10 10"
                  refX="9"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#475569" />
                </marker>
                <marker
                  id="arrow-dashed"
                  viewBox="0 0 10 10"
                  refX="9"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#1D4ED8" />
                </marker>
              </defs>

              {/* Edges */}
              {blueprint.edges.map((edge, idx) => {
                const from = nodeMap.get(edge.from);
                const to = nodeMap.get(edge.to);
                if (!from || !to) return null;

                const fx = from.x + NODE_W / 2;
                const fy = from.y + NODE_H / 2;
                const tx = to.x + NODE_W / 2;
                const ty = to.y + NODE_H / 2;

                const dx = tx - fx;
                const dy = ty - fy;

                let x1 = fx;
                let y1 = fy;
                let x2 = tx;
                let y2 = ty;

                if (Math.abs(dx) >= Math.abs(dy)) {
                  x1 = dx > 0 ? from.x + NODE_W : from.x;
                  x2 = dx > 0 ? to.x : to.x + NODE_W;
                } else {
                  y1 = dy > 0 ? from.y + NODE_H : from.y;
                  y2 = dy > 0 ? to.y : to.y + NODE_H;
                }

                const midX = (x1 + x2) / 2;
                const midY = (y1 + y2) / 2;
                const isDashed = edge.style === 'dashed';

                return (
                  <g key={idx}>
                    <line
                      x1={x1}
                      y1={y1}
                      x2={x2}
                      y2={y2}
                      stroke={isDashed ? '#1D4ED8' : '#475569'}
                      strokeWidth={1.6}
                      strokeDasharray={isDashed ? '5 4' : undefined}
                      markerEnd={isDashed ? 'url(#arrow-dashed)' : 'url(#arrow-solid)'}
                    />
                    <rect
                      x={midX - edge.label.length * 3.1 - 6}
                      y={midY - 9}
                      width={edge.label.length * 6.2 + 12}
                      height={16}
                      rx={4}
                      fill="#F8FAFC"
                    />
                    <text
                      x={midX}
                      y={midY + 2}
                      textAnchor="middle"
                      fontSize="9.5"
                      fontFamily="DM Sans, sans-serif"
                      fill={isDashed ? '#1E40AF' : '#334155'}
                      fontWeight="500"
                    >
                      {edge.label}
                    </text>
                  </g>
                );
              })}

              {/* Nodes */}
              {blueprint.nodes.map((node) => {
                const isSelected = node.id === activeNode.id;
                return (
                  <g
                    key={node.id}
                    transform={`translate(${node.x}, ${node.y})`}
                    onClick={() => setSelectedNodeId(node.id)}
                    className="cursor-pointer"
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedNodeId(node.id);
                      }
                    }}
                    aria-label={`Inspect ${node.label}`}
                  >
                    <rect
                      width={NODE_W}
                      height={NODE_H}
                      rx={8}
                      fill={isSelected ? '#EFF6FF' : '#FFFFFF'}
                      stroke={isSelected ? '#1D4ED8' : '#CBD5E1'}
                      strokeWidth={isSelected ? 2 : 1.2}
                    />
                    <text
                      x={12}
                      y={24}
                      fontSize="9.5"
                      fontFamily="JetBrains Mono, monospace"
                      fill={isSelected ? '#1D4ED8' : '#64748B'}
                      fontWeight="500"
                    >
                      {node.layer}
                    </text>
                    <text
                      x={12}
                      y={46}
                      fontSize="12"
                      fontFamily="Bricolage Grotesque, sans-serif"
                      fill="#0F172A"
                      fontWeight="600"
                    >
                      {node.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Node Inspector Panel */}
        <aside className="lg:col-span-4 bg-white border border-[#E2E8F0] rounded-xl p-6 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div>
              <div className="text-xs font-mono text-[#1D4ED8]">{activeNode.layer}</div>
              <h3 className="text-xl font-bold text-[#0F172A] mt-0.5">
                {activeNode.label}
              </h3>
            </div>

            <div className="space-y-3 text-sm">
              <div>
                <div className="text-xs font-semibold text-[#64748B]">Responsibility</div>
                <p className="text-[#334155] leading-relaxed mt-0.5">{activeNode.role}</p>
              </div>
              <div className="pt-3 border-t border-[#E2E8F0]">
                <div className="text-xs font-semibold text-[#64748B]">Java / Infra Stack</div>
                <p className="text-[#0F172A] font-mono text-xs mt-1">{activeNode.javaStack}</p>
              </div>
              <div className="pt-3 border-t border-[#E2E8F0]">
                <div className="text-xs font-semibold text-[#64748B]">Scaling Lever</div>
                <p className="text-[#334155] leading-relaxed mt-0.5">{activeNode.scalingLever}</p>
              </div>
              <div className="pt-3 border-t border-[#E2E8F0]">
                <div className="text-xs font-semibold text-[#991B1B]">Primary Failure Mode</div>
                <p className="text-[#7F1D1D] leading-relaxed mt-0.5">{activeNode.failureMode}</p>
              </div>
            </div>
          </div>

          <div className="text-xs text-[#64748B] pt-3 border-t border-[#E2E8F0]">
            Tip: Always name each node’s failure mode proactively before the interviewer probes.
          </div>
        </aside>
      </section>

      {/* Interactive Back-of-the-Envelope Capacity Estimator */}
      <section className="bg-white border border-[#E2E8F0] rounded-xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E2E8F0] pb-4">
          <div>
            <h3 className="text-lg font-bold text-[#0F172A]">
              Back-of-the-Envelope Capacity Estimator
            </h3>
            <p className="text-xs text-[#64748B] mt-0.5">
              Adjust traffic assumptions to practice defending QPS, storage, bandwidth, and JVM sizing aloud.
            </p>
          </div>
          <button
            type="button"
            onClick={resetCapacity}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#334155] bg-[#F8FAFC] border border-[#CBD5E1] hover:bg-[#F1F5F9] rounded-lg transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Defaults
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-6 space-y-5">
            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <label htmlFor="cap-writes" className="font-medium text-[#334155]">
                  Average Writes / Second
                </label>
                <span className="font-mono font-semibold text-[#0F172A] tabular-nums">
                  {writesPerSec.toLocaleString()} RPS
                </span>
              </div>
              <input
                id="cap-writes"
                type="range"
                min={100}
                max={150000}
                step={500}
                value={writesPerSec}
                onChange={(e) => setWritesPerSec(Number(e.target.value))}
                className="w-full accent-[#1D4ED8]"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <label htmlFor="cap-reads" className="font-medium text-[#334155]">
                  Average Reads / Second
                </label>
                <span className="font-mono font-semibold text-[#0F172A] tabular-nums">
                  {readsPerSec.toLocaleString()} RPS
                </span>
              </div>
              <input
                id="cap-reads"
                type="range"
                min={500}
                max={250000}
                step={1000}
                value={readsPerSec}
                onChange={(e) => setReadsPerSec(Number(e.target.value))}
                className="w-full accent-[#1D4ED8]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <div className="flex justify-between text-xs mb-1.5">
                  <label htmlFor="cap-payload" className="font-medium text-[#334155]">
                    Payload
                  </label>
                  <span className="font-mono font-semibold text-[#0F172A] tabular-nums">
                    {payloadKb} KB
                  </span>
                </div>
                <input
                  id="cap-payload"
                  type="range"
                  min={0.25}
                  max={20}
                  step={0.25}
                  value={payloadKb}
                  onChange={(e) => setPayloadKb(Number(e.target.value))}
                  className="w-full accent-[#1D4ED8]"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1.5">
                  <label htmlFor="cap-ret" className="font-medium text-[#334155]">
                    Retention
                  </label>
                  <span className="font-mono font-semibold text-[#0F172A] tabular-nums">
                    {retentionYears} yr
                  </span>
                </div>
                <input
                  id="cap-ret"
                  type="range"
                  min={0.1}
                  max={10}
                  step={0.1}
                  value={retentionYears}
                  onChange={(e) => setRetentionYears(Number(e.target.value))}
                  className="w-full accent-[#1D4ED8]"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1.5">
                  <label htmlFor="cap-rep" className="font-medium text-[#334155]">
                    Replicas
                  </label>
                  <span className="font-mono font-semibold text-[#0F172A] tabular-nums">
                    {replicationFactor}x
                  </span>
                </div>
                <input
                  id="cap-rep"
                  type="range"
                  min={1}
                  max={5}
                  step={1}
                  value={replicationFactor}
                  onChange={(e) => setReplicationFactor(Number(e.target.value))}
                  className="w-full accent-[#1D4ED8]"
                />
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="p-4 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]">
              <div className="text-xs text-[#64748B]">Peak Write (3x)</div>
              <div className="text-lg font-bold font-mono text-[#0F172A] tabular-nums mt-1">
                {calc.peakWrites.toLocaleString()}
              </div>
              <div className="text-[11px] text-[#64748B]">req/sec</div>
            </div>

            <div className="p-4 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]">
              <div className="text-xs text-[#64748B]">Peak Read (3x)</div>
              <div className="text-lg font-bold font-mono text-[#0F172A] tabular-nums mt-1">
                {calc.peakReads.toLocaleString()}
              </div>
              <div className="text-[11px] text-[#64748B]">req/sec</div>
            </div>

            <div className="p-4 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]">
              <div className="text-xs text-[#64748B]">Read:Write Ratio</div>
              <div className="text-lg font-bold font-mono text-[#0F172A] tabular-nums mt-1">
                {calc.readWriteRatio}:1
              </div>
              <div className="text-[11px] text-[#64748B]">traffic skew</div>
            </div>

            <div className="p-4 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]">
              <div className="text-xs text-[#64748B]">Daily Ingestion</div>
              <div className="text-lg font-bold font-mono text-[#0F172A] tabular-nums mt-1">
                {calc.dailyGb >= 1024
                  ? `${(calc.dailyGb / 1024).toFixed(2)} TB`
                  : `${calc.dailyGb.toFixed(1)} GB`}
              </div>
              <div className="text-[11px] text-[#64748B]">raw / day</div>
            </div>

            <div className="p-4 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]">
              <div className="text-xs text-[#64748B]">Total Replicated</div>
              <div className="text-lg font-bold font-mono text-[#0F172A] tabular-nums mt-1">
                {calc.totalTbReplicated >= 1000
                  ? `${(calc.totalTbReplicated / 1000).toFixed(2)} PB`
                  : `${calc.totalTbReplicated.toFixed(2)} TB`}
              </div>
              <div className="text-[11px] text-[#64748B]">{replicationFactor}x copies</div>
            </div>

            <div className="p-4 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]">
              <div className="text-xs text-[#64748B]">Peak Bandwidth</div>
              <div className="text-lg font-bold font-mono text-[#0F172A] tabular-nums mt-1">
                {calc.peakBandwidthMbps.toFixed(1)}
              </div>
              <div className="text-[11px] text-[#64748B]">MB/s aggregate</div>
            </div>

            <div className="col-span-2 sm:col-span-3 p-4 rounded-lg bg-[#EFF6FF] border border-[#BFDBFE] text-xs text-[#1E3A8A] leading-relaxed">
              <span className="font-semibold">Sizing hint:</span> Plan roughly{' '}
              <span className="font-mono font-semibold tabular-nums">{calc.estAppPods}</span>{' '}
              stateless Spring Boot pods (assuming ~2,500 req/s per tuned I/O pod) and put
              PgBouncer or caching in front of PostgreSQL if total concurrent DB demand exceeds{' '}
              <span className="font-mono font-semibold tabular-nums">
                {calc.estTotalDbConns}
              </span>{' '}
              active connections.
            </div>
          </div>
        </div>
      </section>

      {/* Trade-Off Matrix & 45-Min Pacing Checklist */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-7 bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-[#E2E8F0]">
            <h3 className="text-base font-bold text-[#0F172A]">
              Key Architectural Trade-Offs
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-xs text-[#64748B]">
                  <th className="py-3 px-4 font-semibold">Decision</th>
                  <th className="py-3 px-4 font-semibold">Chosen</th>
                  <th className="py-3 px-4 font-semibold">Why Not Alternative</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {blueprint.tradeOffs.map((row, idx) => (
                  <tr key={idx} className="align-top">
                    <td className="py-3.5 px-4 font-medium text-[#0F172A] min-w-[140px]">
                      {row.decision}
                    </td>
                    <td className="py-3.5 px-4 text-[#1E3A8A] font-medium min-w-[150px]">
                      {row.chosen}
                    </td>
                    <td className="py-3.5 px-4 text-[#475569] text-[13px] leading-relaxed">
                      <span className="text-[#64748B] block text-xs mb-0.5">
                        vs. {row.alternative}
                      </span>
                      {row.rationale}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="lg:col-span-5 bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-[#E2E8F0]">
            <h3 className="text-base font-bold text-[#0F172A]">
              45-Minute Interview Pacing Checklist
            </h3>
            <p className="text-xs text-[#64748B] mt-0.5">
              Practice narrating each phase cleanly within its timebox.
            </p>
          </div>
          <ul className="divide-y divide-[#E2E8F0]">
            {blueprint.interviewSteps.map((step) => {
              const done = !!completedSteps[step.id];
              return (
                <li key={step.id} className="px-5 py-3.5 flex items-start gap-3">
                  <button
                    type="button"
                    onClick={() => onToggleStep(step.id)}
                    aria-label={`Mark ${step.phase} complete`}
                    className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                      done
                        ? 'bg-[#1D4ED8] border-[#1D4ED8] text-white'
                        : 'bg-white border-[#CBD5E1] hover:border-[#1D4ED8]'
                    }`}
                  >
                    {done && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                  </button>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs">
                      <span
                        className={`font-semibold ${
                          done ? 'text-[#64748B] line-through' : 'text-[#0F172A]'
                        }`}
                      >
                        {step.phase}
                      </span>
                      <span className="text-[#64748B] font-mono tabular-nums">
                        {step.timebox}
                      </span>
                    </div>
                    <p className="text-[13px] text-[#475569] mt-0.5 leading-relaxed">
                      {step.checkpoint}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </div>
  );
}

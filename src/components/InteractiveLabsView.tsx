import { useState, useEffect } from 'react';
import { ArrowRight, Play, RotateCcw, Zap } from 'lucide-react';

type LabId = 'spring-tx' | 'rate-limiter' | 'kafka' | 'hikari';

export function InteractiveLabsView() {
  const [activeLab, setActiveLab] = useState<LabId>('spring-tx');

  return (
    <div className="space-y-7">
      <div className="border-b border-[#E2E8F0] pb-5">
        <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A] tracking-tight">
          Hands-On Interactive Labs
        </h1>
        <p className="text-sm text-[#475569] mt-1">
          Stop memorizing dry paragraphs. Click buttons, drag sliders, and watch Spring proxies, rate limiters, Kafka consumer groups, and HikariCP break and recover live.
        </p>
      </div>

      {/* Lab Switcher */}
      <div className="flex items-center gap-1 p-1 bg-[#E2E8F0]/70 rounded-lg overflow-x-auto w-fit max-w-full">
        {[
          { id: 'spring-tx', label: '1. Spring @Transactional Proxy' },
          { id: 'rate-limiter', label: '2. Rate Limiter Playground' },
          { id: 'kafka', label: '3. Kafka Partitions & Rebalance' },
          { id: 'hikari', label: '4. HikariCP Pool Sizing' },
        ].map((lab) => (
          <button
            key={lab.id}
            type="button"
            onClick={() => setActiveLab(lab.id as LabId)}
            className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              activeLab === lab.id
                ? 'bg-white text-[#0F172A] shadow-xs'
                : 'text-[#475569] hover:text-[#0F172A]'
            }`}
          >
            {lab.label}
          </button>
        ))}
      </div>

      {activeLab === 'spring-tx' && <SpringProxyLab />}
      {activeLab === 'rate-limiter' && <RateLimiterLab />}
      {activeLab === 'kafka' && <KafkaPartitionLab />}
      {activeLab === 'hikari' && <HikariPoolLab />}
    </div>
  );
}

/* -----------------------------------------------------------
   LAB 1: Spring @Transactional Proxy Flow & REQUIRES_NEW Lab
----------------------------------------------------------- */
type TxScenario = 'external' | 'self' | 'checked' | 'requires-new';

function SpringProxyLab() {
  const [scenario, setScenario] = useState<TxScenario>('self');
  const [poolSize, setPoolSize] = useState(5);
  const [concurrentThreads, setConcurrentThreads] = useState(5);

  const isDeadlock = scenario === 'requires-new' && concurrentThreads >= poolSize;

  const scenarios: {
    id: TxScenario;
    label: string;
    hitsProxy: boolean;
    txStarted: boolean;
    rolledBack: boolean;
    summary: string;
    simpleAnalogy: string;
    steps: { actor: string; action: string; status: 'ok' | 'warn' | 'bad' }[];
  }[] = [
    {
      id: 'external',
      label: 'External Bean Call (Works)',
      hitsProxy: true,
      txStarted: true,
      rolledBack: true,
      summary: 'Controller calls OrderService proxy -> TransactionInterceptor opens DB connection -> RuntimeException triggers ROLLBACK.',
      simpleAnalogy: 'Walking through the front security gate means your badge gets scanned properly.',
      steps: [
        { actor: 'Controller', action: 'Calls orderService.placeOrder()', status: 'ok' },
        { actor: 'Spring CGLIB Proxy', action: 'Intercepts call & calls getConnection()', status: 'ok' },
        { actor: 'TransactionManager', action: 'Sets autoCommit = false (TX Started)', status: 'ok' },
        { actor: 'Target OrderService', action: 'Throws RuntimeException!', status: 'warn' },
        { actor: 'Spring CGLIB Proxy', action: 'Catches RuntimeException -> ROLLBACK!', status: 'ok' },
      ],
    },
    {
      id: 'self',
      label: 'Same-Class Call this.helper() (Bug!)',
      hitsProxy: false,
      txStarted: false,
      rolledBack: false,
      summary: 'placeOrder() calls this.saveAudit() directly inside the SAME class. It bypasses the Spring proxy completely—NO transaction starts!',
      simpleAnalogy: 'Once inside the building, opening an interior door never passes the front security desk.',
      steps: [
        { actor: 'Controller', action: 'Calls orderService.placeOrder() (no @Transactional)', status: 'ok' },
        { actor: 'Spring CGLIB Proxy', action: 'No annotation on placeOrder() -> passes straight through', status: 'warn' },
        { actor: 'Target OrderService', action: 'Calls this.saveAudit() (marked @Transactional)', status: 'bad' },
        { actor: 'Proxy Bypassed', action: 'NO interceptor runs! Auto-commit stays TRUE', status: 'bad' },
        { actor: 'Database', action: 'Partial rows committed permanently even on error!', status: 'bad' },
      ],
    },
    {
      id: 'checked',
      label: 'Checked IOException (Silent Commit!)',
      hitsProxy: true,
      txStarted: true,
      rolledBack: false,
      summary: 'Even through the proxy, Spring ONLY rolls back unchecked RuntimeException & Error by default. IOException commits your bad data!',
      simpleAnalogy: 'The alarm only fires for red emergencies unless you explicitly tell it to trigger on yellow warnings too.',
      steps: [
        { actor: 'Controller', action: 'Calls proxy.saveOrder()', status: 'ok' },
        { actor: 'Spring CGLIB Proxy', action: 'Starts DB transaction cleanly', status: 'ok' },
        { actor: 'Target OrderService', action: 'Saves Order row, then throws IOException', status: 'warn' },
        { actor: 'Rollback Rule Check', action: 'Is IOException a RuntimeException? NO!', status: 'bad' },
        { actor: 'Database', action: 'Commits Order row anyway! (Fix: rollbackFor = Exception.class)', status: 'bad' },
      ],
    },
    {
      id: 'requires-new',
      label: 'REQUIRES_NEW Pool Deadlock',
      hitsProxy: true,
      txStarted: true,
      rolledBack: !isDeadlock,
      summary: isDeadlock
        ? `DEADLOCK! All ${poolSize} DB connections are held by outer transactions while ${concurrentThreads} threads wait forever for a 2nd connection.`
        : `Safe for now: ${concurrentThreads} threads need ${concurrentThreads * 2} connections max; pool has ${poolSize}.`,
      simpleAnalogy: 'Everyone holds one shopping cart while refusing to move until they get a second cart—and there are no carts left.',
      steps: [
        { actor: 'Outer @Transactional', action: `${concurrentThreads} threads borrow ${Math.min(concurrentThreads, poolSize)}/${poolSize} HikariCP connections`, status: 'ok' },
        { actor: 'Inner REQUIRES_NEW', action: 'Suspends conn #1 (still held!) & asks pool for conn #2', status: 'warn' },
        {
          actor: 'HikariCP Pool',
          action: isDeadlock
            ? `0 FREE CONNECTIONS LEFT! Blocking for 30s -> SQLTransientConnectionException`
            : `Grants conn #2 from remaining ${Math.max(0, poolSize - concurrentThreads)} free slots`,
          status: isDeadlock ? 'bad' : 'ok',
        },
      ],
    },
  ];

  const active = scenarios.find((s) => s.id === scenario)!;

  return (
    <section className="bg-white border border-[#E2E8F0] rounded-xl p-6 sm:p-8 space-y-6">
      <div className="flex flex-wrap items-center gap-2">
        {scenarios.map((sc) => (
          <button
            key={sc.id}
            type="button"
            onClick={() => setScenario(sc.id)}
            className={`px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
              scenario === sc.id
                ? 'bg-[#0F172A] border-[#0F172A] text-white'
                : 'bg-[#F8FAFC] border-[#CBD5E1] text-[#334155] hover:border-[#0F172A]'
            }`}
          >
            {sc.label}
          </button>
        ))}
      </div>

      {scenario === 'requires-new' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 p-4 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]">
          <div>
            <div className="flex justify-between text-xs mb-1">
              <label htmlFor="tx-pool" className="font-medium text-[#334155]">
                HikariCP Pool Size
              </label>
              <span className="font-mono font-bold tabular-nums">{poolSize} connections</span>
            </div>
            <input
              id="tx-pool"
              type="range"
              min={2}
              max={12}
              value={poolSize}
              onChange={(e) => setPoolSize(Number(e.target.value))}
              className="w-full accent-[#1D4ED8]"
            />
          </div>
          <div>
            <div className="flex justify-between text-xs mb-1">
              <label htmlFor="tx-threads" className="font-medium text-[#334155]">
                Concurrent Requests
              </label>
              <span className="font-mono font-bold tabular-nums">{concurrentThreads} threads</span>
            </div>
            <input
              id="tx-threads"
              type="range"
              min={1}
              max={12}
              value={concurrentThreads}
              onChange={(e) => setConcurrentThreads(Number(e.target.value))}
              className="w-full accent-[#1D4ED8]"
            />
          </div>
        </div>
      )}

      {/* Simple Analogy Banner */}
      <div className="p-4 rounded-lg bg-[#EFF6FF] border border-[#BFDBFE] text-sm text-[#1E3A8A]">
        <strong>Simple mental model:</strong> {active.simpleAnalogy}
      </div>

      {/* Live Step Flow */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-3 items-stretch">
        {active.steps.map((step, idx) => (
          <div
            key={idx}
            className={`relative p-4 rounded-lg border flex flex-col justify-between gap-2 ${
              step.status === 'bad'
                ? 'bg-[#FEF2F2] border-[#FCA5A5]'
                : step.status === 'warn'
                ? 'bg-[#FFFBEB] border-[#FCD34D]'
                : 'bg-[#F8FAFC] border-[#CBD5E1]'
            }`}
          >
            <div className="text-[11px] font-mono text-[#64748B]">
              Step {idx + 1} · {step.actor}
            </div>
            <div
              className={`text-xs font-semibold leading-snug ${
                step.status === 'bad'
                  ? 'text-[#991B1B]'
                  : step.status === 'warn'
                  ? 'text-[#92400E]'
                  : 'text-[#0F172A]'
              }`}
            >
              {step.action}
            </div>
          </div>
        ))}
      </div>

      {/* Outcome Readout */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-[#E2E8F0]">
        <div className="p-3 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-xs">
          <span className="text-[#64748B] block">Proxy Hit?</span>
          <strong className={active.hitsProxy ? 'text-[#047857]' : 'text-[#B91C1C]'}>
            {active.hitsProxy ? 'YES — Intercepted' : 'NO — Bypassed!'}
          </strong>
        </div>
        <div className="p-3 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-xs">
          <span className="text-[#64748B] block">Transaction Started?</span>
          <strong className={active.txStarted ? 'text-[#047857]' : 'text-[#B91C1C]'}>
            {active.txStarted ? 'YES' : 'NO (Auto-commit)'}
          </strong>
        </div>
        <div className="p-3 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-xs">
          <span className="text-[#64748B] block">Safe Result?</span>
          <strong className={active.rolledBack ? 'text-[#047857]' : 'text-[#B91C1C]'}>
            {active.rolledBack ? 'YES — Safe' : 'NO — Production Bug'}
          </strong>
        </div>
      </div>

      <p className="text-sm text-[#334155] leading-relaxed">{active.summary}</p>
    </section>
  );
}

/* -----------------------------------------------------------
   LAB 2: Interactive Rate Limiter Playground
----------------------------------------------------------- */
interface ReqLog {
  id: number;
  time: string;
  allowed: boolean;
  note: string;
}

function RateLimiterLab() {
  const [capacity, setCapacity] = useState(5);
  const [refillPerSec, setRefillPerSec] = useState(1);
  const [tokens, setTokens] = useState(5);
  const [logs, setLogs] = useState<ReqLog[]>([]);
  const [reqCounter, setReqCounter] = useState(1);

  useEffect(() => {
    const id = window.setInterval(() => {
      setTokens((prev) => Math.min(capacity, prev + refillPerSec));
    }, 1000);
    return () => window.clearInterval(id);
  }, [capacity, refillPerSec]);

  const sendRequests = (count: number) => {
    let available = tokens;
    let nextId = reqCounter;
    const now = new Date().toLocaleTimeString([], { hour12: false });
    const newEntries: ReqLog[] = [];

    for (let i = 0; i < count; i++) {
      if (available >= 1) {
        available -= 1;
        newEntries.push({
          id: nextId++,
          time: now,
          allowed: true,
          note: `200 OK · Remaining: ${available}`,
        });
      } else {
        newEntries.push({
          id: nextId++,
          time: now,
          allowed: false,
          note: '429 Too Many Requests · Retry-After: 1s',
        });
      }
    }

    setTokens(available);
    setReqCounter(nextId);
    setLogs((prev) => [...newEntries.reverse(), ...prev].slice(0, 14));
  };

  const reset = () => {
    setTokens(capacity);
    setLogs([]);
    setReqCounter(1);
  };

  const allowedCount = logs.filter((l) => l.allowed).length;
  const blockedCount = logs.filter((l) => !l.allowed).length;

  return (
    <section className="bg-white border border-[#E2E8F0] rounded-xl p-6 sm:p-8 space-y-6">
      <div className="p-4 rounded-lg bg-[#EFF6FF] border border-[#BFDBFE] text-sm text-[#1E3A8A]">
        <strong>Simple mental model (Token Bucket):</strong> Imagine a bucket that holds up to{' '}
        <strong>{capacity}</strong> coins and refills <strong>{refillPerSec}</strong> coin every
        second. Each API call spends 1 coin. Empty bucket = HTTP 429!
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-6 space-y-5">
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[#334155]">Available Tokens Right Now</span>
              <span className="font-mono font-bold text-[#0F172A] tabular-nums">
                {tokens} / {capacity}
              </span>
            </div>
            <div className="flex items-center gap-1.5 flex-wrap">
              {Array.from({ length: capacity }).map((_, i) => (
                <div
                  key={i}
                  className={`h-8 flex-1 min-w-[24px] rounded-md border transition-all duration-200 ${
                    i < tokens
                      ? 'bg-[#1D4ED8] border-[#1E40AF]'
                      : 'bg-[#F1F5F9] border-[#CBD5E1]'
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <label htmlFor="rl-cap" className="font-medium text-[#334155]">
                  Bucket Capacity
                </label>
                <span className="font-mono font-semibold tabular-nums">{capacity}</span>
              </div>
              <input
                id="rl-cap"
                type="range"
                min={2}
                max={12}
                value={capacity}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  setCapacity(v);
                  setTokens((t) => Math.min(t, v));
                }}
                className="w-full accent-[#1D4ED8]"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <label htmlFor="rl-refill" className="font-medium text-[#334155]">
                  Refill Rate
                </label>
                <span className="font-mono font-semibold tabular-nums">{refillPerSec}/sec</span>
              </div>
              <input
                id="rl-refill"
                type="range"
                min={1}
                max={4}
                value={refillPerSec}
                onChange={(e) => setRefillPerSec(Number(e.target.value))}
                className="w-full accent-[#1D4ED8]"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => sendRequests(1)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" />
              Send 1 Request
            </button>
            <button
              type="button"
              onClick={() => sendRequests(8)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0F172A] hover:bg-[#1E293B] rounded-lg cursor-pointer"
            >
              <Zap className="w-3.5 h-3.5" />
              Burst 8 Requests
            </button>
            <button
              type="button"
              onClick={reset}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#334155] bg-[#F8FAFC] border border-[#CBD5E1] hover:bg-[#F1F5F9] rounded-lg cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          </div>
        </div>

        <div className="lg:col-span-6 border border-[#E2E8F0] rounded-lg overflow-hidden">
          <div className="px-4 py-2.5 bg-[#F8FAFC] border-b border-[#E2E8F0] flex items-center justify-between text-xs">
            <span className="font-semibold text-[#0F172A]">Live Gateway Decision Log</span>
            <span className="font-mono tabular-nums text-[#475569]">
              <strong className="text-[#047857]">{allowedCount}</strong> ok ·{' '}
              <strong className="text-[#B91C1C]">{blockedCount}</strong> blocked
            </span>
          </div>
          {logs.length === 0 ? (
            <div className="p-8 text-center text-xs text-[#64748B]">
              Click “Send 1 Request” or “Burst 8 Requests” to test the bucket live.
            </div>
          ) : (
            <ul className="divide-y divide-[#E2E8F0] max-h-64 overflow-y-auto text-xs font-mono">
              {logs.map((log) => (
                <li
                  key={log.id}
                  className={`px-4 py-2 flex items-center justify-between ${
                    log.allowed ? 'text-[#065F46]' : 'text-[#991B1B] bg-[#FEF2F2]/60'
                  }`}
                >
                  <span>
                    #{log.id} · {log.time}
                  </span>
                  <span>{log.note}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}

/* -----------------------------------------------------------
   LAB 3: Kafka Partitions & Consumer Group Scaling Visualizer
----------------------------------------------------------- */
function KafkaPartitionLab() {
  const [partitions, setPartitions] = useState(4);
  const [consumers, setConsumers] = useState(6);
  const [assignor, setAssignor] = useState<'eager' | 'cooperative'>('eager');

  const assignment: number[][] = Array.from({ length: consumers }, () => []);
  for (let p = 0; p < partitions; p++) {
    assignment[p % consumers].push(p);
  }

  const idlePods = assignment.filter((list) => list.length === 0).length;

  return (
    <section className="bg-white border border-[#E2E8F0] rounded-xl p-6 sm:p-8 space-y-6">
      <div className="p-4 rounded-lg bg-[#EFF6FF] border border-[#BFDBFE] text-sm text-[#1E3A8A]">
        <strong>Simple mental model:</strong> Think of partitions like checkout lanes and consumers
        like cashiers. <strong>One lane can only have one cashier.</strong> Adding 10 extra
        cashiers for 4 lanes leaves 6 cashiers doing nothing!
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 p-4 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]">
        <div>
          <div className="flex justify-between text-xs mb-1">
            <label htmlFor="kf-parts" className="font-medium text-[#334155]">
              Topic Partitions
            </label>
            <span className="font-mono font-bold tabular-nums">{partitions}</span>
          </div>
          <input
            id="kf-parts"
            type="range"
            min={1}
            max={8}
            value={partitions}
            onChange={(e) => setPartitions(Number(e.target.value))}
            className="w-full accent-[#1D4ED8]"
          />
        </div>

        <div>
          <div className="flex justify-between text-xs mb-1">
            <label htmlFor="kf-cons" className="font-medium text-[#334155]">
              Consumer Pods (Same Group)
            </label>
            <span className="font-mono font-bold tabular-nums">{consumers}</span>
          </div>
          <input
            id="kf-cons"
            type="range"
            min={1}
            max={8}
            value={consumers}
            onChange={(e) => setConsumers(Number(e.target.value))}
            className="w-full accent-[#1D4ED8]"
          />
        </div>

        <div>
          <div className="text-xs font-medium text-[#334155] mb-1.5">Rebalance Assignor</div>
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => setAssignor('eager')}
              className={`flex-1 py-1.5 text-xs font-medium rounded-md border cursor-pointer ${
                assignor === 'eager'
                  ? 'bg-[#0F172A] border-[#0F172A] text-white'
                  : 'bg-white border-[#CBD5E1] text-[#334155]'
              }`}
            >
              Eager
            </button>
            <button
              type="button"
              onClick={() => setAssignor('cooperative')}
              className={`flex-1 py-1.5 text-xs font-medium rounded-md border cursor-pointer ${
                assignor === 'cooperative'
                  ? 'bg-[#047857] border-[#047857] text-white'
                  : 'bg-white border-[#CBD5E1] text-[#334155]'
              }`}
            >
              Cooperative Sticky
            </button>
          </div>
        </div>
      </div>

      {/* Live Assignment Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {assignment.map((parts, cIdx) => {
          const isIdle = parts.length === 0;
          return (
            <div
              key={cIdx}
              className={`p-4 rounded-lg border ${
                isIdle
                  ? 'bg-[#FFFBEB] border-[#FCD34D]'
                  : 'bg-[#F8FAFC] border-[#CBD5E1]'
              }`}
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#0F172A]">Pod #{cIdx + 1}</span>
                <span
                  className={`font-medium ${isIdle ? 'text-[#B45309]' : 'text-[#047857]'}`}
                >
                  {isIdle ? 'IDLE' : 'Active'}
                </span>
              </div>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {isIdle ? (
                  <span className="text-[11px] text-[#92400E]">0 partitions assigned</span>
                ) : (
                  parts.map((p) => (
                    <span
                      key={p}
                      className="px-2 py-0.5 text-[11px] font-mono font-medium bg-[#1D4ED8] text-white rounded"
                    >
                      P{p}
                    </span>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-[#E2E8F0] text-sm">
        <div className="text-[#334155]">
          {idlePods > 0 ? (
            <span className="text-[#92400E] font-medium">
              Wasted capacity: {idlePods} pod{idlePods > 1 ? 's sit' : ' sits'} idle because{' '}
              consumers ({consumers}) &gt; partitions ({partitions}).
            </span>
          ) : (
            <span className="text-[#065F46] font-medium">
              Balanced: all {consumers} pods are actively reading partitions.
            </span>
          )}
        </div>
        <div className="text-xs text-[#475569] inline-flex items-center gap-1.5">
          <ArrowRight className="w-3.5 h-3.5 text-[#1D4ED8]" />
          {assignor === 'eager'
            ? 'Eager stops ALL consumers during a pod restart (rebalance pause).'
            : 'Cooperative Sticky moves only affected partitions—zero stop-the-world pause!'}
        </div>
      </div>
    </section>
  );
}

/* -----------------------------------------------------------
   LAB 4: HikariCP Pool Sizing Danger Calculator
----------------------------------------------------------- */
function HikariPoolLab() {
  const [pods, setPods] = useState(15);
  const [poolPerPod, setPoolPerPod] = useState(20);
  const [dbCores, setDbCores] = useState(8);

  const totalConns = pods * poolPerPod;
  const idealMax = dbCores * 2 + 2;
  const ratio = totalConns / idealMax;

  const status =
    ratio <= 1.5 ? 'healthy' : ratio <= 4 ? 'warning' : 'danger';

  const recommendedPerPod = Math.max(1, Math.floor(idealMax / pods));

  return (
    <section className="bg-white border border-[#E2E8F0] rounded-xl p-6 sm:p-8 space-y-6">
      <div className="p-4 rounded-lg bg-[#EFF6FF] border border-[#BFDBFE] text-sm text-[#1E3A8A]">
        <strong>Simple mental model:</strong> Giving 100 chefs 1 tiny stove does NOT cook dinner
        faster—they just bump into each other. Databases run fastest when total active
        connections stay near <strong>(CPU cores × 2) + 2</strong>.
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 p-4 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]">
        <div>
          <div className="flex justify-between text-xs mb-1">
            <label htmlFor="hk-pods" className="font-medium text-[#334155]">
              Kubernetes App Pods
            </label>
            <span className="font-mono font-bold tabular-nums">{pods} pods</span>
          </div>
          <input
            id="hk-pods"
            type="range"
            min={1}
            max={50}
            value={pods}
            onChange={(e) => setPods(Number(e.target.value))}
            className="w-full accent-[#1D4ED8]"
          />
        </div>

        <div>
          <div className="flex justify-between text-xs mb-1">
            <label htmlFor="hk-pool" className="font-medium text-[#334155]">
              HikariCP max-pool-size / Pod
            </label>
            <span className="font-mono font-bold tabular-nums">{poolPerPod}</span>
          </div>
          <input
            id="hk-pool"
            type="range"
            min={2}
            max={50}
            value={poolPerPod}
            onChange={(e) => setPoolPerPod(Number(e.target.value))}
            className="w-full accent-[#1D4ED8]"
          />
        </div>

        <div>
          <div className="flex justify-between text-xs mb-1">
            <label htmlFor="hk-cores" className="font-medium text-[#334155]">
              PostgreSQL CPU Cores
            </label>
            <span className="font-mono font-bold tabular-nums">{dbCores} cores</span>
          </div>
          <input
            id="hk-cores"
            type="range"
            min={2}
            max={64}
            step={2}
            value={dbCores}
            onChange={(e) => setDbCores(Number(e.target.value))}
            className="w-full accent-[#1D4ED8]"
          />
        </div>
      </div>

      {/* Visual Comparison Bars */}
      <div className="space-y-4">
        <div className="space-y-1">
          <div className="flex justify-between text-xs">
            <span className="font-medium text-[#334155]">Your Total DB Connections</span>
            <span className="font-mono font-bold tabular-nums">{totalConns}</span>
          </div>
          <div className="h-5 w-full bg-[#F1F5F9] rounded-md overflow-hidden border border-[#E2E8F0]">
            <div
              className={`h-full transition-all duration-300 ${
                status === 'healthy'
                  ? 'bg-[#059669]'
                  : status === 'warning'
                  ? 'bg-[#D97706]'
                  : 'bg-[#DC2626]'
              }`}
              style={{ width: `${Math.min(100, (totalConns / (idealMax * 6)) * 100)}%` }}
            />
          </div>
        </div>

        <div className="space-y-1">
          <div className="flex justify-between text-xs">
            <span className="font-medium text-[#334155]">
              Ideal DB Sweet Spot ((cores × 2) + 2)
            </span>
            <span className="font-mono font-bold tabular-nums text-[#047857]">
              ~{idealMax} total
            </span>
          </div>
          <div className="h-5 w-full bg-[#F1F5F9] rounded-md overflow-hidden border border-[#E2E8F0]">
            <div
              className="h-full bg-[#1D4ED8] transition-all duration-300"
              style={{ width: `${Math.min(100, (idealMax / (idealMax * 6)) * 100)}%` }}
            />
          </div>
        </div>
      </div>

      <div
        className={`p-4 rounded-lg border text-sm leading-relaxed ${
          status === 'healthy'
            ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46]'
            : status === 'warning'
            ? 'bg-[#FFFBEB] border-[#FCD34D] text-[#92400E]'
            : 'bg-[#FEF2F2] border-[#FCA5A5] text-[#991B1B]'
        }`}
      >
        {status === 'healthy' && (
          <span>
            <strong>Healthy sizing:</strong> {totalConns} total connections sit comfortably near
            your database sweet spot ({idealMax}).
          </span>
        )}
        {status === 'warning' && (
          <span>
            <strong>Contention risk:</strong> {totalConns} connections is {ratio.toFixed(1)}× your
            optimal concurrency ({idealMax}). Lower pool-per-pod closer to{' '}
            <strong>{recommendedPerPod}</strong> or add PgBouncer.
          </span>
        )}
        {status === 'danger' && (
          <span>
            <strong>Overload danger:</strong> {totalConns} active connections hammering {dbCores}{' '}
            CPU cores causes heavy context switching and timeouts. Set pool-per-pod to{' '}
            <strong>{recommendedPerPod}</strong> (or add <strong>PgBouncer</strong> transaction
            pooling).
          </span>
        )}
      </div>
    </section>
  );
}

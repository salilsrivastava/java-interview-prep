import { DeepDiveTopic } from '../types';

export const DEEP_DIVES: DeepDiveTopic[] = [
  {
    id: 'jvm-gc-tuning',
    track: 'JVM & GC',
    tier: 'Senior L5',
    readTime: '12 min',
    title: 'G1GC vs ZGC vs Shenandoah & SafePoint Pause Diagnostics',
    summary: 'How modern collectors actually keep p99 latency under control, why region sizing and humongous allocations break SLAs, and how to diagnose pauses beyond "increase heap size".',
    skipNotice: 'Skips Eden/Survivor basics and minor vs major GC textbook definitions.',
    seniorSignal: [
      'Quantifies pause-time goals (-XX:MaxGCPauseMillis) vs throughput trade-offs and allocation rate.',
      'Identifies humongous allocations (>50% of G1 region size) directly inflating Old Gen.',
      'Separates GC pause time from Time-to-SafePoint (TTSP) stalls caused by counted loops or page faults.',
    ],
    midLevelTrap: 'Saying "just add -Xmx16g or switch to ZGC blindly" without discussing CPU overhead, memory headroom, or container cgroup limits.',
    productionTrap: {
      title: 'Container OOMKill despite low Java heap usage',
      detail: 'A Spring Boot service runs with -Xmx4g inside a 5GiB Kubernetes pod. Netty direct byte buffers, Metaspace, thread stacks (1MB default each), and ZGC colored/multi-mapped memory push native RSS past 5GiB—triggering SIGKILL (exit 137) with zero Java OutOfMemoryError.',
    },
    coreExplanation: [
      {
        heading: 'G1GC Internals That Actually Matter in Production',
        points: [
          'G1 splits the heap into equal-sized regions (1MB–32MB). Any single object larger than 50% of region size becomes a Humongous object allocated directly in contiguous Old Gen regions, causing fragmentation and premature mixed GCs.',
          'Remembered Sets (RSets) track cross-region references via card tables and write barriers. High cross-region mutation rates inflate refinement thread CPU and pause times during "Update RS" / "Scan RS".',
          'Start diagnosing with -Xlog:gc*,safepoint:file=gc.log:time,uptime,level,tags rather than guessing flags.',
        ],
      },
      {
        heading: 'When Generational ZGC Wins (Java 21+)',
        points: [
          'ZGC uses colored pointers and load barriers to perform marking, relocation, and reference remapping concurrently—keeping pauses sub-millisecond independent of heap size (8GB to multi-TB).',
          'Generational ZGC (-XX:+UseZGC -XX:+ZGenerational) lowers allocation-stall risk and CPU/RAM overhead compared to single-generation ZGC for typical microservice object lifetimes.',
          'Trade-off: ZGC needs ~10–20% extra CPU headroom and heap slack so mutator threads never outrun concurrent collectors (Allocation Stall).',
        ],
      },
      {
        heading: 'SafePoint Pauses You Mistake for GC',
        points: [
          'Before a STW phase begins, the JVM must bring every application thread to a SafePoint. Long uncounted loops, heavy JNI calls, or disk stalls delaying a single thread stall the entire JVM.',
          'Inspect safepoint logs for "Total time for which application threads were stopped" vs actual GC duration to catch TTSP spikes.',
        ],
      },
    ],
    codeTitle: 'Production JVM Flags (Java 21 Containerized Microservice)',
    codeLanguage: 'bash',
    codeSnippet: `# Container-aware sizing: leave 25-30% headroom for Metaspace, Netty direct buffers & stacks
java \\
  -XX:MaxRAMPercentage=70.0 \\
  -XX:+UseZGC -XX:+ZGenerational \\
  -XX:SoftMaxHeapSize=3g -Xmx4g \\
  -XX:+AlwaysPreTouch \\
  -XX:+HeapDumpOnOutOfMemoryError -XX:HeapDumpPath=/tmp/heap.hprof \\
  -Xlog:gc*,safepoint:file=/var/log/gc.log:time,uptime,level,tags:filecount=5,filesize=20m \\
  -jar service.jar`,
    followUps: [
      {
        question: 'Why use -XX:+AlwaysPreTouch on latency-sensitive microservices?',
        answer: 'Without AlwaysPreTouch, the OS lazily maps physical memory pages on first access during live traffic. Zero-filling pages under load causes unpredictable minor page faults and tail-latency jitter. Pre-touching shifts that cost to startup.',
      },
      {
        question: 'Why did setting -XX:MaxGCPauseMillis=20 on G1GC destroy throughput?',
        answer: 'G1 shrinks Young Gen drastically to hit an aggressive pause target, forcing frequent GC cycles and premature object promotion into Old Gen. This increases remembered-set pressure and triggers expensive mixed collections or Full GC fallbacks.',
      },
      {
        question: 'When would you still stick with G1GC over ZGC?',
        answer: 'On tight CPU-constrained containers (e.g., 1–2 vCPU pods) where peak batch throughput matters more than sub-millisecond p99 pauses, G1GC generally consumes less CPU overhead and needs less free heap headroom.',
      },
    ],
  },
  {
    id: 'jvm-classloader-jit',
    track: 'JVM & GC',
    tier: 'Staff L6',
    readTime: '10 min',
    title: 'ClassLoader Leaks, Metaspace Exhaustion & JIT Escape Analysis',
    summary: 'Understand how bytecode compilation, scalar replacement, and dynamic proxy retention silently degrade memory or throughput over days of uptime.',
    skipNotice: 'Skips basic bytecode compilation definitions and javac syntax.',
    seniorSignal: [
      'Traces a Metaspace leak back to unclosed dynamic class generation or static ThreadLocal pinning.',
      'Explains tiered compilation (C1/C2), warmup curves, and code cache exhaustion.',
      'Connects escape analysis and scalar replacement to reduced GC pressure in hot paths.',
    ],
    midLevelTrap: 'Confusing Metaspace with PermGen or assuming objects declared inside a method always live on the stack.',
    productionTrap: {
      title: 'Runtime proxy explosion in scripting or reflection libraries',
      detail: 'Creating a new ByteBuddy/CGLIB proxy or Groovy/Janino compiled class per dynamic rule evaluation fills Metaspace continuously because Class objects remain strongly referenced by their ClassLoader until the loader itself is unreachable.',
    },
    coreExplanation: [
      {
        heading: 'ClassLoader Isolation & Unloading Rules',
        points: [
          'A Class can only be unloaded when all three hold: zero live instances exist, the java.lang.Class object has zero references, and its defining ClassLoader itself is unreachable.',
          'Static references in JDK libraries or unremoved ThreadLocal values inside pooled Tomcat worker threads pin the entire child ClassLoader across hot reloads or plugin unloads.',
        ],
      },
      {
        heading: 'Tiered Compilation & Deoptimization Traps',
        points: [
          'Methods start interpreted, compile with C1 (fast warmup, profiling counters), then C2 (aggressive inlining, loop unrolling, lock elision) once invocation thresholds fire.',
          'A megamorphic call site (3+ concrete implementations of an interface at the same bytecode location) prevents inline caching—turning a 1-cycle direct call into a slow virtual dispatch lookup.',
          'If a speculative C2 assumption fails at runtime, the JVM performs an uncommon trap / deoptimization back to the interpreter, spiking latency briefly.',
        ],
      },
      {
        heading: 'Escape Analysis & Scalar Replacement',
        points: [
          'When C2 proves an object never escapes the method (no return, no field assignment, no passing to unknown code), it decomposes the object fields into CPU registers or stack slots—zero heap allocation.',
          'Short-lived DTOs/records/Optional wrappers often cost zero GC bytes in steady state, unless method size exceeds MaxInlineSize (default 35 bytes) or FreqInlineSize (325 bytes).',
        ],
      },
    ],
    codeTitle: 'Diagnosing ClassLoader & ThreadLocal Retention',
    codeLanguage: 'java',
    codeSnippet: `// Always pair ThreadLocal.set() with try/finally remove() on pooled threads
public final class TenantContext {
    private static final ThreadLocal<String> CURRENT = new ThreadLocal<>();

    public static void runWithTenant(String tenantId, Runnable action) {
        CURRENT.set(tenantId);
        try {
            action.run();
        } finally {
            CURRENT.remove(); // Prevents tenant leak + ClassLoader retention on Tomcat threads
        }
    }

    public static String get() {
        return CURRENT.get();
    }
}`,
    followUps: [
      {
        question: 'Why does a freshly restarted Java microservice show high p99 latency for the first 2 minutes?',
        answer: 'Cold interpreter execution, unpopulated C2 inline caches, classloading, lazy Spring bean initialization, and cold connection/JIT paths. Mitigate with synthetic warmup requests or readiness probes gating traffic.',
      },
      {
        question: 'What happens if the JIT CodeCache fills up?',
        answer: 'The JVM logs "CodeCache is full. Compiler has been disabled", leaving hot methods stuck in interpreted mode permanently and crushing throughput by 5–10x.',
      },
    ],
  },
  {
    id: 'jmm-happens-before',
    track: 'Concurrency & JMM',
    tier: 'Staff L6',
    readTime: '14 min',
    title: 'Java Memory Model, Happens-Before, CAS & False Sharing',
    summary: 'Reason rigorously about CPU reordering, store-load memory barriers, lock-free ABA bugs, and L1 cache-line contention in multi-core Java services.',
    skipNotice: 'Skips basic Thread.start(), Runnable vs Callable, and synchronized syntax.',
    seniorSignal: [
      'Precisely distinguishes atomicity, visibility, and ordering guarantees.',
      'Explains MESI cache-line invalidation behind volatile and why LongAdder beats AtomicLong under contention.',
      'Uses StampedLock optimistic reads properly with validate() fallback.',
    ],
    midLevelTrap: 'Saying "volatile makes count++ thread-safe" or "volatile just means read from RAM instead of CPU cache."',
    productionTrap: {
      title: 'AtomicLong hot-counter bottleneck on 32-core machines',
      detail: 'A metrics interceptor increments a single shared AtomicLong on every incoming request. Under 32 cores, CAS loops invalidate the same 64-byte L1 cache line constantly—causing severe throughput collapse where LongAdder improves throughput by 10–30x.',
    },
    coreExplanation: [
      {
        heading: 'Happens-Before Edges You Must Quote Fluently',
        points: [
          'Program Order: actions in the same thread happen-before subsequent actions (as-if-serial).',
          'Monitor Lock: unlock on a monitor happens-before every subsequent lock on the same monitor.',
          'Volatile Rule: a write to a volatile field happens-before every subsequent read of that field—preventing compiler/CPU reordering across the barrier and flushing store buffers.',
          'Transitivity + Safe Publication: final fields assigned cleanly in a constructor (without leaking `this`) are guaranteed visible without extra synchronization.',
        ],
      },
      {
        heading: 'Lock-Free Contention: CAS, ABA & LongAdder',
        points: [
          'Compare-And-Swap (CAS) compiles to lock cmpxchg on x86. Under low contention it beats mutex parking; under heavy contention failed spins burn CPU.',
          'The ABA problem occurs when a value changes A -> B -> A between read and CAS; AtomicStampedReference pairs the reference with a monotonic version stamp.',
          'LongAdder stripes counters across a dynamic Cell[] array padded with @Contended (preventing false sharing across 64-byte cache lines), summing only on read.',
        ],
      },
      {
        heading: 'Choosing the Right Lock Mechanism',
        points: [
          'Read-heavy (95%+ reads) short critical sections: StampedLock.tryOptimisticRead() with validate() avoids writer starvation and cache invalidation on reads.',
          'Blocking I/O inside critical sections: never hold a synchronized monitor on Java 21 virtual threads—use ReentrantLock.',
        ],
      },
    ],
    codeTitle: 'Optimistic Read Pattern with StampedLock',
    codeLanguage: 'java',
    codeSnippet: `public final class PriceSnapshot {
    private final StampedLock lock = new StampedLock();
    private double bid;
    private double ask;

    public void update(double newBid, double newAsk) {
        long stamp = lock.writeLock();
        try {
            this.bid = newBid;
            this.ask = newAsk;
        } finally {
            lock.unlockWrite(stamp);
        }
    }

    public double spread() {
        long stamp = lock.tryOptimisticRead();
        double b = this.bid;
        double a = this.ask;
        if (!lock.validate(stamp)) {
            stamp = lock.readLock(); // Fallback only if concurrent write occurred
            try {
                b = this.bid;
                a = this.ask;
            } finally {
                lock.unlockRead(stamp);
            }
        }
        return a - b;
    }
}`,
    followUps: [
      {
        question: 'Why does Double-Checked Locking break without volatile?',
        answer: 'Object construction executes as allocate memory -> initialize fields -> assign reference. Without volatile, JIT or CPU can reorder steps 2 and 3, allowing another thread to observe a non-null, partially constructed instance.',
      },
      {
        question: 'What is false sharing and how does the JVM prevent it?',
        answer: 'When two independent volatile variables updated by different cores sit on the same 64-byte CPU cache line, every write invalidates the whole line for the other core. Padding fields (or internal @Contended) separates them onto distinct cache lines.',
      },
    ],
  },
  {
    id: 'virtual-threads-async',
    track: 'Concurrency & JMM',
    tier: 'Senior L5',
    readTime: '11 min',
    title: 'Virtual Threads Pinning, CompletableFuture Starvation & Backpressure',
    summary: 'How Project Loom changes Spring Boot throughput economics—and the exact ways teams accidentally crash downstream databases after enabling it.',
    skipNotice: 'Skips ThreadPoolExecutor constructor parameter definitions.',
    seniorSignal: [
      'Distinguishes CPU-bound vs I/O-bound workloads and explains M:N carrier scheduling.',
      'Never pools virtual threads; bounds downstream concurrency with Semaphores instead.',
      'Flags CompletableFuture.supplyAsync() defaulting to ForkJoinPool.commonPool().',
    ],
    midLevelTrap: 'Assuming virtual threads make slow CPU computations faster or blindly enabling them with a fixed 10-connection DB pool and no bulkhead.',
    productionTrap: {
      title: 'Tomcat + Virtual Threads overwhelming a legacy downstream API',
      detail: 'Enabling spring.threads.virtual.enabled=true removes the 200-thread Tomcat ceiling. Suddenly 15,000 concurrent requests hammer a downstream payment vendor that previously saw at most 200 in-flight calls—causing cascading timeouts and retry storms.',
    },
    coreExplanation: [
      {
        heading: 'Carrier Thread Pinning (Pre-Java 24)',
        points: [
          'When a virtual thread hits blocking I/O (socket read, LockSupport.park), the JVM unmounts its stack frame chunk onto the heap, freeing the OS carrier thread.',
          'Pinning occurs if a virtual thread blocks inside a `synchronized` block/method or a native JNI frame—keeping the OS carrier blocked. Run with -Djdk.tracePinnedThreads=short to detect pinning.',
          'Note: Java 24 (JEP 491) fixes synchronized pinning, though JDBC drivers and older libraries still require verification on Java 21 LTS.',
        ],
      },
      {
        heading: 'Backpressure Without Thread Pools',
        points: [
          'Never wrap virtual threads in a fixed-size pool; virtual threads are cheap throwaway tasks—create one per task.',
          'Bound scarce external resources (Redis, DB, third-party HTTP APIs) with explicit Semaphores, HikariCP pool limits, or Resilience4j Bulkheads.',
        ],
      },
      {
        heading: 'CompletableFuture Failure Hygiene',
        points: [
          'Default async calls run on ForkJoinPool.commonPool() (cores - 1 threads). One blocking REST call inside parallelStream() or supplyAsync() starves the entire JVM.',
          'Always pass an explicit Executor, apply orTimeout(), and propagate MDC / OpenTelemetry context explicitly across async hops.',
        ],
      },
    ],
    codeTitle: 'Bounded Fan-Out with Virtual Threads & Semaphore Backpressure',
    codeLanguage: 'java',
    codeSnippet: `// Never pool virtual threads; bound downstream fan-out using a Semaphore
private final Semaphore paymentApiLimit = new Semaphore(50);

public List<Balance> fetchAll(List<String> accountIds) {
    try (var executor = Executors.newVirtualThreadPerTaskExecutor()) {
        List<Future<Balance>> futures = accountIds.stream()
            .map(id -> executor.submit(() -> {
                if (!paymentApiLimit.tryAcquire(2, TimeUnit.SECONDS)) {
                    throw new BulkheadRejectedException("Payment API saturated");
                }
                try {
                    return paymentClient.getBalance(id);
                } finally {
                    paymentApiLimit.release();
                }
            }))
            .toList();

        return futures.stream().map(this::awaitQuietly).toList();
    }
}`,
    followUps: [
      {
        question: 'Why are ThreadLocals risky with 100,000+ virtual threads?',
        answer: 'Caching heavy objects (like SimpleDateFormat, byte[] buffers, or DB clients) inside ThreadLocal allocates one copy per virtual thread—exploding heap usage. Use ScopedValue (preview/finalized in newer JDKs) or object pools instead.',
      },
      {
        question: 'When should you still pick WebFlux/Reactive over Virtual Threads?',
        answer: 'When you need true backpressure streaming protocols (RSocket/SSE with demand signaling), zero-copy Netty byte-buffer pipelines at extreme memory density, or existing reactive ecosystem libraries.',
      },
    ],
  },
  {
    id: 'db-indexing-hikari',
    track: 'Microservices & Data',
    tier: 'Senior L5',
    readTime: '13 min',
    title: 'B+Tree Indexing, MVCC Isolation & HikariCP Pool Sizing Math',
    summary: 'Most "Java performance bottlenecks" are bad composite indexes, hidden table scans, write skew under MVCC, or wildly oversized connection pools.',
    skipNotice: 'Skips SELECT/JOIN syntax and 1NF/2NF normalization basics.',
    seniorSignal: [
      'Designs composite indexes using Equality-First, Range-Last + Covering columns.',
      'Explains why 100 HikariCP connections per pod actually slows PostgreSQL down.',
      'Catches Write Skew and Phantom Read bugs under REPEATABLE READ.',
    ],
    midLevelTrap: 'Assuming "more DB connections = higher throughput" or blindly indexing every column in the WHERE clause.',
    productionTrap: {
      title: 'Oversized HikariCP pool crashing Postgres during traffic spikes',
      detail: '20 microservice replicas each configured with maximum-pool-size=50 push 1,000 active connections onto a 16-core PostgreSQL primary. Context switching, lock contention, and memory bloat spike query latency 8x—causing cascading timeouts across every service.',
    },
    coreExplanation: [
      {
        heading: 'Composite Index & Primary Key Internals',
        points: [
          'Order composite index columns by Equality (=) first, then Sort/Range (>, <, BETWEEN). A range predicate stops index-key narrowing for trailing columns.',
          'Covering indexes (INCLUDE (...) in Postgres) satisfy queries via Index-Only Scans without random heap-page lookups.',
          'Random UUIDv4 primary keys scatter inserts across B+Tree leaf pages, causing constant page splits and buffer-pool churn. Prefer sequential time-ordered IDs (UUIDv7, ULID, Snowflake).',
        ],
      },
      {
        heading: 'HikariCP Sizing Formula (Queueing Theory)',
        points: [
          'Rule of thumb from PostgreSQL / HikariCP benchmarks: connections ≈ (core_count * 2) + effective_spindle_count.',
          'A 16-core SSD DB typically peaks around 32–40 *total* active connections across all app replicas combined—not per pod. Use PgBouncer / connection multiplexing when running 50+ stateless pods.',
        ],
      },
      {
        heading: 'MVCC Isolation & Locking Traps',
        points: [
          'PostgreSQL MVCC keeps old row versions (dead tuples) until VACUUM cleans them. Long-running idle transactions block vacuuming and bloat tables drastically.',
          'For concurrent balance/inventory updates, READ COMMITTED loses updates if you read-modify-write in Java. Use atomic SQL UPDATE ... WHERE balance >= :amt, optimistic @Version, or SELECT ... FOR UPDATE.',
        ],
      },
    ],
    codeTitle: 'Atomic Conditional Update + Optimal Covering Index (PostgreSQL)',
    codeLanguage: 'sql',
    codeSnippet: `-- Equality first (tenant_id, status), range/sort last (created_at DESC), covering payload
CREATE INDEX CONCURRENTLY idx_orders_lookup
  ON orders (tenant_id, status, created_at DESC)
  INCLUDE (total_cents, currency);

-- Prevent lost updates without holding a pessimistic lock over external HTTP calls
UPDATE inventory
   SET available = available - :qty,
       version   = version + 1
 WHERE sku_id = :skuId
   AND available >= :qty;
-- Check affected row count == 1; otherwise return 409 Conflict`,
    followUps: [
      {
        question: 'Why use CREATE INDEX CONCURRENTLY in production?',
        answer: 'Standard CREATE INDEX takes a SHARE lock that blocks all INSERT/UPDATE/DELETE writes until the index build finishes. CONCURRENTLY avoids write downtime at the cost of extra build time and memory.',
      },
      {
        question: 'How do you fix HikariCP leak warnings in Spring Boot?',
        answer: 'Enable spring.datasource.hikari.leak-detection-threshold=3000 in staging/canary. The logged stack trace points directly to the method holding a connection across slow HTTP calls, unclosed streams, or long batch loops.',
      },
    ],
  },
  {
    id: 'spring-internals-proxies',
    track: 'Spring Boot Internals',
    tier: 'Senior L5',
    readTime: '12 min',
    title: 'Spring Bean Lifecycle, AOP Proxy Weaving & Auto-Configuration',
    summary: 'How Spring actually instantiates, wraps, and wires beans at boot—plus what breaks when JDK Dynamic Proxies and CGLIB intercept your code.',
    skipNotice: 'Skips @Component vs @Service vs @Repository textbook definitions.',
    seniorSignal: [
      'Traces Instantiation -> Populate Properties -> BeanPostProcessor -> Proxy Wrapping cleanly.',
      'Explains why private/final methods and self-invocation silently bypass @Transactional, @Cacheable, and @Async.',
      'Articulates how AutoConfiguration.imports + @ConditionalOnMissingBean power custom Starters.',
    ],
    midLevelTrap: 'Saying "@Transactional works by wrapping the SQL inside your method automatically" without mentioning dynamic proxies.',
    productionTrap: {
      title: 'Internal method call silently skipping @Async and @Transactional',
      detail: 'OrderService.placeOrder() calls this.chargePayment() directly. Because `this` references the raw target instance instead of the Spring CGLIB proxy, the transaction boundary and retry interceptor never execute—causing partial writes in production.',
    },
    coreExplanation: [
      {
        heading: 'Where Proxies Are Actually Born',
        points: [
          'AbstractAutoProxyCreator (a SmartInstantiationAwareBeanPostProcessor) inspects beans after property population and returns a proxy wrapping the target bean if any advisor/aspect matches.',
          'Spring Boot 2+ defaults to CGLIB (subclassing the target class) even when interfaces exist (`spring.aop.proxy-target-class=true`). Thus `final` classes/methods cannot be proxied and silently skip advice.',
        ],
      },
      {
        heading: 'Circular Dependencies & Three-Level Cache',
        points: [
          'Spring resolves setter/field singleton cycles via singletonObjects (L1), earlySingletonObjects (L2), and singletonFactories (L3 ObjectFactory lambdas for early proxy exposure).',
          'Constructor injection cycles fail fast at boot because no object reference exists yet—which is why constructor injection is preferred for clean architecture and immutability.',
        ],
      },
      {
        heading: 'Spring Boot Auto-Configuration Evaluation',
        points: [
          'Boot 3 reads META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports.',
          'Back-off behavior relies on @ConditionalOnClass, @ConditionalOnProperty, and @ConditionalOnMissingBean evaluated *after* user @Configuration beans register—allowing apps to override any default cleanly.',
        ],
      },
    ],
    codeTitle: 'Correct Boundary Separation (Avoiding Self-Invocation Bypass)',
    codeLanguage: 'java',
    codeSnippet: `@Service
public class OrderOrchestrator {
    private final PaymentTxService paymentTxService; // Separate bean -> calls pass through proxy

    public OrderOrchestrator(PaymentTxService paymentTxService) {
        this.paymentTxService = paymentTxService;
    }

    // No @Transactional here: keep external HTTP calls OUTSIDE DB transactions!
    public OrderResult placeOrder(OrderRequest req) {
        PaymentCharge charge = gatewayClient.authorize(req); // Slow network I/O
        return paymentTxService.persistAuthorizedOrder(req, charge); // Fast DB TX
    }
}

@Service
public class PaymentTxService {
    @Transactional(timeout = 3)
    public OrderResult persistAuthorizedOrder(OrderRequest req, PaymentCharge charge) {
        // Guaranteed proxy interception, short lock duration, clean rollback on runtime error
        return orderRepo.saveOrderAndOutbox(req, charge);
    }
}`,
    followUps: [
      {
        question: 'Why does @Transactional fail to roll back on IOException?',
        answer: 'By default Spring only rolls back on unchecked exceptions (RuntimeException and Error). Checked exceptions commit unless you explicitly specify rollbackFor = Exception.class.',
      },
      {
        question: 'What is the difference between BeanFactoryPostProcessor and BeanPostProcessor?',
        answer: 'BeanFactoryPostProcessor modifies BeanDefinition metadata *before* any bean is instantiated (e.g., resolving ${} placeholders). BeanPostProcessor wraps or mutates actual bean *instances* during initialization (e.g., AOP proxies).',
      },
    ],
  },
  {
    id: 'spring-transactions-jpa',
    track: 'Spring Boot Internals',
    tier: 'Senior L5',
    readTime: '13 min',
    title: 'Transaction Propagation Exhaustion, JPA N+1 & Open-Session-in-View',
    summary: 'Eliminate the silent database outages caused by REQUIRES_NEW deadlocks, Hibernate lazy-loading storms, and dirty-checking surprises.',
    skipNotice: 'Skips basic CrudRepository method naming conventions.',
    seniorSignal: [
      'Predicts exact connection count required when REQUIRES_NEW runs inside an outer REQUIRED transaction.',
      'Turns off spring.jpa.open-in-view=false explicitly and designs projection/fetch-graph queries.',
      'Prevents holding DB connections across Kafka sends or external REST calls.',
    ],
    midLevelTrap: 'Leaving spring.jpa.open-in-view=true in production because "it fixed my LazyInitializationException."',
    productionTrap: {
      title: 'REQUIRES_NEW self-deadlock on a 10-connection pool',
      detail: '10 concurrent requests enter an outer @Transactional method, occupying all 10 HikariCP connections. Each calls an audit logger annotated @Transactional(propagation = REQUIRES_NEW), which tries to borrow a *second* connection while holding the first. Every thread hangs until connection-timeout (30s) causes a total outage.',
    },
    coreExplanation: [
      {
        heading: 'Propagation Traps Beyond Definitions',
        points: [
          'REQUIRES_NEW suspends the outer physical transaction and acquires a brand-new DB connection. Under load, pool size must exceed 2x concurrent threads—or better, decouple audit logging via an async queue/outbox.',
          'NESTED uses JDBC savepoints on the *same* connection (supported by DataSourceTransactionManager, not standard JPA/Hibernate dialect directly).',
        ],
      },
      {
        heading: 'Why Open-Session-in-View (OSIV) Kills Scale',
        points: [
          'OSIV binds the Hibernate Session and JDBC connection to the entire HTTP request lifecycle—holding a scarce DB connection open during JSON serialization and slow client writes.',
          'Disable it (spring.jpa.open-in-view=false) and fetch exact graphs via JOIN FETCH, @EntityGraph, or read-only DTO/interface projections.',
        ],
      },
      {
        heading: 'N+1 & Pagination Pitfall in Hibernate',
        points: [
          'Never combine JOIN FETCH on a `@OneToMany` collection with `Pageable`! Hibernate cannot paginate deduplicated parent rows cleanly in SQL, logs HHH90003004, and loads the *entire* table into JVM heap to slice in memory.',
          'Fix: query paginated parent IDs first, then fetch children with `WHERE parent_id IN (:ids)`.',
        ],
      },
    ],
    codeTitle: 'Safe Two-Step Paginated Fetch + Read-Only Optimization',
    codeLanguage: 'java',
    codeSnippet: `@Transactional(readOnly = true) // Skips dirty-checking snapshots & routes to read replica
public Page<OrderSummaryDto> listOrders(UUID tenantId, Pageable pageable) {
    // Step 1: SQL LIMIT/OFFSET solely on parent IDs (zero memory explosion)
    Page<UUID> idPage = orderRepo.findIdsByTenant(tenantId, pageable);
    if (idPage.isEmpty()) {
        return Page.empty(pageable);
    }

    // Step 2: Hydrate full graph cleanly in ONE query
    Map<UUID, Order> orders = orderRepo.findAllWithItemsByIdIn(idPage.getContent())
        .stream().collect(Collectors.toMap(Order::getId, Function.identity()));

    List<OrderSummaryDto> content = idPage.getContent().stream()
        .map(id -> OrderSummaryDto.from(orders.get(id)))
        .toList();

    return new PageImpl<>(content, pageable, idPage.getTotalElements());
}`,
    followUps: [
      {
        question: 'What does @Transactional(readOnly = true) actually save?',
        answer: 'It sets Hibernate FlushMode.MANUAL, skips storing entity snapshot copies for dirty-checking (cutting memory/CPU on large reads), and lets routing datasources send queries to read replicas.',
      },
      {
        question: 'How do you handle OptimisticLockException cleanly for concurrent edits?',
        answer: 'Add a @Version column on the aggregate root. Catch OptimisticLockException outside the transaction boundary and either retry with fresh state (bounded attempts + jitter) or return HTTP 409 Conflict.',
      },
    ],
  },
  {
    id: 'spring-security-chain',
    track: 'Spring Boot Internals',
    tier: 'Senior L5',
    readTime: '9 min',
    title: 'Spring Security FilterChain, OAuth2 JWT & Zero-Trust Microservices',
    summary: 'How requests traverse servlet filters before reaching a controller, where auth performance bottlenecks hide, and how to handle stateless JWT revocation.',
    skipNotice: 'Skips basic BCrypt hashing and HTTP Basic Auth setup.',
    seniorSignal: [
      'Draws DelegatingFilterProxy -> FilterChainProxy -> SecurityFilterChain -> DispatcherServlet order.',
      'Solves JWT revocation cleanly using short TTL access tokens + rotating refresh tokens or bloom/Redis deny-lists.',
      'Enforces authorization at the resource/tenant boundary (preventing IDOR/BOLA).',
    ],
    midLevelTrap: 'Storing raw JWTs in Redis to check on *every* request (re-introducing stateful session overhead without explaining the trade-off).',
    productionTrap: {
      title: 'Registering a custom OncePerRequestFilter with @Component',
      detail: 'Annotating a custom JWT filter with @Component *and* adding it to SecurityFilterChain registers it twice: once inside Spring Security and once in the outer Tomcat Servlet container—running auth twice and bypassing security error handling.',
    },
    coreExplanation: [
      {
        heading: 'Exact Filter Order & Error Handling',
        points: [
          'Servlet container invokes DelegatingFilterProxy, which bridges into the Spring-managed FilterChainProxy selecting a matching SecurityFilterChain.',
          'Exceptions thrown inside security filters never reach @RestControllerAdvice! Customize AuthenticationEntryPoint (401) and AccessDeniedHandler (403) explicitly.',
        ],
      },
      {
        heading: 'Revocation & Key Rotation Trade-Offs',
        points: [
          'Issue short-lived RS256/ES256 access JWTs (5–15 min) verified locally via cached JWKS public keys (kid header for zero-downtime key rotation).',
          'For immediate logout/ban, check a compact Redis revocation key set (`jti` or `user_id:password_changed_at`) only for sensitive mutations or use short TTLs + revocable opaque refresh tokens.',
        ],
      },
      {
        heading: 'Service-to-Service Auth (East-West Traffic)',
        points: [
          'Combine mTLS (via service mesh / Istio / Envoy) for workload identity with OAuth2 Client Credentials or propagated user-scoped JWTs so internal compromises cannot spoof arbitrary tenants.',
        ],
      },
    ],
    codeTitle: 'Spring Security 6 Stateless JWT Resource Server Configuration',
    codeLanguage: 'java',
    codeSnippet: `@Configuration
@EnableMethodSecurity
public class SecurityConfig {
    @Bean
    SecurityFilterChain apiChain(HttpSecurity http) throws Exception {
        return http
            .csrf(AbstractHttpConfigurer::disable) // Safe only for pure non-cookie bearer APIs
            .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/actuator/health/**").permitAll()
                .requestMatchers("/api/v1/admin/**").hasRole("ADMIN")
                .anyRequest().authenticated())
            .oauth2ResourceServer(oauth -> oauth
                .jwt(jwt -> jwt.jwtAuthenticationConverter(tenantRoleConverter())))
            .exceptionHandling(ex -> ex
                .authenticationEntryPoint(jsonProblem401EntryPoint())
                .accessDeniedHandler(jsonProblem403Handler()))
            .build();
    }
}`,
    followUps: [
      {
        question: 'When is disabling CSRF unsafe even on a REST API?',
        answer: 'If authentication credentials travel automatically via browser Cookies (including HttpOnly session or JWT cookies), browsers attach them on cross-site requests. CSRF protection (SameSite=Lax/Strict + token) is still mandatory for cookie-based auth.',
      },
      {
        question: 'How do you rotate JWT signing keys without logging out active users?',
        answer: 'Publish both old and new public keys at the JWKS endpoint keyed by `kid`. Sign new tokens with the new private key, wait > max access token TTL, then retire the old public key.',
      },
    ],
  },
  {
    id: 'kafka-internals',
    track: 'Microservices & Data',
    tier: 'Staff L6',
    readTime: '14 min',
    title: 'Kafka Rebalance Storms, Durability Guarantees & Non-Blocking Retries',
    summary: 'Everything senior interviewers probe about Kafka under real failure: ISR loss, CooperativeStickyAssignor, poison-pill partitioning, and idempotent consumers.',
    skipNotice: 'Skips basic Topic / Producer / Consumer definitions.',
    seniorSignal: [
      'Links acks=all + min.insync.replicas=2 + unclean.leader.election=false to zero acknowledged data loss.',
      'Diagnoses stop-the-world consumer rebalance storms from max.poll.interval.ms violations.',
      'Designs non-blocking exponential retry topics + DLT instead of sleeping inside the consumer thread.',
    ],
    midLevelTrap: 'Saying "Kafka guarantees exactly-once delivery everywhere automatically" or setting acks=all alone without min.insync.replicas.',
    productionTrap: {
      title: 'Thread.sleep() retry blocking an entire Kafka partition',
      detail: 'A consumer hits a downstream 503 error and retries with Thread.sleep(10s) inside @KafkaListener. It exceeds max.poll.interval.ms (5 min), gets evicted, triggers a group rebalance storm, and redelivers the same poison message infinitely to every healthy pod.',
    },
    coreExplanation: [
      {
        heading: 'Durability & Ordering Math',
        points: [
          'acks=all alone only waits for the *current* In-Sync Replicas (ISR). If only the leader is in ISR, data is still lost on leader crash. Pair acks=all with replication.factor=3, min.insync.replicas=2, and unclean.leader.election.enable=false.',
          'Ordering exists strictly *within a single partition*. Choose a stable business key (e.g., orderId or accountId), and monitor skewed/hot keys causing uneven consumer lag.',
        ],
      },
      {
        heading: 'Stopping Rebalance Storms',
        points: [
          'Use CooperativeStickyAssignor so adding/removing a pod only reassigns affected partitions incrementally—eliminating stop-the-world pauses across 100+ consumers.',
          'Tune max.poll.records down if each message performs heavy I/O, and enable static group membership (group.instance.id) for rolling Kubernetes deployments so brief restarts skip rebalancing.',
        ],
      },
      {
        heading: 'At-Least-Once + Idempotency Beats Fragile EOS',
        points: [
          'Kafka Transactions (EOS) only span Kafka -> Kafka cleanly; once a consumer writes to PostgreSQL or calls Stripe, dual-writes reappear.',
          'Industry standard: design at-least-once consumers that deduplicate via a unique eventId / idempotency table inside the same DB transaction as business state changes.',
        ],
      },
    ],
    codeTitle: 'Spring Kafka Non-Blocking Exponential Retry & DLT Pattern',
    codeLanguage: 'java',
    codeSnippet: `@RetryableTopic(
    attempts = "4",
    backoff = @Backoff(delay = 2000, multiplier = 3.0, maxDelay = 30000),
    topicSuffixingStrategy = TopicSuffixingStrategy.SUFFIX_WITH_INDEX_VALUE,
    dltStrategy = DltStrategy.FAIL_ON_ERROR,
    exclude = { DeserializationException.class, InvalidPayloadException.class }
)
@KafkaListener(topics = "payment.events", groupId = "ledger-writer")
public void onPaymentEvent(PaymentEvent event, @Header(KafkaHeaders.RECEIVED_KEY) String key) {
    // Atomic idempotency check + ledger write inside one local DB transaction
    ledgerService.applyIfAbsent(event);
}

@DltHandler
public void onDeadLetter(PaymentEvent event, @Header(KafkaHeaders.EXCEPTION_MESSAGE) String error) {
    alertService.recordPoisonEvent(event.eventId(), error);
}`,
    followUps: [
      {
        question: 'When does consumer lag keep growing even though CPU is low?',
        answer: 'Typical causes: max consumers already equal partition count (extra pods sit idle!), downstream DB/API lock contention, synchronous I/O per record with small batching, or a single hot partition key.',
      },
      {
        question: 'What happens with enable.idempotence=true on the Kafka producer?',
        answer: 'The broker assigns a Producer ID (PID) and tracks sequence numbers per partition, deduplicating broker-side retries caused by dropped ACKs so network blips do not create duplicate log records.',
      },
    ],
  },
  {
    id: 'microservices-saga-outbox',
    track: 'Microservices & Data',
    tier: 'Staff L6',
    readTime: '14 min',
    title: 'Dual-Write Problem, Transactional Outbox (CDC) & Saga Pattern',
    summary: 'How high-reliability microservices maintain eventual consistency across autonomous databases without fragile 2PC distributed locks.',
    skipNotice: 'Skips monolith vs microservices pros/cons lists.',
    seniorSignal: [
      'Instantly catches dual-writes (saving to DB then calling kafkaTemplate.send()).',
      'Explains Outbox + Debezium CDC tailing the DB WAL/Binlog cleanly.',
      'Designs Saga pivot transactions and idempotent compensating actions for out-of-order events.',
    ],
    midLevelTrap: 'Proposing "wrap DB save and Kafka publish in @Transactional" or suggesting XA/2PC across internet-facing microservices.',
    productionTrap: {
      title: 'Phantom paid orders after DB commit succeeded but Kafka timed out',
      detail: 'PaymentService updates order status to PAID in Postgres, then calls kafkaTemplate.send(). A 200ms network blip fails the send; Fulfillment never hears about the order, or conversely, send succeeds right before DB rollback—emitting a fake PAID event.',
    },
    coreExplanation: [
      {
        heading: 'Transactional Outbox + Debezium CDC',
        points: [
          'Persist the domain entity mutation AND an outbox row (`event_id`, `aggregate_type`, `aggregate_id`, `payload`, `created_at`) inside the exact same local ACID transaction.',
          'A Change Data Capture connector (Debezium reading PostgreSQL WAL or MySQL Binlog) streams committed outbox rows to Kafka reliably with near-zero polling load on the DB.',
          'Outbox rows can be purged on a scheduled partition drop or retained briefly for audit/replay.',
        ],
      },
      {
        heading: 'Saga: Choreography vs Orchestration',
        points: [
          'Choreography (events trigger next service) fits 2–3 simple hops with low coupling, but quickly becomes impossible to debug when 6+ services participate.',
          'Orchestration (central coordinator / state machine such as Temporal or Spring StateMachine) makes workflow state, timeouts, and compensation ordering explicit and observable.',
        ],
      },
      {
        heading: 'Compensations Must Be Idempotent & Commutative',
        points: [
          'Because network retries can reorder events, a CancelReservation message may arrive *before* CreateReservation. Store a tombstone/cancelled state so the delayed create becomes a safe no-op.',
        ],
      },
    ],
    codeTitle: 'Atomic Outbox Persistence in Spring Boot',
    codeLanguage: 'java',
    codeSnippet: `@Transactional
public Order markPaid(UUID orderId, PaymentConfirmed payment) {
    Order order = orderRepo.findByIdForUpdate(orderId).orElseThrow();
    if (order.isPaid()) {
        return order; // Idempotent guard
    }

    order.markPaid(payment.providerRef());
    orderRepo.save(order);

    // Written atomically in the same ACID commit; Debezium tails WAL -> Kafka topic
    outboxRepo.save(OutboxEvent.of(
        "order",
        order.getId().toString(),
        "OrderPaid.v1",
        serializer.toJson(new OrderPaidPayload(order.getId(), payment.amountCents()))
    ));
    return order;
}`,
    followUps: [
      {
        question: 'Why not just use Two-Phase Commit (2PC / XA)?',
        answer: '2PC holds database locks across network round trips, blocks all participants if the coordinator crashes, scales poorly with microservice latency, and is unsupported by Kafka/most SaaS APIs.',
      },
      {
        question: 'How does Debezium avoid duplicate events after a connector restart?',
        answer: 'It provides at-least-once delivery by checkpointing WAL LSN offsets in Kafka Connect. Consumers MUST still deduplicate by `event_id` (derived from the outbox row PK).',
      },
    ],
  },
  {
    id: 'resilience-distributed-locks',
    track: 'Microservices & Data',
    tier: 'Senior L5',
    readTime: '11 min',
    title: 'Resilience4j Bulkheads, Retry Storms & Fencing Tokens vs Redlock',
    summary: 'Prevent localized downstream slowness from cascading into a full platform outage—and learn why naive Redis TTL locks break under GC pauses.',
    skipNotice: 'Skips basic HTTP timeout definitions.',
    seniorSignal: [
      'Always pairs retries with exponential backoff + jitter + retry budgets.',
      'Separates fail-fast Circuit Breakers from resource-isolating Bulkheads.',
      'Explains why distributed locks need monotonic Fencing Tokens validated by the storage layer.',
    ],
    midLevelTrap: 'Configuring 3 retries on every microservice hop (Service A -> B -> C -> D = 4^3 = 64x amplification during an outage!).',
    productionTrap: {
      title: 'Split-brain duplicate payout under a 3-second JVM GC pause',
      detail: 'Worker A acquires a Redis SETNX lock with a 5s TTL, then hits a 6s STW pause right before writing to Postgres. The lock expires, Worker B acquires it and commits payout #1. Worker A wakes up thinking it still owns the lock and commits payout #2.',
    },
    coreExplanation: [
      {
        heading: 'Circuit Breaker & Bulkhead Ordering (Resilience4j)',
        points: [
          'Default Resilience4j aspect ordering matters: TimeLimiter -> CircuitBreaker -> RateLimiter -> Bulkhead -> Retry (or outer Retry wrapping CircuitBreaker carefully depending on whether retries should count toward open thresholds).',
          'Thread-pool / Semaphore Bulkheads prevent one slow PDF-generation endpoint from exhausting every request worker serving checkout.',
          'Never retry non-idempotent POST requests unless an Idempotency-Key header is enforced server-side.',
        ],
      },
      {
        heading: 'Retry Amplification & Jitter',
        points: [
          'Retrying at every layer multiplies load exponentially during partial brownouts. Retry strictly at one boundary (usually the edge caller closest to the source of truth), cap retries with a Retry Budget (e.g., max 10% extra traffic), and add Full Jitter to avoid thundering herds.',
        ],
      },
      {
        heading: 'Why Fencing Tokens Matter (Martin Kleppmann Critique)',
        points: [
          'Redis locks guarantee liveness/mutual exclusion only if clocks and process pauses stay bounded. For strict correctness (payments, leader writes), issue a monotonically increasing fencing token (e.g., from ZooKeeper/etcd/Postgres sequence) and reject stale tokens at the destination DB (`WHERE last_token < :token`).',
        ],
      },
    ],
    codeTitle: 'Resilience4j Safe Configuration (application.yml)',
    codeLanguage: 'yaml',
    codeSnippet: `resilience4j:
  circuitbreaker:
    instances:
      inventoryClient:
        slidingWindowType: TIME_BASED
        slidingWindowSize: 30
        minimumNumberOfCalls: 20
        failureRateThreshold: 50
        slowCallDurationThreshold: 800ms
        slowCallRateThreshold: 60
        waitDurationInOpenState: 15s
        permittedNumberOfCallsInHalfOpenState: 5
  retry:
    instances:
      inventoryClient:
        maxAttempts: 2 # Keep low; multiply cautiously across hops
        waitDuration: 150ms
        enableExponentialBackoff: true
        exponentialBackoffMultiplier: 2
        enableRandomizedWait: true # Full jitter avoids thundering herd
        retryExceptions:
          - java.io.IOException
          - java.util.concurrent.TimeoutException`,
    followUps: [
      {
        question: 'When should a Circuit Breaker fail-open vs fail-closed?',
        answer: 'Fail-open for non-critical enrichments (recommendations, analytics, soft rate limits where uptime beats strictness). Fail-closed for authorization checks, fraud screening, and financial debits where incorrect approval creates severe risk.',
      },
      {
        question: 'What is the difference between Retry and Hedged Requests?',
        answer: 'Retries fire after a request fails or times out. Hedged requests fire a speculative duplicate to a replica if the first call exceeds p95 latency—cutting tail latency on idempotent reads at the cost of small extra load.',
      },
    ],
  },
];

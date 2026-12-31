import { QuestionBankItem } from '../types';

export const QUESTION_BANK: QuestionBankItem[] = [
  /* ===================== LLD & DESIGN PATTERNS ===================== */
  {
    id: 'qb-lld-solid',
    category: 'LLD & Patterns',
    priority: 'Must-Know',
    question: 'Explain SOLID principles using a real Spring Boot microservice example (not Shape/Animal).',
    hint: 'Map each letter directly to a payment or notification service class you have written.',
    answer:
      'SRP: OrderValidator validates, OrderRepo persists, OrderNotifier alerts. OCP: Add a new PaymentGateway (UPI/Stripe) by implementing an interface instead of editing a giant if/else switch. LSP: Every Cache implementation obeys get/put contracts without throwing unexpected UnsupportedOperationException. ISP: Split FatUserRepo into ReadUserRepo and AdminUserRepo. DIP: OrderService depends on PaymentPort interface, injected via Spring constructor DI.',
    followUpTip: 'Interviewers love hearing where you intentionally bent a principle (e.g., avoiding 5 premature interfaces for a single implementation).',
  },
  {
    id: 'qb-lld-singleton',
    category: 'LLD & Patterns',
    priority: 'Must-Know',
    question: 'What is the cleanest, reflection-safe, serialization-safe way to implement a Singleton in Java?',
    hint: 'Compare Double-Checked Locking vs Bill Pugh static inner class vs Enum.',
    answer:
      'An `enum` Singleton (`enum Config { INSTANCE; }`) is guaranteed by the JVM to be thread-safe, immune to reflection attacks, and safe across serialization automatically. If you need lazy inheritance or Spring-managed lifecycle, prefer Spring’s default singleton bean scope or the Bill Pugh static holder class.',
    followUpTip: 'Mention why classic Double-Checked Locking breaks without `volatile` (reordered constructor initialization).',
    codeTitle: 'Enum Singleton vs Bill Pugh Holder',
    code: `public enum IdGenerator {
    INSTANCE;
    private final AtomicLong seq = new AtomicLong(1);
    public long nextId() { return seq.getAndIncrement(); }
}

// Alternative lazy holder (no synchronized overhead)
public final class LazyClient {
    private LazyClient() {}
    private static class Holder { static final LazyClient INSTANCE = new LazyClient(); }
    public static LazyClient getInstance() { return Holder.INSTANCE; }
}`,
  },
  {
    id: 'qb-lld-strategy-factory',
    category: 'LLD & Patterns',
    priority: 'Must-Know',
    question: 'How do you eliminate a messy 200-line if/else payment or discount block cleanly in Spring Boot?',
    hint: 'Combine Strategy Pattern with Spring Map injection (`Map<String, PaymentStrategy>`).',
    answer:
      'Define a `PaymentStrategy` interface with one implementation per provider (`@Service("STRIPE")`, `@Service("UPI")`). Inject `List<PaymentStrategy>` or `Map<String, PaymentStrategy>` directly into your service via constructor DI—Spring auto-registers all beans! Adding a new payment method never modifies existing code (Open-Closed Principle).',
    followUpTip: 'Also handle unknown strategy keys cleanly with a typed 400 exception instead of a NullPointerException.',
    codeTitle: 'Zero-if/else Strategy Dispatch in Spring Boot',
    code: `public interface PaymentStrategy {
    String type();
    PaymentResult charge(BigDecimal amount);
}

@Service
public class PaymentRouter {
    private final Map<String, PaymentStrategy> strategies;

    public PaymentRouter(List<PaymentStrategy> beans) {
        this.strategies = beans.stream()
            .collect(Collectors.toUnmodifiableMap(PaymentStrategy::type, Function.identity()));
    }

    public PaymentResult pay(String method, BigDecimal amount) {
        PaymentStrategy s = Optional.ofNullable(strategies.get(method))
            .orElseThrow(() -> new IllegalArgumentException("Unsupported: " + method));
        return s.charge(amount);
    }
}`,
  },
  {
    id: 'qb-lld-parking-lot',
    category: 'LLD & Patterns',
    priority: 'Senior',
    question: 'Design a Parking Lot (LLD / Machine Coding). How do you structure classes for extensibility and concurrency?',
    hint: 'Separate Vehicles, Spots, Floors, SpotAllocationStrategy, PricingStrategy, and Ticket.',
    answer:
      'Keep domain entities clean: `ParkingLot -> List<Floor> -> List<ParkingSpot>` (sized SMALL/MEDIUM/LARGE), `Ticket` (entryTime, spotId, plate), `SpotAllocationStrategy` (NearestSpot, EvFirst), and `PricingStrategy` (Hourly, WeekendSurge). Guard spot assignment with a per-floor or per-spot lock (`ReentrantLock` / DB conditional `UPDATE spots SET occupied=true WHERE id=? AND occupied=false`) so two entry gates never double-assign the same spot.',
    followUpTip: 'Start with core happy path (park/unpark/fee), then layer EV chargers and multiple entry gates cleanly.',
  },
  {
    id: 'qb-lld-splitwise',
    category: 'LLD & Patterns',
    priority: 'Senior',
    question: 'Design Splitwise (LLD). How do you model splits and simplify group debts to minimum transactions?',
    hint: 'Use Strategy for Equal/Exact/Percentage splits + Min/Max heaps for debt settlement.',
    answer:
      'Validate every split via `SplitStrategy` (`EqualSplit`, `ExactSplit`, `PercentSplit`) so total shares always equal the expense amount (use `BigDecimal` or integer cents!). Maintain a net balance map per user (`positive = owed`, `negative = owes`). To minimize settlement transfers: put creditors into a Max-Heap and debtors into a Min-Heap, greedily settle `min(|debtor|, creditor)` until both heaps empty.',
    followUpTip: 'Explicitly mention rounding remainders on $100 split 3 ways ($33.34, $33.33, $33.33).',
  },
  {
    id: 'qb-lld-elevator',
    category: 'LLD & Patterns',
    priority: 'Staff',
    question: 'Design an Elevator System (LLD). Which scheduling algorithm prevents starvation cleanly?',
    hint: 'Compare FIFO vs LOOK (SCAN without going to unused top/bottom floors).',
    answer:
      'Model `ElevatorController`, `ElevatorCar` (state: IDLE/MOVING/MAINTENANCE, direction UP/DOWN), `FloorPanel`, and `ElevatorDispatchStrategy`. Use the **LOOK algorithm**: keep two sorted queues (TreeSet/PriorityQueue)—min-heap for UP stops above current floor, max-heap for DOWN stops below current floor. Reverse direction only when the active queue empties. Avoids starvation and unnecessary empty floor travel.',
    followUpTip: 'Discuss weight-limit overload handling and VIP/emergency override state cleanly.',
  },
  {
    id: 'qb-lld-observer-builder',
    category: 'LLD & Patterns',
    priority: 'Must-Know',
    question: 'When would you pick Builder vs Decorator vs Observer patterns in Java backend code?',
    hint: 'Match each pattern to a JDK or Spring class you already use daily.',
    answer:
      'Builder: constructing immutable objects with many optional fields (e.g., `StringBuilder`, `ResponseEntity.ok()`, HTTP request builders). Decorator: layering behavior dynamically without subclass explosion (e.g., `BufferedInputStream(new FileInputStream(...))`, Spring caching/logging wrappers). Observer: decoupling publishers from multiple independent listeners (e.g., Spring `ApplicationEventPublisher` + `@TransactionalEventListener(phase = AFTER_COMMIT)`).',
    followUpTip: 'Mention `@TransactionalEventListener(AFTER_COMMIT)`—great bonus signal in Spring Boot interviews!',
  },

  /* ===================== STREAMS & JAVA 21 ===================== */
  {
    id: 'qb-st-second-salary',
    category: 'Streams & Java 21',
    priority: 'Must-Know',
    question: 'Using Java Streams, find the 2nd highest salary *per department* (handling ties cleanly).',
    hint: 'Group by dept, extract distinct salaries sorted descending, skip(1), findFirst().',
    answer:
      'Always deduplicate salaries (`distinct()`) before calling `skip(1)` so two top earners making $200K don’t return $200K as the 2nd highest!',
    followUpTip: 'Clarify whether you want the salary value OR all employees earning that salary.',
    codeTitle: 'Java Stream: 2nd Highest Distinct Salary per Department',
    code: `Map<String, Optional<BigDecimal>> secondHighest = employees.stream()
    .collect(Collectors.groupingBy(
        Employee::dept,
        Collectors.collectingAndThen(
            Collectors.mapping(Employee::salary, Collectors.toList()),
            salaries -> salaries.stream()
                .distinct()
                .sorted(Comparator.reverseOrder())
                .skip(1)
                .findFirst()
        )
    ));`,
  },
  {
    id: 'qb-st-non-repeat',
    category: 'Streams & Java 21',
    priority: 'Must-Know',
    question: 'Find the first non-repeating character in a String using Java Streams.',
    hint: 'Use `LinkedHashMap::new` as the map factory inside `groupingBy()` so insertion order is preserved!',
    answer:
      'Default `Collectors.groupingBy` uses a `HashMap`, which loses character order! Passing `LinkedHashMap::new` preserves original left-to-right order so the first entry with count == 1 is guaranteed to be correct.',
    followUpTip: 'For ASCII strings in hot paths, mention a simple `int[256]` count array is faster and allocates zero boxed objects.',
    codeTitle: 'First Non-Repeating Character (Order-Preserving)',
    code: `Optional<Character> firstUnique = input.chars()
    .mapToObj(c -> (char) c)
    .collect(Collectors.groupingBy(
        Function.identity(),
        LinkedHashMap::new,
        Collectors.counting()
    ))
    .entrySet().stream()
    .filter(e -> e.getValue() == 1L)
    .map(Map.Entry::getKey)
    .findFirst();`,
  },
  {
    id: 'qb-st-immutable',
    category: 'Streams & Java 21',
    priority: 'Must-Know',
    question: 'How do you write a truly immutable class in Java (even if it contains a `List` or `Date` field)?',
    hint: 'Final class, private final fields, no setters, defensive copy in constructor AND getter!',
    answer:
      'Declare the class `final`, mark all fields `private final`, omit setters, and perform **defensive copies** for every mutable field (both when storing in the constructor AND when returning from getters). Use `List.copyOf()` or `Collections.unmodifiableList(new ArrayList<>(...))`.',
    followUpTip: 'Java 17+ `record` handles final class/fields/equals/hashCode automatically, but you STILL need defensive copying in the compact constructor for mutable lists!',
    codeTitle: 'Immutable Record with Defensive List Copy',
    code: `public record TeamSnapshot(String name, List<String> members) {
    public TeamSnapshot {
        Objects.requireNonNull(name);
        members = List.copyOf(members); // Unmodifiable snapshot copy
    }
}`,
  },
  {
    id: 'qb-st-java21-features',
    category: 'Streams & Java 21',
    priority: 'Senior',
    question: 'What are the most practical Java 17 & Java 21 features you actually use in Spring Boot projects?',
    hint: 'Records, Sealed classes, Pattern Matching switch, Text Blocks, Virtual Threads, Sequenced Collections.',
    answer:
      '1) **Records**: concise immutable DTOs, API payloads, and Spring `@ConfigurationProperties`. 2) **Sealed Classes + Pattern Matching for switch**: exhaustive compile-time state machines (e.g., `sealed interface PaymentState permits Pending, Paid, Failed`) with zero default branch bugs. 3) **Text Blocks**: readable SQL/JSON in tests. 4) **Virtual Threads**: cleaner high-concurrency I/O code. 5) **Sequenced Collections**: `list.getFirst()` / `list.getLast()`.',
    followUpTip: 'Explain that Hibernate `@Entity` classes should NOT be `record`s because JPA requires mutable proxies and no-arg constructors.',
  },
  {
    id: 'qb-st-duplicates-partition',
    category: 'Streams & Java 21',
    priority: 'Must-Know',
    question: 'What is the difference between `groupingBy()` and `partitioningBy()`, and how do you find duplicates in a List?',
    hint: 'partitioningBy always returns a Map<Boolean, List<T>> with both true & false keys present.',
    answer:
      '`partitioningBy(predicate)` splits items into exactly two buckets (`true` and `false`—both keys exist even if one is empty). `groupingBy(classifier)` creates one bucket per distinct key value. To find duplicates in O(n), track a `HashSet` and keep items where `!seen.add(x)`.',
    followUpTip: 'Never call `Collections.frequency(list, x)` inside a stream filter—that secretly turns O(n) into O(n²)!',
    codeTitle: 'O(n) Duplicate Detection',
    code: `Set<Integer> seen = new HashSet<>();
Set<Integer> duplicates = nums.stream()
    .filter(n -> !seen.add(n))
    .collect(Collectors.toSet());`,
  },

  /* ===================== SQL & REDIS CACHING ===================== */
  {
    id: 'qb-sql-window-rank',
    category: 'SQL & Redis',
    priority: 'Must-Know',
    question: 'Write SQL for the 2nd highest salary per department using Window Functions. Explain ROW_NUMBER vs RANK vs DENSE_RANK.',
    hint: 'With ties `[100, 100, 90]`, ROW_NUMBER gives 1,2,3; RANK gives 1,1,3; DENSE_RANK gives 1,1,2.',
    answer:
      'Use `DENSE_RANK() OVER (PARTITION BY dept_id ORDER BY salary DESC)` inside a CTE, then filter `WHERE rnk = 2`. Unlike `RANK()` (which skips 2 after a tie) or `ROW_NUMBER()` (which picks an arbitrary tie winner), `DENSE_RANK()` accurately returns $90K even when two people tie at $100K.',
    followUpTip: 'Also remember `LAG()`/`LEAD()` for comparing consecutive rows (e.g., day-over-day revenue drop).',
    codeTitle: 'PostgreSQL / MySQL 8+: 2nd Highest Salary per Dept',
    code: `WITH ranked AS (
  SELECT dept_id, emp_name, salary,
         DENSE_RANK() OVER (PARTITION BY dept_id ORDER BY salary DESC) AS rnk
  FROM employees
)
SELECT dept_id, emp_name, salary
FROM ranked
WHERE rnk = 2;`,
  },
  {
    id: 'qb-sql-manager-dups',
    category: 'SQL & Redis',
    priority: 'Must-Know',
    question: 'How do you find (a) employees earning more than their manager and (b) duplicate emails in SQL?',
    hint: 'Self-join for manager comparison; GROUP BY + HAVING COUNT(*) > 1 for duplicates.',
    answer:
      'Self-join `employees e JOIN employees m ON e.manager_id = m.id WHERE e.salary > m.salary`. For duplicate emails, `SELECT email, COUNT(*) FROM users GROUP BY email HAVING COUNT(*) > 1`. Note `WHERE` filters *before* grouping while `HAVING` filters *after* grouping.',
    followUpTip: 'To prevent duplicates permanently at scale, always add a `UNIQUE` index—never rely solely on Java pre-checks.',
    codeTitle: 'Self-Join + Duplicate Finder',
    code: `-- Employees out-earning their manager
SELECT e.name, e.salary, m.name AS manager_name
FROM employees e
JOIN employees m ON e.manager_id = m.id
WHERE e.salary > m.salary;

-- Duplicate emails
SELECT email, COUNT(*) AS cnt
FROM users
GROUP BY email
HAVING COUNT(*) > 1;`,
  },
  {
    id: 'qb-sql-delete-where-truncate',
    category: 'SQL & Redis',
    priority: 'Must-Know',
    question: 'DELETE vs TRUNCATE vs DROP — and why does `OFFSET 1000000` pagination get slow?',
    hint: 'Offset forces the DB to scan and throw away 1M rows; use keyset/cursor pagination instead!',
    answer:
      '`DELETE` removes rows one by one (supports `WHERE`, triggers, rollback). `TRUNCATE` quickly drops all table pages (DDL, resets identity, faster). `DROP` removes schema + data entirely. Deep `OFFSET 1000000` slows down because the DB still fetches and discards 1M rows. Fix with **keyset (cursor) pagination**: `WHERE (created_at, id) < (:lastTime, :lastId) ORDER BY created_at DESC, id DESC LIMIT 20`.',
    followUpTip: 'Cursor pagination also avoids skipped/duplicate items when new rows arrive between page clicks.',
  },
  {
    id: 'qb-redis-patterns',
    category: 'SQL & Redis',
    priority: 'Must-Know',
    question: 'Compare Cache-Aside, Write-Through, and Write-Behind (Write-Back) caching strategies.',
    hint: 'Cache-Aside is default for Spring Boot; Write-Behind risks data loss if Redis crashes.',
    answer:
      '**Cache-Aside (Lazy)**: App checks Redis; on miss reads DB, writes to Redis; on update writes DB and **deletes** (invalidates) Redis key. **Write-Through**: App writes to cache, cache synchronously writes to DB (stronger freshness, slower writes). **Write-Behind**: Cache ACKs immediately and flushes asynchronously to DB in batches (blazing writes, risks data loss on crash).',
    followUpTip: 'On updates in Cache-Aside, **delete** the cache key rather than updating it—avoids stale-overwrite races between two concurrent writers.',
  },
  {
    id: 'qb-redis-stampede',
    category: 'SQL & Redis',
    priority: 'Senior',
    question: 'Explain Cache Stampede, Cache Penetration, and Cache Avalanche — and how to prevent each.',
    hint: 'Hot key expiry (Stampede), missing key spam (Penetration), mass expiry at once (Avalanche).',
    answer:
      '**Stampede (Thundering Herd)**: 1 hot key expires and 10K requests slam DB simultaneously -> fix with single-flight/distributed mutex lock on rebuild, or logical expiry + background refresh. **Penetration**: Attackers query nonexistent IDs (`id=-999`), missing cache every time -> fix with **Bloom Filter** or short-TTL negative caching (`"NULL"`). **Avalanche**: 100K keys share exact same TTL and expire at once -> fix by adding **random jitter** (e.g., `TTL + random(0..300s)`).',
    followUpTip: 'Also know Redis eviction policies: `allkeys-lru` / `volatile-lru` / `allkeys-lfu` (vs `noeviction` returning OOM errors!).',
  },
  {
    id: 'qb-redis-structures',
    category: 'SQL & Redis',
    priority: 'Senior',
    question: 'Which Redis data structures would you pick for: Leaderboard, Unique Daily Visitors, Rate Limiter, and OTP Expiry?',
    hint: 'Sorted Set, HyperLogLog, String/Lua or Sorted Set, String with EX TTL.',
    answer:
      '1) **Leaderboard**: `Sorted Set (ZSET)` (`ZINCRBY` / `ZREVRANGE`). 2) **Unique Daily Visitors** (millions of users): `HyperLogLog` (~12KB fixed RAM, <1% error). 3) **Rate Limiter**: `String` / `Hash` updated via atomic **Lua script** (or ZSET for small sliding logs). 4) **OTP / Session Expiry**: `String` with `SET key val EX 300`.',
    followUpTip: 'Never run `KEYS *` in production Redis (blocks the single thread!)—always use cursor-based `SCAN`.',
  },

  /* ===================== CLOUD, K8S & OBSERVABILITY ===================== */
  {
    id: 'qb-k8s-graceful',
    category: 'Cloud & K8s',
    priority: 'Must-Know',
    question: 'What happens during a rolling Kubernetes deploy so in-flight HTTP requests in Spring Boot do NOT return 502s?',
    hint: 'Pair `server.shutdown=graceful` with a `preStop` sleep hook and proper `terminationGracePeriodSeconds`.',
    answer:
      'When Kubernetes terminates a pod, it removes the pod IP from Service endpoints and sends `SIGTERM` *in parallel*. Without care, ingress traffic still hits the dying pod for 2–5s. Fix: (1) Set `server.shutdown=graceful` + `spring.lifecycle.timeout-per-shutdown-phase=25s`. (2) Add a `preStop` hook (`sleep 5`) so kube-proxy finishes draining routing rules before Tomcat stops accepting connections. (3) Ensure `terminationGracePeriodSeconds` > sleep + shutdown timeout.',
    followUpTip: 'Also drain Kafka listeners cleanly so offsets commit before process exit.',
    codeTitle: 'Spring Boot + K8s Graceful Shutdown Config',
    code: `# application.yml
server:
  shutdown: graceful
spring:
  lifecycle:
    timeout-per-shutdown-phase: 25s
management:
  endpoint:
    health:
      probes:
        enabled: true`,
  },
  {
    id: 'qb-k8s-probes',
    category: 'Cloud & K8s',
    priority: 'Must-Know',
    question: 'Explain Liveness vs Readiness vs Startup probes in Kubernetes — and the biggest mistake teams make with Liveness.',
    hint: 'Never point Liveness at your Database or Redis!',
    answer:
      '**Startup**: gives slow Spring Boot apps time to boot without getting killed prematurely. **Readiness**: controls whether the pod receives Service traffic (fail when warming up, shutting down, or disconnected from critical dependencies). **Liveness**: kills & restarts the container when deadlocked. **Classic mistake**: checking PostgreSQL/Redis inside Liveness — a brief 10-second DB hiccup restarts every single pod simultaneously into a restart storm!',
    followUpTip: 'Spring Boot Actuator exposes `/actuator/health/liveness` and `/actuator/health/readiness` natively when probes are enabled.',
  },
  {
    id: 'qb-obs-tracing',
    category: 'Cloud & K8s',
    priority: 'Senior',
    question: 'A user reports checkout took 9 seconds across 7 microservices. How do you pinpoint the exact bottleneck in 2 minutes?',
    hint: 'Logs (structured JSON) + Metrics (RED: Rate, Errors, Duration) + Traces (OpenTelemetry traceId).',
    answer:
      'Use **OpenTelemetry / Micrometer Tracing** propagating W3C `traceparent` headers across HTTP and Kafka headers automatically. Filter traces by `duration > 5s` in Tempo/Jaeger/Datadog to view the exact span waterfall (e.g., 8.2s inside `inventory-service` SQL query vs 120ms everywhere else). Inject `traceId` & `spanId` into structured JSON logs (SLF4J MDC) so jumping from trace -> logs takes one click.',
    followUpTip: 'Never put high-cardinality fields like `userId` or `orderId` as Prometheus metric labels—they explode time-series RAM! Keep them in traces/logs.',
  },
  {
    id: 'qb-docker-jvm',
    category: 'Cloud & K8s',
    priority: 'Senior',
    question: 'How do you shrink a 600MB Spring Boot Docker image and make container startup fast & safe?',
    hint: 'Multi-stage build, layered JARs, slim JRE/distroless base, non-root user, MaxRAMPercentage.',
    answer:
      'Use a **multi-stage Dockerfile**: build with Maven/Gradle JDK image, extract Spring Boot layers (`dependencies`, `spring-boot-loader`, `application`) so code-only changes reuse the cached dependency layer, copy into a slim Alpine/Debian JRE (or distroless) image, run as a non-root user, and pass `-XX:MaxRAMPercentage=70.0`.',
    followUpTip: 'Mention `SPRING_PROFILES_ACTIVE` and externalized config/secrets via K8s Secrets or Vault (12-Factor App).',
  },

  /* ===================== TESTING & BEHAVIORAL ===================== */
  {
    id: 'qb-test-slices',
    category: 'Testing & Behavioral',
    priority: 'Must-Know',
    question: 'Compare `@WebMvcTest`, `@DataJpaTest`, and `@SpringBootTest` + Testcontainers. When do you use each?',
    hint: 'Fast slice tests for daily feedback; Testcontainers for real Postgres/Kafka SQL parity.',
    answer:
      '**`@WebMvcTest`**: boots ONLY controller, filters, validation, and Jackson serialization (mock services with `@MockitoBean`/`@MockBean`) — runs in ~1s. **`@DataJpaTest`**: boots only JPA repositories + entities against DB — verifies custom queries and constraints. **`@SpringBootTest` + Testcontainers**: boots full app against real PostgreSQL/Kafka Docker containers in CI to catch SQL dialect bugs, Flyway migrations, and Kafka serialization issues that H2 misses!',
    followUpTip: 'Say explicitly why H2 in-memory DB hides real PostgreSQL bugs (JSONB, `SKIP LOCKED`, partial indexes, strict types).',
  },
  {
    id: 'qb-test-mock-async',
    category: 'Testing & Behavioral',
    priority: 'Senior',
    question: 'How do you test asynchronous Kafka consumers or `@Async` code cleanly without flaky `Thread.sleep()`?',
    hint: 'Use Awaitility polling with bounded timeouts and deterministic assertions.',
    answer:
      'Replace `Thread.sleep(5000)` with **Awaitility** (`await().atMost(5, SECONDS).untilAsserted(...)`), which passes instantly once the condition becomes true and only waits up to the cap on failure. For pure concurrency logic, inject an `Executor` (e.g., synchronous direct executor in unit tests) and mock `Clock` so time-dependent expiry tests are 100% deterministic.',
    followUpTip: 'Test failure paths too: duplicate Kafka event delivery (idempotency!), timeout fallback, and malformed JSON -> DLT.',
  },
  {
    id: 'qb-beh-outage',
    category: 'Testing & Behavioral',
    priority: 'Must-Know',
    question: 'Behavioral: Tell me about the toughest production outage you owned and what you changed permanently afterward.',
    hint: 'Use CARL: Context (traffic/impact) -> Action (how YOU diagnosed & fixed) -> Result (metric) -> Learning.',
    answer:
      'Structure your real 2-minute story:\n1) **Context**: Revenue/p99 impact in 1 sentence.\n2) **Diagnosis**: Specific evidence you checked (GC logs, HikariCP metrics, SQL slow query, Kafka lag, recent deploy diff).\n3) **Fix & Guardrail**: Immediate mitigation (rollback/scale/feature flag) + permanent engineering fix (alert, test, bulkhead, runbook).\n4) **Result**: Quantify improvement (e.g., "cut p99 from 4.2s to 180ms and prevented recurrence for 14 months").',
    followUpTip: 'Avoid blaming QA or another team—own your slice of detection, rollback speed, and prevention.',
  },
  {
    id: 'qb-beh-conflict',
    category: 'Testing & Behavioral',
    priority: 'Senior',
    question: 'Behavioral: Tell me about a technical disagreement with a senior engineer or architect.',
    hint: 'Show curiosity, benchmark/prototype evidence, and "disagree and commit" maturity.',
    answer:
      'Frame it calmly:\n1) Describe both approaches fairly (e.g., adding Kafka vs simple DB outbox/REST, or sync vs async).\n2) Explain the **objective trade-off metric** you brought (latency, operational cost, failure modes, deadline).\n3) Mention a small spike/PoC or design doc you ran instead of arguing by opinion.\n4) Share the outcome and how the team moved forward aligned—even if you compromised.',
    followUpTip: 'High-paying teams test ego-free collaboration just as heavily as system design.',
  },
  {
    id: 'qb-beh-switching',
    category: 'Testing & Behavioral',
    priority: 'Must-Know',
    question: 'Behavioral: Why are you looking to switch companies after 5+ years?',
    hint: 'Pull toward growth & larger distributed scale—never complain about your current manager or pay.',
    answer:
      'Keep it forward-looking and 30 seconds crisp:\n"I’ve learned a lot building [domain] microservices over the past 5+ years and led [1 key win]. At this stage I want to operate at larger traffic/engineering scale—solving deeper distributed systems, reliability, and architecture problems alongside strong senior engineers."',
    followUpTip: 'Save compensation specifics for the recruiter stage after they confirm strong technical fit.',
  },
];

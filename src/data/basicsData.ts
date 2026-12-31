import { DeepDiveQuizQuestion } from '../types';

export type BasicsCategory = 'Core Java' | 'Spring Boot' | 'Web & SQL';

export interface BasicsTopic {
  id: string;
  category: BasicsCategory;
  title: string;
  time: string;
  simpleIdea: string;
  keyPoints: string[];
  codeTitle: string;
  code: string;
  commonMistake: string;
  videoLabel: string;
  videoUrl: string;
  youtubeId?: string;
  quiz: DeepDiveQuizQuestion;
}

export const BASICS_TOPICS: BasicsTopic[] = [
  {
    id: 'basic-hashmap',
    category: 'Core Java',
    title: 'HashMap Internals & equals() / hashCode()',
    time: '5 min',
    simpleIdea:
      'Think of a HashMap as 16 numbered mailboxes (buckets). hashCode() picks which mailbox to open; equals() finds the exact envelope inside that mailbox.',
    keyPoints: [
      'Default capacity is 16 buckets (always a power of 2) with load factor 0.75 (resizes to 32 after 12 entries).',
      'Bucket index is calculated fast with `(n - 1) & hash` instead of slow modulo `%`.',
      'When two keys land in the same bucket (collision), they form a linked list. In Java 8+, if a bucket hits 8 items (and table size ≥ 64), it turns into a Red-Black Tree for O(log n) lookup.',
      'Contract: equal objects MUST return the same hashCode(). Immutable keys like String/Integer prevent keys from getting "lost" after mutation.',
    ],
    codeTitle: 'Safe equals() & hashCode() (Java record does this automatically)',
    code: `// Preferred in Java 17+: immutable, correct equals() & hashCode() for free
public record UserKey(String tenantId, long userId) {}

Map<UserKey, String> cache = new HashMap<>(64); // Avoid resizing if size known
cache.put(new UserKey("acme", 42L), "Palak");`,
    commonMistake:
      'Overriding equals() without overriding hashCode() — two logically equal keys land in different buckets and map.get() returns null.',
    videoLabel: 'Search HashMap Internals Videos',
    videoUrl: 'https://www.youtube.com/results?search_query=HashMap+internal+working+Java+8+treeify+interview',
    quiz: {
      id: 'bq-hashmap',
      prompt: 'If a single HashMap bucket reaches 8 colliding nodes (with table capacity ≥ 64), what happens in Java 8+?',
      options: [
        'HashMap throws a CollisionException',
        'It converts that bucket from a LinkedList to a Red-Black Tree (O(log n))',
        'It deletes the oldest node automatically',
      ],
      correctIndex: 1,
      explanation: 'Treeification protects HashMap lookup speed from degrading to O(n) under heavy hash collisions.',
    },
  },
  {
    id: 'basic-collections',
    category: 'Core Java',
    title: 'ArrayList vs LinkedList vs HashSet vs TreeMap',
    time: '4 min',
    simpleIdea:
      'Pick your collection by how you access data: ArrayList for fast index lookup, HashMap/HashSet for instant key search, TreeMap when keys must stay sorted.',
    keyPoints: [
      'ArrayList: backed by a resizable array. O(1) get(i), amortized O(1) add at end, O(n) insert in middle. Almost always faster than LinkedList in real life due to CPU cache locality.',
      'LinkedList: doubly-linked nodes. High memory overhead per element and O(n) random access.',
      'HashSet: internally just a HashMap where your elements are keys and values are a dummy constant.',
      'LinkedHashMap preserves insertion or access order (great for simple LRU caches). TreeMap uses a Red-Black Tree — O(log n) sorted keys.',
    ],
    codeTitle: 'Choosing the Right Collection',
    code: `List<String> names = new ArrayList<>();              // Fast reads & iteration
Set<String> seen = new HashSet<>();                  // O(1) duplicate check
Map<String, Integer> ordered = new LinkedHashMap<>(); // Keeps insertion order
NavigableMap<Integer, String> sorted = new TreeMap<>(); // Sorted keys, range queries`,
    commonMistake:
      'Assuming LinkedList is always faster for deletes — finding the element still takes O(n) traversal, and pointer chasing misses CPU cache constantly.',
    videoLabel: 'Browse Java Collections Refresher',
    videoUrl: 'https://www.youtube.com/results?search_query=Java+Collections+framework+interview+ArrayList+HashMap+TreeMap',
    quiz: {
      id: 'bq-collections',
      prompt: 'Which Map keeps its keys automatically sorted in natural order with O(log n) lookups?',
      options: ['HashMap', 'LinkedHashMap', 'TreeMap'],
      correctIndex: 2,
      explanation: 'TreeMap is backed by a Red-Black Tree so keys stay sorted and support range methods like floorKey() and ceilingKey().',
    },
  },
  {
    id: 'basic-streams',
    category: 'Core Java',
    title: 'Java 8+ Streams, Lambdas & Optional',
    time: '4 min',
    simpleIdea:
      'A Stream is a lazy assembly line: filter(), map(), and flatMap() only run when a terminal step like toList(), count(), or reduce() pulls the switch.',
    keyPoints: [
      'Intermediate ops (filter, map, sorted) are lazy. Terminal ops (toList, collect, findFirst) actually execute the pipeline.',
      'A Stream can only be consumed ONCE — reusing it throws IllegalStateException.',
      'map() transforms 1 -> 1. flatMap() flattens 1 -> many (like turning List<List<Order>> into a single Stream<Order>).',
      'Use Optional strictly for method return types (not fields or method parameters), and avoid calling .get() blindly without checking.',
    ],
    codeTitle: 'Clean Stream Grouping & Safe Optional Usage',
    code: `// Group active orders by currency and sum totals
Map<String, Integer> totalsByCurrency = orders.stream()
    .filter(Order::isActive)
    .collect(Collectors.groupingBy(
        Order::currency,
        Collectors.summingInt(Order::amountCents)
    ));

// Safe Optional (never call .get() without orElse / orElseThrow)
String city = findUser(id)
    .map(User::address)
    .map(Address::city)
    .orElse("Unknown");`,
    commonMistake:
      'Using `orElse(expensiveDbCall())` instead of `orElseGet(() -> expensiveDbCall())` — `orElse()` ALWAYS evaluates its argument even when the Optional is present!',
    videoLabel: 'Browse Java Streams Videos',
    videoUrl: 'https://www.youtube.com/results?search_query=Java+Streams+Optional+interview+questions+map+flatMap',
    quiz: {
      id: 'bq-streams',
      prompt: 'When an Optional already contains a value, which method avoids calling the fallback function?',
      options: ['optional.orElse(computeDefault())', 'optional.orElseGet(() -> computeDefault())', 'Both skip calling it'],
      correctIndex: 1,
      explanation: 'orElse() always executes its argument eagerly; orElseGet() takes a lazy Supplier that runs only when empty.',
    },
  },
  {
    id: 'basic-strings-oop',
    category: 'Core Java',
    title: 'String Immutability, Pool & Checked vs Unchecked Exceptions',
    time: '4 min',
    simpleIdea:
      'Strings cannot change after creation so Java can safely share identical literals in one pool, reuse hashCodes, and keep them thread-safe without locks.',
    keyPoints: [
      'String literals `"hi"` live in the String Pool (inside Heap since Java 7). `new String("hi")` forces a separate object on Heap.',
      'Use `==` only for reference identity (or primitives). Always compare Strings with `.equals()`.',
      'StringBuilder is fast and mutable (single thread); StringBuffer is synchronized and slower.',
      'Checked exceptions (IOException, SQLException) must be caught or declared; unchecked (RuntimeException, NullPointerException) represent bugs or unrecoverable states.',
    ],
    codeTitle: 'String Pool vs Heap Object',
    code: `String a = "java";
String b = "java";
String c = new String("java");

System.out.println(a == b);      // true (same pooled instance)
System.out.println(a == c);      // false (different Heap object)
System.out.println(a.equals(c)); // true (same characters)`,
    commonMistake:
      'Concatenating Strings with `+` inside a large loop — use StringBuilder instead of allocating thousands of throwaway String copies.',
    videoLabel: 'Browse Core Java Strings & OOP',
    videoUrl: 'https://www.youtube.com/results?search_query=Java+String+Pool+immutability+final+finally+finalize+interview',
    quiz: {
      id: 'bq-strings',
      prompt: 'What does `new String("hello") == "hello"` evaluate to in Java?',
      options: ['true', 'false', 'Compile error'],
      correctIndex: 1,
      explanation: '`new String()` allocates a distinct object outside the String Pool reference, so `==` compares memory addresses and returns false.',
    },
  },
  {
    id: 'basic-threads',
    category: 'Core Java',
    title: 'Threads, Runnable vs Callable & synchronized Basics',
    time: '5 min',
    simpleIdea:
      'A Thread is an OS worker. Runnable is a fire-and-forget job (void); Callable is a job that returns a result or throws a checked exception.',
    keyPoints: [
      'Calling `thread.run()` runs normally on the CURRENT thread. Only `thread.start()` spawns a new parallel thread.',
      'Always prefer ExecutorService over manually creating `new Thread(...)` in servers.',
      'wait()/notify() must be called inside a `synchronized` block on the exact same monitor lock — always wrap wait() in a `while` loop, never an `if`.',
      'Thread states: NEW -> RUNNABLE -> BLOCKED (waiting for monitor lock) / WAITING / TIMED_WAITING -> TERMINATED.',
    ],
    codeTitle: 'Runnable vs Callable with ExecutorService',
    code: `try (ExecutorService pool = Executors.newFixedThreadPool(4)) {
    pool.submit(() -> System.out.println("Runnable: no return"));

    Future<Integer> future = pool.submit(() -> 21 * 2); // Callable: returns value
    Integer result = future.get(2, TimeUnit.SECONDS);   // Always pass timeout!
}`,
    commonMistake:
      'Calling `future.get()` with no timeout — one hung remote API call can freeze your thread forever.',
    videoLabel: 'Watch Defog Tech CompletableFuture Intro',
    videoUrl: 'https://www.youtube.com/watch?v=ImtZgX1nmr8',
    youtubeId: 'ImtZgX1nmr8',
    quiz: {
      id: 'bq-threads',
      prompt: 'What happens if you call `myThread.run()` instead of `myThread.start()`?',
      options: [
        'It starts a daemon thread automatically',
        'It runs synchronously on the current calling thread (no new thread created)',
        'It throws ThreadStateException',
      ],
      correctIndex: 1,
      explanation: 'Only start() asks the JVM to allocate a new OS/virtual execution stack and invoke run() concurrently.',
    },
  },
  {
    id: 'basic-spring-ioc',
    category: 'Spring Boot',
    title: 'IoC, Dependency Injection & Bean Scopes',
    time: '5 min',
    simpleIdea:
      'Instead of writing `new OrderRepo()` yourself everywhere, Spring creates, configures, and hands (injects) those objects to classes that ask for them.',
    keyPoints: [
      'Constructor injection is preferred over field `@Autowired`: supports `final` fields, easy unit testing without Spring, and catches circular dependencies at startup.',
      'Default Spring bean scope is **Singleton** (one shared instance per ApplicationContext!). Never store mutable per-user data in a @Service field.',
      'Other scopes: prototype (new per request for bean), request (per HTTP call), session.',
      '@Component (generic), @Service (business logic), @Repository (data access + translates SQL exceptions), @RestController (@Controller + @ResponseBody JSON).',
    ],
    codeTitle: 'Clean Constructor Injection (Spring Boot)',
    code: `@RestController
@RequestMapping("/api/orders")
public class OrderController {
    private final OrderService orderService; // Immutable & testable

    // Single constructor -> @Autowired is optional in modern Spring
    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }
}`,
    commonMistake:
      'Saving `private String currentUserId;` as a field inside a singleton `@Service` — concurrent HTTP requests overwrite each other’s user IDs!',
    videoLabel: 'Watch @SpringBootApplication & Auto-Config',
    videoUrl: 'https://www.youtube.com/watch?v=a06KMY209AA',
    youtubeId: 'a06KMY209AA',
    quiz: {
      id: 'bq-ioc',
      prompt: 'What is the default scope of a `@Service` bean in Spring Boot?',
      options: ['Prototype (new instance per call)', 'Request (new per HTTP call)', 'Singleton (one shared instance per context)'],
      correctIndex: 2,
      explanation: 'Because Spring beans are singletons by default, keep services stateless and never store request-specific fields on them.',
    },
  },
  {
    id: 'basic-spring-boot-auto',
    category: 'Spring Boot',
    title: 'How @SpringBootApplication & Auto-Configuration Work',
    time: '5 min',
    simpleIdea:
      'Spring Boot checks which JARs are on your classpath (e.g., Postgres driver + Spring Web) and automatically creates sensible default beans unless you define your own.',
    keyPoints: [
      '`@SpringBootApplication` combines 3 annotations: `@SpringBootConfiguration`, `@EnableAutoConfiguration`, and `@ComponentScan`.',
      'Starters (like `spring-boot-starter-web`) bundle compatible tested libraries together (Tomcat + Jackson + Spring MVC).',
      'Auto-config uses `@ConditionalOnClass` and `@ConditionalOnMissingBean` so your custom `@Bean` always overrides Spring Boot’s default.',
      'Use `application.yml` profiles (`dev`, `staging`, `prod`) + environment variables for secrets — never hardcode passwords in git.',
    ],
    codeTitle: 'Customizing Without Fighting Spring Boot',
    code: `@Bean
public ObjectMapper objectMapper() {
    // Because of @ConditionalOnMissingBean, Spring Boot backs off and uses yours
    return JsonMapper.builder()
        .findAndAddModules()
        .disable(SerializationFeature.WRITE_DATES_AS_TIMESTAMPS)
        .build();
}`,
    commonMistake:
      'Forgetting `@ComponentScan` only scans packages *below* your main Application class — placing controllers in a sibling package hides them completely (404s!).',
    videoLabel: 'Watch How Auto-Configuration Works',
    videoUrl: 'https://www.youtube.com/watch?v=6u6PJXTb1cQ',
    youtubeId: '6u6PJXTb1cQ',
    quiz: {
      id: 'bq-autoconfig',
      prompt: 'Which annotation lets Spring Boot skip creating a default bean when you already declared your own?',
      options: ['@Autowired', '@ConditionalOnMissingBean', '@Qualifier'],
      correctIndex: 1,
      explanation: '@ConditionalOnMissingBean tells auto-configuration to back off cleanly whenever your app provides its own bean.',
    },
  },
  {
    id: 'basic-rest-sql',
    category: 'Web & SQL',
    title: 'REST HTTP Methods, Status Codes & Database ACID',
    time: '5 min',
    simpleIdea:
      'REST maps nouns to URLs and actions to HTTP verbs. Idempotent means calling the exact same request 5 times leaves the server in the same state as calling it once.',
    keyPoints: [
      'Idempotent verbs: GET, PUT, DELETE (safe to retry). Non-idempotent: POST (retries can create duplicate orders unless you send an Idempotency-Key).',
      'Status codes you must nail: 200 OK, 201 Created, 204 No Content, 400 Bad Request, 401 Unauthorized (who are you?), 403 Forbidden (not allowed), 404 Not Found, 409 Conflict, 429 Too Many Requests, 500/502/503/504.',
      'ACID: Atomicity (all or nothing), Consistency (rules stay valid), Isolation (concurrent tx don’t corrupt each other), Durability (committed survives crash).',
      'SQL joins refresher: INNER (matches only), LEFT (all left + matching right), UNION vs UNION ALL (ALL keeps duplicates and avoids sorting cost).',
    ],
    codeTitle: 'Clean REST Endpoint Response Codes',
    code: `@PostMapping("/orders")
public ResponseEntity<OrderDto> create(@Valid @RequestBody CreateOrderReq req) {
    OrderDto saved = orderService.create(req);
    return ResponseEntity.status(HttpStatus.CREATED).body(saved); // 201 Created
}`,
    commonMistake:
      'Mixing up 401 and 403 — 401 means unauthenticated (missing/bad login token); 403 means authenticated but missing permission/role.',
    videoLabel: 'Browse REST API & SQL ACID Refresher',
    videoUrl: 'https://www.youtube.com/results?search_query=REST+API+HTTP+status+codes+idempotency+SQL+ACID+explained',
    quiz: {
      id: 'bq-rest',
      prompt: 'A logged-in normal user tries to call `DELETE /api/admin/users/5`. Which HTTP status code should your API return?',
      options: ['401 Unauthorized', '403 Forbidden', '404 Not Found'],
      correctIndex: 1,
      explanation: 'The user IS logged in (authenticated), so it is not 401. They simply lack permission — return 403 Forbidden.',
    },
  },
];

import { DsaPattern } from '../types';

export const DSA_PATTERNS: DsaPattern[] = [
  {
    id: 'sliding-window',
    name: 'Sliding Window & Two Pointers',
    roi: 'Critical',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(k) or O(1)',
    summary: 'Eliminates nested O(n²) loops over contiguous subarrays/substrings by maintaining a monotonic window invariant as the right pointer expands and left pointer shrinks.',
    triggers: [
      'Longest / shortest contiguous subarray or substring meeting a condition',
      'At most K distinct characters / budget / flips',
      'Pairs or triplets in a sorted array summing to a target',
    ],
    invariant: 'Expand `right` to include new state; while the window violates the constraint (or satisfies it for min-length problems), shrink `left` until the invariant holds again.',
    javaTemplateTitle: 'Variable Window Template (Java 21)',
    javaTemplate: `int left = 0, best = 0;
Map<Character, Integer> freq = new HashMap<>();

for (int right = 0; right < s.length(); right++) {
    char c = s.charAt(right);
    freq.merge(c, 1, Integer::sum);

    while (freq.size() > k) { // Constraint violated -> shrink
        char out = s.charAt(left++);
        if (freq.merge(out, -1, Integer::sum) == 0) {
            freq.remove(out);
        }
    }
    best = Math.max(best, right - left + 1);
}`,
    seniorTip: 'Always state explicitly why the algorithm cannot work with negative numbers when tracking window sum—that single observation signals true algorithmic intuition.',
    problems: [
      { id: 'sw-1', title: 'Longest Substring Without Repeating Characters', difficulty: 'Medium', whyItMatters: 'Fast-jump left pointer using last-seen index map.' },
      { id: 'sw-2', title: 'Minimum Window Substring', difficulty: 'Hard', whyItMatters: 'Classic shrink-while-valid counter pattern.' },
      { id: 'sw-3', title: 'Max Consecutive Ones III', difficulty: 'Medium', whyItMatters: 'Framing flip budget directly as window constraint.' },
    ],
  },
  {
    id: 'monotonic-stack',
    name: 'Monotonic Stack & Deque',
    roi: 'High',
    timeComplexity: 'O(n) amortized',
    spaceComplexity: 'O(n)',
    summary: 'Maintains indices in strictly increasing or decreasing value order so each element is pushed once and popped at most once—solving nearest-greater/smaller queries in linear time.',
    triggers: [
      'Next greater / previous smaller element in an array',
      'Span of consecutive days where price/temperature satisfies a bound',
      'Maximum or minimum inside every sliding window of size K (Deque)',
    ],
    invariant: 'Store *indices* (never raw values) so width calculations `i - poppedIndex` stay trivial. Pop whenever the incoming value breaks monotonicity.',
    javaTemplateTitle: 'Next Greater Element Template (ArrayDeque)',
    javaTemplate: `int[] ans = new int[nums.length];
Arrays.fill(ans, -1);
Deque<Integer> stack = new ArrayDeque<>(); // Always prefer ArrayDeque over legacy Stack

for (int i = 0; i < nums.length; i++) {
    while (!stack.isEmpty() && nums[i] > nums[stack.peek()]) {
        int idx = stack.pop();
        ans[idx] = nums[i];
    }
    stack.push(i);
}`,
    seniorTip: 'Mention why you use ArrayDeque instead of synchronized java.util.Stack—interviewers notice real Java craft immediately.',
    problems: [
      { id: 'ms-1', title: 'Daily Temperatures', difficulty: 'Medium', whyItMatters: 'Canonical distance-to-next-greater problem.' },
      { id: 'ms-2', title: 'Largest Rectangle in Histogram', difficulty: 'Hard', whyItMatters: 'Core boundary expansion insight reused in matrix problems.' },
      { id: 'ms-3', title: 'Sliding Window Maximum', difficulty: 'Hard', whyItMatters: 'Decreasing deque evicting out-of-window front indices.' },
    ],
  },
  {
    id: 'binary-search-answer',
    name: 'Binary Search on Answer Space',
    roi: 'Critical',
    timeComplexity: 'O(n log M)',
    spaceComplexity: 'O(1)',
    summary: 'Instead of searching an array index, binary search the numeric answer range `[low, high]` whenever a feasibility helper `canAchieve(mid)` transitions monotonically from false to true.',
    triggers: [
      'Minimize the maximum load / capacity / days / speed',
      'Maximize the minimum distance between placed items',
      'Feasibility check is easy to verify linearly in O(n)',
    ],
    invariant: 'Define `low` = smallest possible valid answer, `high` = worst-case valid answer. Avoid overflow with `mid = low + (high - low) / 2`.',
    javaTemplateTitle: 'Monotonic Predicate Search Template',
    javaTemplate: `int low = 1, high = maxPossible;
while (low < high) {
    int mid = low + (high - low) / 2;
    if (canFinish(mid, items, limit)) {
        high = mid; // mid works -> try smaller answer
    } else {
        low = mid + 1;
    }
}
return low;`,
    seniorTip: 'Before writing a single line, write down the 2-line boolean contract for `canFinish(mid)` and confirm it is monotonic across `[low, high]`.',
    problems: [
      { id: 'bs-1', title: 'Koko Eating Bananas', difficulty: 'Medium', whyItMatters: 'Purest ceiling-division rate predicate.' },
      { id: 'bs-2', title: 'Capacity To Ship Packages Within D Days', difficulty: 'Medium', whyItMatters: 'Direct analogy to service partition sizing.' },
      { id: 'bs-3', title: 'Split Array Largest Sum', difficulty: 'Hard', whyItMatters: 'Beats 2D DP cleanly in O(n log S).' },
    ],
  },
  {
    id: 'heaps-top-k',
    name: 'Top-K, Two Heaps & K-Way Merge',
    roi: 'Critical',
    timeComplexity: 'O(n log k)',
    spaceComplexity: 'O(k)',
    summary: 'Bounded priority queues keep only the winning K candidates in memory—ideal for streaming telemetry, leaderboards, log merges, and running percentiles.',
    triggers: [
      'Top K frequent / closest / largest elements in a huge stream',
      'Running median or percentile over arriving data',
      'Merge K sorted logs / iterators / streams',
    ],
    invariant: 'For Top-K *largest*, keep a **Min-Heap** of size K (root is the weakest winner; evict when size > K). For median, keep maxHeap (lower half) >= minHeap (upper half) by at most 1.',
    javaTemplateTitle: 'Bounded Min-Heap Top-K (Avoiding Comparator Overflow)',
    javaTemplate: `// NEVER write (a, b) -> a - b (overflows on Integer.MIN_VALUE!)
PriorityQueue<int[]> minHeap = new PriorityQueue<>(
    Comparator.comparingInt(a -> a[1])
);

for (var entry : freq.entrySet()) {
    minHeap.offer(new int[]{entry.getKey(), entry.getValue()});
    if (minHeap.size() > k) {
        minHeap.poll();
    }
}`,
    seniorTip: 'Tie this straight to system design: bounded heaps map directly to distributed top-K fan-in aggregators and log-merge stages.',
    problems: [
      { id: 'hp-1', title: 'Top K Frequent Elements', difficulty: 'Medium', whyItMatters: 'Compare O(n log k) heap vs O(n) bucket sort.' },
      { id: 'hp-2', title: 'Merge k Sorted Lists', difficulty: 'Hard', whyItMatters: 'Exact pattern used in LSM-Tree SSTable compaction.' },
      { id: 'hp-3', title: 'Find Median from Data Stream', difficulty: 'Hard', whyItMatters: 'Dual-heap rebalancing invariant under streaming writes.' },
    ],
  },
  {
    id: 'intervals-sweep',
    name: 'Intervals & Sweep Line',
    roi: 'High',
    timeComplexity: 'O(n log n)',
    spaceComplexity: 'O(n)',
    summary: 'Sorting intervals by start time (or flattening into `+1/-1` boundary events) transforms messy calendar, booking, and quota overlap problems into a clean linear scan.',
    triggers: [
      'Merge overlapping bookings, windows, or maintenance periods',
      'Minimum rooms / servers / concurrent workers needed',
      'Insert a new interval into a sorted schedule',
    ],
    invariant: 'After sorting by `start`, interval B overlaps A iff `B.start <= A.end`. For peak concurrency, track active end times in a min-heap.',
    javaTemplateTitle: 'Merge Overlapping Intervals',
    javaTemplate: `Arrays.sort(intervals, Comparator.comparingInt(a -> a[0]));
List<int[]> merged = new ArrayList<>();

for (int[] curr : intervals) {
    if (merged.isEmpty() || curr[0] > merged.getLast()[1]) {
        merged.add(curr);
    } else {
        merged.getLast()[1] = Math.max(merged.getLast()[1], curr[1]);
    }
}
return merged.toArray(new int[0][]);`,
    seniorTip: 'Clarify open vs closed endpoints (`[1, 5)` vs `[1, 5]`) immediately before coding—interviewers check this boundary discipline.',
    problems: [
      { id: 'iv-1', title: 'Merge Intervals', difficulty: 'Medium', whyItMatters: 'Foundational sorting + greedy merge invariant.' },
      { id: 'iv-2', title: 'Meeting Rooms II', difficulty: 'Medium', whyItMatters: 'Maps to peak concurrent service capacity sizing.' },
      { id: 'iv-3', title: 'Non-overlapping Intervals', difficulty: 'Medium', whyItMatters: 'Sort by END time to maximize remaining intervals.' },
    ],
  },
  {
    id: 'graphs-topo-dijkstra',
    name: 'Graph Shortest Path, Topo Sort & Union-Find',
    roi: 'High',
    timeComplexity: 'O(V + E) / O((V+E) log V)',
    spaceComplexity: 'O(V + E)',
    summary: 'Senior interviews rarely test esoteric graph theory—they test dependency ordering (Kahn BFS), weighted routing (Dijkstra), and dynamic connectivity (Disjoint Set Union).',
    triggers: [
      'Task/service/build dependency order or cycle detection -> Kahn Topological Sort',
      'Shortest path with non-negative weights -> Dijkstra',
      'Merging groups / connected accounts / network equivalence -> Union-Find',
    ],
    invariant: 'Always mark visited *on enqueue* in unweighted BFS, and skip stale entries (`if (dist > best[u]) continue;`) in Dijkstra.',
    javaTemplateTitle: 'Kahn Topological Sort (Cycle-Safe)',
    javaTemplate: `int[] indegree = new int[n];
for (int[] e : edges) indegree[e[1]]++;

Deque<Integer> q = new ArrayDeque<>();
for (int i = 0; i < n; i++) if (indegree[i] == 0) q.offer(i);

List<Integer> order = new ArrayList<>();
while (!q.isEmpty()) {
    int node = q.poll();
    order.add(node);
    for (int next : adj.get(node)) {
        if (--indegree[next] == 0) q.offer(next);
    }
}
return order.size() == n ? order : List.of(); // Empty => cycle detected`,
    seniorTip: 'Point out that Kahn BFS directly powers DAG workflow orchestrators, Maven/Gradle dependency graphs, and schema migration runners.',
    problems: [
      { id: 'gr-1', title: 'Course Schedule II', difficulty: 'Medium', whyItMatters: 'Cycle-safe dependency ordering.' },
      { id: 'gr-2', title: 'Network Delay Time', difficulty: 'Medium', whyItMatters: 'Textbook Dijkstra with lazy PQ deletion.' },
      { id: 'gr-3', title: 'Accounts Merge', difficulty: 'Medium', whyItMatters: 'Real-world identity deduplication using Union-Find.' },
    ],
  },
  {
    id: 'trie-lru-cache',
    name: 'LRU / LFU Cache & Trie Design',
    roi: 'Critical',
    timeComplexity: 'O(1) cache ops',
    spaceComplexity: 'O(capacity)',
    summary: 'The #1 practical data-structure design coding question for senior Java engineers: combining a HashMap with a doubly-linked list for O(1) eviction—plus discussing thread safety.',
    triggers: [
      'Design an in-memory LRU or LFU cache with O(1) get/put',
      'Prefix autocomplete, route matching, or dictionary lookup (Trie)',
      'Extend into concurrency trade-offs (ConcurrentHashMap + ReadWriteLock)',
    ],
    invariant: 'Sentinel `head` and `tail` dummy nodes eliminate every single null check during unlink and move-to-front operations.',
    javaTemplateTitle: 'Clean O(1) LRU Node Rewiring (Java)',
    javaTemplate: `// Sentinel head <-> MRU ... LRU <-> tail
private void remove(Node node) {
    node.prev.next = node.next;
    node.next.prev = node.prev;
}

private void insertFront(Node node) {
    node.next = head.next;
    node.prev = head;
    head.next.prev = node;
    head.next = node;
}`,
    seniorTip: 'Even if asked to build from scratch (no LinkedHashMap), mention LinkedHashMap(cap, 0.75f, true) + removeEldestEntry() exists—and note why global synchronized locking breaks read throughput in Caffeine.',
    problems: [
      { id: 'tr-1', title: 'LRU Cache', difficulty: 'Medium', whyItMatters: 'Asked frequently in Java/backend coding rounds.' },
      { id: 'tr-2', title: 'Implement Trie (Prefix Tree)', difficulty: 'Medium', whyItMatters: 'Clean fixed-array vs HashMap branching discussion.' },
      { id: 'tr-3', title: 'LFU Cache', difficulty: 'Hard', whyItMatters: 'Frequency-bucket doubly-linked list tracking minFreq.' },
    ],
  },
  {
    id: 'dp-compression',
    name: 'DP State Recognition & Compression (High Level)',
    roi: 'Selective',
    timeComplexity: 'O(n · W) -> O(W) space',
    spaceComplexity: 'O(W)',
    summary: 'Do not grind 100 obscure DP tricks for senior Java roles. Focus solely on spotting overlapping subproblems, defining the state transition aloud, and compressing 2D tables to 1D when rows only read the previous row.',
    triggers: [
      'Count number of ways / min cost / max profit with choices at each step',
      'Subset sum / coin change / bounded resource knapsack',
      'Two-string alignment (Edit Distance / LCS)',
    ],
    invariant: 'For 0/1 Knapsack compressed to 1D, iterate capacity **backward** so each item is used at most once. For Unbounded (Coin Change), iterate **forward**.',
    javaTemplateTitle: 'Unbounded Coin Change (1D Bottom-Up)',
    javaTemplate: `int[] dp = new int[amount + 1];
Arrays.fill(dp, amount + 1); // Safe sentinel instead of Integer.MAX_VALUE
dp[0] = 0;

for (int a = 1; a <= amount; a++) {
    for (int coin : coins) {
        if (coin <= a) {
            dp[a] = Math.min(dp[a], dp[a - coin] + 1);
        }
    }
}
return dp[amount] > amount ? -1 : dp[amount];`,
    seniorTip: 'Start verbally with top-down recursion + memoization (`dfs(index, remaining)`). Once the recurrence is clear, converting to bottom-up 1D takes 2 minutes and prevents off-by-one panic.',
    problems: [
      { id: 'dp-1', title: 'Coin Change', difficulty: 'Medium', whyItMatters: 'Classic unbounded 1D DP baseline.' },
      { id: 'dp-2', title: 'House Robber II', difficulty: 'Medium', whyItMatters: 'Circular constraint split into two linear O(1)-space passes.' },
      { id: 'dp-3', title: 'Longest Increasing Subsequence', difficulty: 'Medium', whyItMatters: 'Patience sorting binary search improves O(n²) to O(n log n).' },
    ],
  },
];

export const COMPLEXITY_MATRIX = [
  { constraint: 'n ≤ 12', target: 'O(n!) / O(2ⁿ)', approach: 'Backtracking, permutations, bitmask subsets' },
  { constraint: 'n ≤ 20', target: 'O(2ⁿ · n)', approach: 'Bitmask DP, subset optimization' },
  { constraint: 'n ≤ 500', target: 'O(n³)', approach: 'Floyd-Warshall, interval DP' },
  { constraint: 'n ≤ 5,000', target: 'O(n²)', approach: '2D DP, simple pair checks' },
  { constraint: 'n ≤ 100,000', target: 'O(n log n)', approach: 'Sorting, Heaps, Binary Search on Answer, Sweep Line' },
  { constraint: 'n ≤ 1,000,000+', target: 'O(n) / O(log n)', approach: 'Sliding Window, HashMap, Monotonic Stack, Prefix Sum' },
];

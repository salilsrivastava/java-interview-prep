export type NavView =
  | 'roadmap'
  | 'basics'
  | 'labs'
  | 'watch'
  | 'deep-dives'
  | 'qbank'
  | 'system-design'
  | 'dsa'
  | 'mock-drill';

export type MasteryStatus = 'not-started' | 'review' | 'mastered';

export type MockRating = 'missed' | 'partial' | 'nailed';

export type DeepDiveTrack =
  | 'JVM & GC'
  | 'Concurrency & JMM'
  | 'Spring Boot Internals'
  | 'Microservices & Data';

export type VideoTrack =
  | 'Basics Refresher'
  | 'JVM & GC'
  | 'Concurrency & Loom'
  | 'Spring Boot'
  | 'Kafka & Microservices'
  | 'System Design'
  | 'DSA Patterns';

export type DifficultyTier = 'Senior L5' | 'Staff L6';

export interface VideoResource {
  id: string;
  track: VideoTrack;
  title: string;
  creator: string;
  format: 'Video' | 'Talk' | 'Playlist / Search' | 'Visual Guide';
  level: 'Practical' | 'Visual Walkthrough' | 'Deep Dive';
  whyWatch: string;
  url: string;
  youtubeId?: string;
  keyTakeaways: string[];
  linkedDeepDiveId?: string;
}

export interface DeepDiveQuizQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface RoadmapTask {
  id: string;
  title: string;
  deliverable: string;
  duration: string;
  linkedDeepDiveId?: string;
  linkedDesignId?: string;
  linkedDsaId?: string;
  linkedVideoTrack?: VideoTrack;
}

export interface RoadmapWeek {
  week: number;
  month: 1 | 2 | 3;
  monthLabel: string;
  title: string;
  focus: string;
  seniorBar: string;
  weeklyHours: number;
  tasks: RoadmapTask[];
}

export interface FollowUpQA {
  question: string;
  answer: string;
}

export interface DeepDiveTopic {
  id: string;
  track: DeepDiveTrack;
  tier: DifficultyTier;
  readTime: string;
  title: string;
  summary: string;
  skipNotice: string;
  seniorSignal: string[];
  midLevelTrap: string;
  productionTrap: {
    title: string;
    detail: string;
  };
  coreExplanation: {
    heading: string;
    points: string[];
  }[];
  codeTitle: string;
  codeLanguage: string;
  codeSnippet: string;
  followUps: FollowUpQA[];
}

export interface ArchitectureNode {
  id: string;
  label: string;
  layer: string;
  x: number;
  y: number;
  role: string;
  javaStack: string;
  scalingLever: string;
  failureMode: string;
}

export interface ArchitectureEdge {
  from: string;
  to: string;
  label: string;
  style?: 'solid' | 'dashed';
}

export interface TradeOffRow {
  decision: string;
  chosen: string;
  alternative: string;
  rationale: string;
}

export interface SystemDesignBlueprint {
  id: string;
  title: string;
  tier: DifficultyTier;
  scaleHeadline: string;
  readTime: string;
  prompt: string;
  functionalReqs: string[];
  nonFunctionalReqs: string[];
  keyMetrics: {
    label: string;
    value: string;
  }[];
  nodes: ArchitectureNode[];
  edges: ArchitectureEdge[];
  tradeOffs: TradeOffRow[];
  interviewSteps: {
    id: string;
    phase: string;
    timebox: string;
    checkpoint: string;
  }[];
  capacityDefaults: {
    dauMillions: number;
    writesPerSec: number;
    readsPerSec: number;
    payloadKb: number;
    retentionYears: number;
    replicationFactor: number;
  };
}

export interface DsaProblem {
  id: string;
  title: string;
  difficulty: 'Medium' | 'Hard';
  whyItMatters: string;
}

export interface DsaPattern {
  id: string;
  name: string;
  roi: 'Critical' | 'High' | 'Selective';
  timeComplexity: string;
  spaceComplexity: string;
  summary: string;
  triggers: string[];
  invariant: string;
  javaTemplateTitle: string;
  javaTemplate: string;
  seniorTip: string;
  problems: DsaProblem[];
}

export interface MockQuestion {
  id: string;
  track: DeepDiveTrack | 'System Design';
  tier: DifficultyTier;
  recommendedMinutes: 2 | 5 | 10;
  question: string;
  context: string;
  midLevelAnswer: string;
  seniorAnswer: string;
  rubricPoints: string[];
}

export type QuestionBankCategory =
  | 'LLD & Patterns'
  | 'Streams & Java 21'
  | 'SQL & Redis'
  | 'Cloud & K8s'
  | 'Testing & Behavioral';

export interface QuestionBankItem {
  id: string;
  category: QuestionBankCategory;
  priority: 'Must-Know' | 'Senior' | 'Staff';
  question: string;
  hint: string;
  answer: string;
  followUpTip: string;
  codeTitle?: string;
  code?: string;
}

export interface PrepStoreState {
  targetDate: string;
  completedTasks: Record<string, boolean>;
  deepDiveMastery: Record<string, MasteryStatus>;
  deepDiveNotes: Record<string, string>;
  completedDsaProblems: Record<string, boolean>;
  completedDesignSteps: Record<string, boolean>;
  watchedVideos: Record<string, boolean>;
  quizAnswers: Record<string, number>;
  practicedQuestions: Record<string, boolean>;
  qbankNotes: Record<string, string>;
  mockRatings: Record<string, MockRating>;
  mockNotes: Record<string, string>;
  lastActiveWeek: number;
  updatedAt: string;
}

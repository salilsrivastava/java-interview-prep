import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { usePrepStore } from './hooks/usePrepStore';
import { NavView, VideoTrack } from './types';
import { RoadmapView } from './components/RoadmapView';
import { BasicsView } from './components/BasicsView';
import { InteractiveLabsView } from './components/InteractiveLabsView';
import { WatchLibraryView } from './components/WatchLibraryView';
import { DeepDivesView } from './components/DeepDivesView';
import { QuestionBankView } from './components/QuestionBankView';
import { SystemDesignView } from './components/SystemDesignView';
import { DsaPatternsView } from './components/DsaPatternsView';
import { MockDrillView } from './components/MockDrillView';
import { DataBackupModal } from './components/DataBackupModal';
import { DEEP_DIVES } from './data/deepDivesData';
import { SYSTEM_DESIGN_BLUEPRINTS } from './data/systemDesignData';
import { DSA_PATTERNS } from './data/dsaData';

const NAV_ITEMS: { id: NavView; label: string }[] = [
  { id: 'roadmap', label: 'Roadmap' },
  { id: 'basics', label: 'Basics' },
  { id: 'labs', label: 'Labs' },
  { id: 'watch', label: 'Watch' },
  { id: 'deep-dives', label: 'Quizzes' },
  { id: 'qbank', label: 'Q-Bank' },
  { id: 'system-design', label: 'Design' },
  { id: 'dsa', label: 'DSA' },
];

export default function App() {
  const store = usePrepStore();
  const [activeView, setActiveView] = useState<NavView>('roadmap');
  const [selectedDeepDiveId, setSelectedDeepDiveId] = useState(DEEP_DIVES[0].id);
  const [selectedDesignId, setSelectedDesignId] = useState(SYSTEM_DESIGN_BLUEPRINTS[0].id);
  const [selectedDsaId, setSelectedDsaId] = useState(DSA_PATTERNS[0].id);
  const [watchInitialTrack, setWatchInitialTrack] = useState<'All' | VideoTrack>('All');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [backupOpen, setBackupOpen] = useState(false);

  const navigate = (view: NavView) => {
    setActiveView(view);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openDeepDive = (id: string) => {
    setSelectedDeepDiveId(id);
    navigate('deep-dives');
  };

  const openDesign = (id: string) => {
    setSelectedDesignId(id);
    navigate('system-design');
  };

  const openDsa = (id: string) => {
    setSelectedDsaId(id);
    navigate('dsa');
  };

  const openWatchTrack = (track: 'All' | VideoTrack) => {
    setWatchInitialTrack(track);
    navigate('watch');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      {/* Clean 3-Zone Top Bar */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-[#E2E8F0]">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single wordmark */}
          <button
            type="button"
            onClick={() => navigate('roadmap')}
            className="font-display text-lg font-bold tracking-tight text-[#0F172A] whitespace-nowrap shrink-0 cursor-pointer"
          >
            JVM Atlas
          </button>

          {/* Zone 2: Concise single-word links */}
          <nav
            className="hidden md:flex items-center gap-6 text-sm font-medium"
            aria-label="Primary navigation"
          >
            {NAV_ITEMS.map((item) => {
              const active = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'border-[#1D4ED8] text-[#0F172A]'
                      : 'border-transparent text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => navigate('mock-drill')}
              className="hidden sm:inline-flex items-center px-4 py-2 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Start Mock
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              className="md:hidden p-2 text-[#334155] hover:text-[#0F172A] cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile navigation drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[#E2E8F0] bg-white px-5 py-3 space-y-1">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.id)}
                className={`block w-full text-left px-3 py-2 text-sm font-medium rounded-md cursor-pointer ${
                  activeView === item.id
                    ? 'bg-[#EFF6FF] text-[#1D4ED8]'
                    : 'text-[#334155] hover:bg-[#F8FAFC]'
                }`}
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => navigate('mock-drill')}
              className="block w-full text-left px-3 py-2 text-sm font-semibold rounded-md text-[#1D4ED8] hover:bg-[#EFF6FF] cursor-pointer"
            >
              Mock Drill
            </button>
          </div>
        )}
      </header>

      {/* Main Viewport */}
      <main className="flex-1 w-full max-w-[1280px] mx-auto px-5 sm:px-8 py-8 sm:py-10">
        {activeView === 'roadmap' && (
          <RoadmapView
            state={store.state}
            onToggleTask={store.toggleTask}
            onSetTargetDate={store.setTargetDate}
            onOpenDeepDive={openDeepDive}
            onOpenDesign={openDesign}
            onOpenDsa={openDsa}
            onOpenBasics={() => navigate('basics')}
            onOpenLabs={() => navigate('labs')}
            onOpenWatch={() => openWatchTrack('All')}
            onStartMock={() => navigate('mock-drill')}
          />
        )}

        {activeView === 'basics' && (
          <BasicsView
            quizAnswers={store.state.quizAnswers}
            onAnswerQuiz={store.setQuizAnswer}
          />
        )}

        {activeView === 'labs' && <InteractiveLabsView />}

        {activeView === 'watch' && (
          <WatchLibraryView
            key={watchInitialTrack}
            initialTrack={watchInitialTrack}
            watchedVideos={store.state.watchedVideos}
            onToggleWatched={store.toggleWatchedVideo}
            onOpenDeepDive={openDeepDive}
          />
        )}

        {activeView === 'deep-dives' && (
          <DeepDivesView
            selectedId={selectedDeepDiveId}
            onSelectId={setSelectedDeepDiveId}
            masteryMap={store.state.deepDiveMastery}
            notesMap={store.state.deepDiveNotes}
            quizAnswers={store.state.quizAnswers}
            onSetMastery={store.setDeepDiveMastery}
            onSetNote={store.setDeepDiveNote}
            onAnswerQuiz={store.setQuizAnswer}
            onOpenWatchTrack={openWatchTrack}
          />
        )}

        {activeView === 'qbank' && (
          <QuestionBankView
            practicedMap={store.state.practicedQuestions}
            notesMap={store.state.qbankNotes}
            onTogglePracticed={store.togglePracticedQuestion}
            onSetNote={store.setQbankNote}
          />
        )}

        {activeView === 'system-design' && (
          <SystemDesignView
            selectedId={selectedDesignId}
            onSelectId={setSelectedDesignId}
            completedSteps={store.state.completedDesignSteps}
            onToggleStep={store.toggleDesignStep}
          />
        )}

        {activeView === 'dsa' && (
          <DsaPatternsView
            selectedId={selectedDsaId}
            onSelectId={setSelectedDsaId}
            completedProblems={store.state.completedDsaProblems}
            onToggleProblem={store.toggleDsaProblem}
          />
        )}

        {activeView === 'mock-drill' && (
          <MockDrillView
            ratings={store.state.mockRatings}
            notes={store.state.mockNotes}
            onRate={store.setMockRating}
            onNote={store.setMockNote}
          />
        )}
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-[#E2E8F0] bg-white">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#64748B]">
          <span>JVM Atlas · Senior Java, Spring Boot &amp; Distributed Systems Prep</span>
          <button
            type="button"
            onClick={() => setBackupOpen(true)}
            className="text-[#475569] hover:text-[#0F172A] underline underline-offset-2 cursor-pointer"
          >
            Export or Reset Progress
          </button>
        </div>
      </footer>

      <DataBackupModal
        open={backupOpen}
        state={store.state}
        onClose={() => setBackupOpen(false)}
        onImport={store.importState}
        onReset={store.resetAll}
      />
    </div>
  );
}

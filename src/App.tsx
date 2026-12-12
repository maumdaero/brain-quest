import React, { useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  Brain,
  CheckCircle2,
  CheckSquare,
  Clock,
  Compass,
  Flame,
  PlusCircle,
  Printer,
  RotateCcw,
  Search,
  Shuffle,
  Sparkles,
  Square,
  Star,
} from 'lucide-react';
import { PrintWorksheetModal } from './components/PrintWorksheetModal';
import { ProblemStudio } from './components/ProblemStudio';
import { QuizPlayer } from './components/QuizPlayer';
import { StatsView } from './components/StatsView';
import { CATEGORIES, CATEGORY_LIST, DIFFICULTIES, INITIAL_PROBLEMS } from './data/problems';
import { AppTab, CategoryId, Difficulty, Problem, UserStats } from './types';
import {
  DEFAULT_STATS,
  getLevelInfo,
  loadCustomProblems,
  loadUserStats,
  saveCustomProblems,
  saveUserStats,
} from './utils/storage';

type StatusFilter = 'all' | 'unsolved' | 'solved' | 'wrong' | 'custom';

interface QuizSession {
  queueIds: string[];
  currentIndex: number;
  isWrongReviewMode: boolean;
}

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AppTab>('explore');
  const [stats, setStats] = useState<UserStats>(() => loadUserStats());
  const [customProblems, setCustomProblems] = useState<Problem[]>(() => loadCustomProblems());

  // Filters
  const [categoryFilter, setCategoryFilter] = useState<CategoryId | 'all'>('all');
  const [difficultyFilter, setDifficultyFilter] = useState<Difficulty | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [visibleCount, setVisibleCount] = useState<number>(24);

  // Active Quiz Session
  const [session, setSession] = useState<QuizSession | null>(null);

  // Print Selection & Modal
  const [selectMode, setSelectMode] = useState<boolean>(false);
  const [selectedPrintIds, setSelectedPrintIds] = useState<string[]>([]);
  const [printQueue, setPrintQueue] = useState<{ problems: Problem[]; title: string } | null>(null);

  useEffect(() => {
    saveUserStats(stats);
  }, [stats]);

  useEffect(() => {
    saveCustomProblems(customProblems);
  }, [customProblems]);

  useEffect(() => {
    setVisibleCount(24);
  }, [categoryFilter, difficultyFilter, statusFilter, searchQuery]);

  const allProblems = useMemo(
    () => [...customProblems, ...INITIAL_PROBLEMS],
    [customProblems]
  );

  const wrongProblems = useMemo(
    () =>
      allProblems.filter(
        (p) => stats.progressByProblem[p.id]?.status === 'wrong'
      ),
    [allProblems, stats.progressByProblem]
  );

  const solvedCount = useMemo(
    () =>
      allProblems.filter(
        (p) => stats.progressByProblem[p.id]?.status === 'solved'
      ).length,
    [allProblems, stats.progressByProblem]
  );

  const filteredProblems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allProblems.filter((p) => {
      if (categoryFilter !== 'all' && p.category !== categoryFilter) return false;
      if (difficultyFilter !== 'all' && p.difficulty !== difficultyFilter) return false;
      const prog = stats.progressByProblem[p.id];
      if (statusFilter === 'unsolved' && prog) return false;
      if (statusFilter === 'solved' && prog?.status !== 'solved') return false;
      if (statusFilter === 'wrong' && prog?.status !== 'wrong') return false;
      if (statusFilter === 'custom' && !p.isCustom) return false;
      if (q && !p.title.toLowerCase().includes(q) && !p.prompt.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [allProblems, categoryFilter, difficultyFilter, statusFilter, searchQuery, stats.progressByProblem]);

  const levelInfo = getLevelInfo(stats.xp);

  const startSingleProblem = (problemId: string, listContext?: Problem[]) => {
    const list = listContext && listContext.length > 0 ? listContext : filteredProblems.length > 0 ? filteredProblems : allProblems;
    const ids = list.map((p) => p.id);
    const idx = ids.indexOf(problemId);
    if (idx === -1) {
      setSession({ queueIds: [problemId], currentIndex: 0, isWrongReviewMode: false });
    } else {
      setSession({ queueIds: ids, currentIndex: idx, isWrongReviewMode: false });
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const startRandomChallenge = () => {
    const unsolved = allProblems.filter(
      (p) => stats.progressByProblem[p.id]?.status !== 'solved'
    );
    const pool = unsolved.length > 0 ? unsolved : allProblems;
    const shuffled = [...pool].sort(() => Math.random() - 0.5).map((p) => p.id);
    setSession({ queueIds: shuffled, currentIndex: 0, isWrongReviewMode: false });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const startWrongReviewSession = () => {
    if (wrongProblems.length === 0) return;
    setSession({
      queueIds: wrongProblems.map((p) => p.id),
      currentIndex: 0,
      isWrongReviewMode: true,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCompleteAttempt = (result: {
    problem: Problem;
    isCorrect: boolean;
    userAnswer: string;
    hintsUsed: number;
    timeSpentSec: number;
    timedOut: boolean;
    xpEarned: number;
  }) => {
    setStats((prev) => {
      const prevProg = prev.progressByProblem[result.problem.id];
      const wasAlreadySolved = prevProg?.status === 'solved';

      const newStreak = result.isCorrect ? prev.currentStreak + 1 : 0;
      const newBestStreak = Math.max(prev.bestStreak, newStreak);

      const starGain = result.isCorrect && !wasAlreadySolved ? DIFFICULTIES[result.problem.difficulty].stars : 0;
      const actualXpGain = result.isCorrect
        ? wasAlreadySolved
          ? Math.round(result.xpEarned * 0.4)
          : result.xpEarned
        : 0;

      const updatedProgress = {
        ...prev.progressByProblem,
        [result.problem.id]: {
          status: result.isCorrect
            ? ('solved' as const)
            : wasAlreadySolved
            ? ('solved' as const)
            : ('wrong' as const),
          attempts: (prevProg?.attempts ?? 0) + 1,
          bestTimeSec: result.isCorrect
            ? prevProg?.bestTimeSec !== undefined
              ? Math.min(prevProg.bestTimeSec, result.timeSpentSec)
              : result.timeSpentSec
            : prevProg?.bestTimeSec,
          lastUserAnswer: result.userAnswer,
          lastAttemptAt: Date.now(),
          solvedWithoutHints:
            (prevProg?.solvedWithoutHints ?? false) ||
            (result.isCorrect && result.hintsUsed === 0),
        },
      };

      const record = {
        id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        problemId: result.problem.id,
        problemTitle: result.problem.title,
        category: result.problem.category,
        difficulty: result.problem.difficulty,
        isCorrect: result.isCorrect,
        userAnswer: result.userAnswer,
        hintsUsed: result.hintsUsed,
        timeSpentSec: result.timeSpentSec,
        timedOut: result.timedOut,
        xpEarned: actualXpGain,
        timestamp: Date.now(),
      };

      return {
        xp: prev.xp + actualXpGain,
        stars: prev.stars + starGain,
        currentStreak: newStreak,
        bestStreak: newBestStreak,
        progressByProblem: updatedProgress,
        history: [record, ...prev.history].slice(0, 100),
      };
    });
  };

  const handleSaveCustomProblem = (problem: Problem) => {
    setCustomProblems((prev) => {
      const idx = prev.findIndex((p) => p.id === problem.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = problem;
        return next;
      }
      return [problem, ...prev];
    });
  };

  const handleDeleteCustomProblem = (id: string) => {
    setCustomProblems((prev) => prev.filter((p) => p.id !== id));
  };

  const handleImportProblems = (imported: Problem[]) => {
    setCustomProblems((prev) => {
      const map = new Map(prev.map((p) => [p.id, p]));
      for (const item of imported) {
        map.set(item.id, item);
      }
      return Array.from(map.values());
    });
  };

  const handleResetStats = () => {
    setStats(DEFAULT_STATS);
  };

  const toggleSelectForPrint = (id: string) => {
    setSelectedPrintIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const openPrintForSingle = (problem: Problem) => {
    setPrintQueue({
      problems: [problem],
      title: `두뇌탐험대 - ${problem.title}`,
    });
  };

  const openPrintForSelected = () => {
    const idSet = new Set(selectedPrintIds);
    const chosen = allProblems.filter((p) => idSet.has(p.id));
    if (chosen.length === 0) return;
    setPrintQueue({
      problems: chosen,
      title: `두뇌탐험대 사고력 학습지 (${chosen.length}문제)`,
    });
  };

  const openPrintForWrong = () => {
    if (wrongProblems.length === 0) return;
    setPrintQueue({
      problems: wrongProblems,
      title: `두뇌탐험대 오답 복습 학습지 (${wrongProblems.length}문제)`,
    });
  };

  const activeProblem = useMemo(() => {
    if (!session) return null;
    const id = session.queueIds[session.currentIndex];
    return allProblems.find((p) => p.id === id) ?? null;
  }, [session, allProblems]);

  const hasNextInQueue = session !== null && session.currentIndex < session.queueIds.length - 1;

  const overallPercent =
    allProblems.length > 0 ? Math.round((solvedCount / allProblems.length) * 100) : 0;

  return (
    <div className="app-root">
      {/* Top Game Navbar */}
      <header className="top-navbar">
        <div className="navbar-inner">
          <button
            className="brand-logo"
            onClick={() => {
              setSession(null);
              setActiveTab('explore');
            }}
          >
            <div className="brand-icon">
              <Brain size={24} />
            </div>
            <div className="brand-text">
              <span className="brand-name">두뇌탐험대</span>
              <span className="brand-tag">사고력 수학 · 논리 퍼즐</span>
            </div>
          </button>

          <nav className="nav-tabs" aria-label="메인 메뉴">
            <button
              className={`nav-tab ${!session && activeTab === 'explore' ? 'nav-tab-active' : ''}`}
              onClick={() => {
                setSession(null);
                setActiveTab('explore');
              }}
            >
              <Compass size={17} />
              <span>문제 탐험</span>
            </button>

            <button
              className={`nav-tab ${!session && activeTab === 'wrong' ? 'nav-tab-active' : ''}`}
              onClick={() => {
                setSession(null);
                setActiveTab('wrong');
              }}
            >
              <RotateCcw size={17} />
              <span>오답 노트</span>
              {wrongProblems.length > 0 && (
                <span className="nav-badge">{wrongProblems.length}</span>
              )}
            </button>

            <button
              className={`nav-tab ${!session && activeTab === 'stats' ? 'nav-tab-active' : ''}`}
              onClick={() => {
                setSession(null);
                setActiveTab('stats');
              }}
            >
              <BarChart3 size={17} />
              <span>내 기록</span>
            </button>

            <button
              className={`nav-tab ${!session && activeTab === 'studio' ? 'nav-tab-active' : ''}`}
              onClick={() => {
                setSession(null);
                setActiveTab('studio');
              }}
            >
              <PlusCircle size={17} />
              <span>문제 만들기</span>
            </button>

            <a
              href="https://maumdaero.github.io/"
              className="nav-tab nav-tab-hub"
              title="마음대로 전체 웹 모음으로 이동"
            >
              <span>🏠 전체 웹 모음</span>
            </a>
          </nav>

          {/* Status Chips */}
          <div className="status-chips">
            <div className="stat-chip chip-streak" title="연속 정답 스트릭">
              <Flame size={16} />
              <span>{stats.currentStreak}</span>
            </div>
            <div className="stat-chip chip-stars" title="획득한 별">
              <Star size={16} />
              <span>{stats.stars}</span>
            </div>
            <div className="stat-chip chip-level" title={`${levelInfo.title} (${stats.xp} XP)`}>
              <Sparkles size={15} />
              <span>Lv.{levelInfo.level}</span>
            </div>
          </div>
        </div>
      </header>

      <main className={`main-content ${session ? 'main-content-quiz' : ''}`}>
        {/* Quiz Player Mode */}
        {session && activeProblem ? (
          <QuizPlayer
            problem={activeProblem}
            queueIndex={session.currentIndex}
            queueTotal={session.queueIds.length}
            isWrongReviewMode={session.isWrongReviewMode}
            onCompleteAttempt={handleCompleteAttempt}
            onBack={() => setSession(null)}
            onPrintProblem={openPrintForSingle}
            onNext={
              hasNextInQueue
                ? () =>
                    setSession((prev) =>
                      prev ? { ...prev, currentIndex: prev.currentIndex + 1 } : null
                    )
                : undefined
            }
          />
        ) : (
          <>
            {/* TAB 1: EXPLORE */}
            {activeTab === 'explore' && (
              <div className="explore-view">
                {/* Colorful Hero Banner */}
                <section className="hero-banner">
                  <div className="hero-left">
                    <div className="hero-eyebrow">🚀 오늘의 두뇌 워밍업</div>
                    <h1 className="hero-title">
                      재미있게 풀고, 쑥쑥 자라는
                      <br />
                      <span>사고력 수학 & 논리 퍼즐!</span>
                    </h1>
                    <p className="hero-desc">
                      힌트 없이 도전하면 보너스 XP를 받아요. 틀려도 괜찮아요 — 오답 노트에서 다시 정복할 수 있어요!
                    </p>
                    <div className="hero-actions">
                      <button className="btn-game btn-yellow" onClick={startRandomChallenge}>
                        <Shuffle size={18} />
                        랜덤 문제 도전하기
                      </button>
                      {wrongProblems.length > 0 && (
                        <button className="btn-game btn-coral" onClick={startWrongReviewSession}>
                          <RotateCcw size={18} />
                          오답 {wrongProblems.length}개 복습하기
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="hero-progress-card">
                    <div className="hero-prog-top">
                      <span>🏆 나의 탐험 진도</span>
                      <strong>{overallPercent}%</strong>
                    </div>
                    <div className="hero-prog-bar">
                      <div className="hero-prog-fill" style={{ width: `${overallPercent}%` }} />
                    </div>
                    <div className="hero-prog-meta">
                      <span>해결 완료: {solvedCount} / {allProblems.length}문제</span>
                      <span>{levelInfo.title} · {stats.xp} XP</span>
                    </div>
                  </div>
                </section>

                {/* Category Filter Tabs */}
                <section className="filter-section">
                  <div className="category-pills">
                    <button
                      className={`cat-pill ${categoryFilter === 'all' ? 'cat-pill-active' : ''}`}
                      onClick={() => setCategoryFilter('all')}
                    >
                      🌈 전체 ({allProblems.length})
                    </button>
                    {CATEGORY_LIST.map((cat) => {
                      const count = allProblems.filter((p) => p.category === cat.id).length;
                      const isActive = categoryFilter === cat.id;
                      return (
                        <button
                          key={cat.id}
                          className={`cat-pill ${isActive ? 'cat-pill-active' : ''}`}
                          style={
                            isActive
                              ? {
                                  backgroundColor: cat.color,
                                  borderColor: cat.color,
                                  color: '#fff',
                                }
                              : undefined
                          }
                          onClick={() => setCategoryFilter(cat.id)}
                        >
                          {cat.emoji} {cat.label} ({count})
                        </button>
                      );
                    })}
                  </div>

                  <div className="filter-bar-row">
                    <div className="filter-group">
                      {(['all', 'easy', 'medium', 'hard'] as const).map((d) => (
                        <button
                          key={d}
                          className={`mini-filter-btn ${difficultyFilter === d ? 'active' : ''}`}
                          onClick={() => setDifficultyFilter(d)}
                        >
                          {d === 'all'
                            ? '모든 난이도'
                            : `${'★'.repeat(DIFFICULTIES[d].stars)} ${DIFFICULTIES[d].label}`}
                        </button>
                      ))}
                    </div>

                    <div className="filter-group">
                      {(
                        [
                          { id: 'all', label: '전체 상태' },
                          { id: 'unsolved', label: '안 푼 문제' },
                          { id: 'solved', label: '완료' },
                          { id: 'wrong', label: '오답' },
                          { id: 'custom', label: '내 문제' },
                        ] as const
                      ).map((st) => (
                        <button
                          key={st.id}
                          className={`mini-filter-btn ${statusFilter === st.id ? 'active' : ''}`}
                          onClick={() => setStatusFilter(st.id)}
                        >
                          {st.label}
                        </button>
                      ))}
                    </div>

                    <div className="search-input-wrap">
                      <Search size={16} />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="문제 제목·키워드 검색..."
                      />
                    </div>
                  </div>
                </section>

                {/* Problem Grid */}
                {filteredProblems.length === 0 ? (
                  <div className="empty-state-card">
                    <div className="empty-emoji">🔎</div>
                    <h3>조건에 맞는 문제가 없어요!</h3>
                    <p>필터를 초기화하거나 직접 새 문제를 만들어 보세요.</p>
                    <button
                      className="btn-game btn-primary"
                      onClick={() => {
                        setCategoryFilter('all');
                        setDifficultyFilter('all');
                        setStatusFilter('all');
                        setSearchQuery('');
                      }}
                    >
                      필터 초기화
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="list-summary-row">
                      <span>
                        총 <strong>{filteredProblems.length}개</strong>의 문제 중{' '}
                        <strong>{Math.min(visibleCount, filteredProblems.length)}개</strong> 표시 중
                      </span>
                      <button
                        type="button"
                        className={`btn-print-toggle ${selectMode ? 'active' : ''}`}
                        onClick={() => {
                          setSelectMode((prev) => {
                            if (prev) setSelectedPrintIds([]);
                            return !prev;
                          });
                        }}
                      >
                        <Printer size={15} />
                        <span>{selectMode ? '인쇄 선택 닫기' : '여러 문제 인쇄 선택'}</span>
                      </button>
                    </div>

                    {selectMode && (
                      <div className="print-select-bar">
                        <div className="print-select-info">
                          <strong>{selectedPrintIds.length}개</strong> 선택됨
                          <span className="print-select-hint">카드를 눌러 인쇄할 문제를 골라 주세요.</span>
                        </div>
                        <div className="print-select-actions">
                          <button
                            type="button"
                            className="btn-mini"
                            onClick={() => {
                              const firstTen = filteredProblems.slice(0, 10).map((p) => p.id);
                              setSelectedPrintIds(firstTen);
                            }}
                          >
                            앞 10문제 선택
                          </button>
                          <button
                            type="button"
                            className="btn-mini"
                            onClick={() => setSelectedPrintIds(filteredProblems.map((p) => p.id))}
                          >
                            필터 전체 ({filteredProblems.length})
                          </button>
                          <button
                            type="button"
                            className="btn-mini"
                            onClick={() => setSelectedPrintIds([])}
                          >
                            선택 해제
                          </button>
                          <button
                            type="button"
                            className="btn-game btn-primary btn-sm"
                            disabled={selectedPrintIds.length === 0}
                            onClick={openPrintForSelected}
                          >
                            <Printer size={15} />
                            선택한 {selectedPrintIds.length}문제 인쇄
                          </button>
                        </div>
                      </div>
                    )}

                    <div className="problem-grid">
                      {filteredProblems.slice(0, visibleCount).map((p) => {
                        const cat = CATEGORIES[p.category];
                        const diff = DIFFICULTIES[p.difficulty];
                        const prog = stats.progressByProblem[p.id];
                        const isSelectedForPrint = selectedPrintIds.includes(p.id);
                        return (
                          <article
                            key={p.id}
                            className={`problem-card ${prog?.status === 'solved' ? 'card-solved' : ''} ${prog?.status === 'wrong' ? 'card-wrong' : ''} ${selectMode && isSelectedForPrint ? 'card-print-selected' : ''}`}
                            onClick={() => {
                              if (selectMode) {
                                toggleSelectForPrint(p.id);
                              } else {
                                startSingleProblem(p.id, filteredProblems);
                              }
                            }}
                          >
                            <div className="problem-card-top">
                              <div className="card-top-left">
                                {selectMode && (
                                  <span className={`print-checkbox-icon ${isSelectedForPrint ? 'checked' : ''}`}>
                                    {isSelectedForPrint ? <CheckSquare size={18} /> : <Square size={18} />}
                                  </span>
                                )}
                                <span
                                  className="pill-xs"
                                  style={{ backgroundColor: cat.bgSoft, color: cat.color }}
                                >
                                  {cat.emoji} {cat.label}
                                </span>
                              </div>
                              <div className="problem-status-tags">
                                {p.isCustom && <span className="pill-xs pill-purple">내 문제</span>}
                                {prog?.status === 'solved' && (
                                  <span className="status-badge badge-solved">
                                    <CheckCircle2 size={13} /> 완료
                                  </span>
                                )}
                                {prog?.status === 'wrong' && (
                                  <span className="status-badge badge-wrong">
                                    <RotateCcw size={13} /> 오답
                                  </span>
                                )}
                                {!selectMode && (
                                  <button
                                    type="button"
                                    className="card-print-icon-btn"
                                    title="이 문제 1개 인쇄"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      openPrintForSingle(p);
                                    }}
                                  >
                                    <Printer size={14} />
                                  </button>
                                )}
                              </div>
                            </div>

                          <h3 className="problem-card-title">{p.title}</h3>
                          <p className="problem-card-preview">{p.prompt}</p>

                          <div className="problem-card-footer">
                            <div className="card-meta-left">
                              <span
                                className="diff-tag"
                                style={{ backgroundColor: diff.bgSoft, color: diff.color }}
                              >
                                {'★'.repeat(diff.stars)} {diff.label}
                              </span>
                              <span className="time-tag">
                                <Clock size={13} /> {p.timeLimitSec}초
                              </span>
                            </div>
                            <span className="card-xp">+{diff.baseXp} XP</span>
                          </div>
                        </article>
                      );
                    })}
                    </div>

                    {visibleCount < filteredProblems.length && (
                      <div className="load-more-row">
                        <button
                          type="button"
                          className="btn-game btn-primary"
                          onClick={() => setVisibleCount((prev) => prev + 24)}
                        >
                          문제 더 보기 (+24개 · {filteredProblems.length - visibleCount}개 남음)
                        </button>
                        <button
                          type="button"
                          className="btn-soft"
                          onClick={() => setVisibleCount(filteredProblems.length)}
                        >
                          전체 {filteredProblems.length}개 펼치기
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>
            )}

            {/* TAB 2: WRONG ANSWERS */}
            {activeTab === 'wrong' && (
              <div className="wrong-view">
                <div className="wrong-hero">
                  <div>
                    <h2>🔁 오답 노트 · 약점 정복실</h2>
                    <p>틀렸던 문제를 다시 풀어서 맞히면 오답 노트에서 멋지게 졸업할 수 있어요!</p>
                  </div>
                  {wrongProblems.length > 0 && (
                    <div className="wrong-hero-actions">
                      <button className="btn-game btn-yellow" onClick={openPrintForWrong}>
                        <Printer size={18} />
                        오답 학습지 인쇄
                      </button>
                      <button className="btn-game btn-coral" onClick={startWrongReviewSession}>
                        <RotateCcw size={18} />
                        오답 {wrongProblems.length}문제 연속 풀기
                      </button>
                    </div>
                  )}
                </div>

                {wrongProblems.length === 0 ? (
                  <div className="empty-state-card">
                    <div className="empty-emoji">🌟</div>
                    <h3>오답 노트가 비어 있어요!</h3>
                    <p>아직 틀린 문제가 없거나, 모든 오답을 완벽하게 정복했어요!</p>
                    <button
                      className="btn-game btn-primary"
                      onClick={() => setActiveTab('explore')}
                    >
                      문제 탐험하러 가기
                    </button>
                  </div>
                ) : (
                  <div className="problem-grid">
                    {wrongProblems.map((p) => {
                      const cat = CATEGORIES[p.category];
                      const diff = DIFFICULTIES[p.difficulty];
                      const prog = stats.progressByProblem[p.id];
                      return (
                        <article
                          key={p.id}
                          className="problem-card card-wrong"
                          onClick={() => startSingleProblem(p.id, wrongProblems)}
                        >
                          <div className="problem-card-top">
                            <span
                              className="pill-xs"
                              style={{ backgroundColor: cat.bgSoft, color: cat.color }}
                            >
                              {cat.emoji} {cat.label}
                            </span>
                            <span className="status-badge badge-wrong">
                              시도 {prog?.attempts ?? 1}회
                            </span>
                          </div>
                          <h3 className="problem-card-title">{p.title}</h3>
                          <p className="wrong-last-ans">
                            이전 답안: <strong>{prog?.lastUserAnswer ?? '-'}</strong>
                          </p>
                          <div className="problem-card-footer">
                            <span
                              className="diff-tag"
                              style={{ backgroundColor: diff.bgSoft, color: diff.color }}
                            >
                              {'★'.repeat(diff.stars)} {diff.label}
                            </span>
                            <span className="retry-cta">다시 도전 →</span>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* TAB 3: STATS */}
            {activeTab === 'stats' && (
              <StatsView
                problems={allProblems}
                stats={stats}
                onSelectProblem={(id) => startSingleProblem(id, allProblems)}
                onResetStats={handleResetStats}
              />
            )}

            {/* TAB 4: PROBLEM STUDIO */}
            {activeTab === 'studio' && (
              <ProblemStudio
                customProblems={customProblems}
                onSaveProblem={handleSaveCustomProblem}
                onDeleteProblem={handleDeleteCustomProblem}
                onImportProblems={handleImportProblems}
                onPlayProblem={(id) => startSingleProblem(id, allProblems)}
              />
            )}
          </>
        )}
      </main>

      {/* Mobile Bottom Navigation Bar */}
      {!session && (
        <nav className="mobile-bottom-nav" aria-label="모바일 하단 메뉴">
          <button
            className={`mobile-nav-item ${activeTab === 'explore' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('explore');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          >
            <Compass size={21} />
            <span>탐험</span>
          </button>

          <button
            className={`mobile-nav-item ${activeTab === 'wrong' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('wrong');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          >
            <span className="mobile-nav-icon-wrap">
              <RotateCcw size={21} />
              {wrongProblems.length > 0 && (
                <span className="mobile-nav-badge">{wrongProblems.length}</span>
              )}
            </span>
            <span>오답</span>
          </button>

          <button
            className={`mobile-nav-item ${activeTab === 'stats' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('stats');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          >
            <BarChart3 size={21} />
            <span>기록</span>
          </button>

          <button
            className={`mobile-nav-item ${activeTab === 'studio' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('studio');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          >
            <PlusCircle size={21} />
            <span>만들기</span>
          </button>
        </nav>
      )}

      {/* Print Worksheet Preview Modal */}
      {printQueue && (
        <PrintWorksheetModal
          problems={printQueue.problems}
          defaultTitle={printQueue.title}
          onClose={() => setPrintQueue(null)}
        />
      )}
    </div>
  );
};

export default App;

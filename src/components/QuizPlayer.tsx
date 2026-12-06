import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Lightbulb,
  Pause,
  Play,
  Printer,
  RotateCcw,
  Sparkles,
  TimerOff,
  XCircle,
  BookOpen,
} from 'lucide-react';
import { CATEGORIES, DIFFICULTIES } from '../data/problems';
import { Problem } from '../types';
import { checkProblemAnswer } from '../utils/storage';
import { ConfettiBurst } from './ConfettiBurst';
import { ProblemDiagram } from './ProblemDiagram';

interface QuizPlayerProps {
  problem: Problem;
  queueIndex?: number;
  queueTotal?: number;
  isWrongReviewMode?: boolean;
  onCompleteAttempt: (result: {
    problem: Problem;
    isCorrect: boolean;
    userAnswer: string;
    hintsUsed: number;
    timeSpentSec: number;
    timedOut: boolean;
    xpEarned: number;
  }) => void;
  onBack: () => void;
  onNext?: () => void;
  onPrintProblem?: (problem: Problem) => void;
}

export const QuizPlayer: React.FC<QuizPlayerProps> = ({
  problem,
  queueIndex,
  queueTotal,
  isWrongReviewMode = false,
  onCompleteAttempt,
  onBack,
  onNext,
  onPrintProblem,
}) => {
  const cat = CATEGORIES[problem.category];
  const diff = DIFFICULTIES[problem.difficulty];

  const [selectedChoice, setSelectedChoice] = useState<string>('');
  const [shortInput, setShortInput] = useState<string>('');
  const [revealedHints, setRevealedHints] = useState<number>(0);

  const [timerEnabled, setTimerEnabled] = useState<boolean>(true);
  const [paused, setPaused] = useState<boolean>(false);
  const [secondsLeft, setSecondsLeft] = useState<number>(problem.timeLimitSec);
  const [elapsedSec, setElapsedSec] = useState<number>(0);
  const [timedOut, setTimedOut] = useState<boolean>(false);

  const [phase, setPhase] = useState<'solving' | 'correct' | 'wrong'>('solving');
  const [showExplanation, setShowExplanation] = useState<boolean>(false);
  const [earnedXp, setEarnedXp] = useState<number>(0);
  const [showConfetti, setShowConfetti] = useState<boolean>(false);
  const [attemptRecordedForThisRun, setAttemptRecordedForThisRun] = useState<boolean>(false);

  const inputRef = useRef<HTMLInputElement | null>(null);

  // Reset state whenever problem changes
  useEffect(() => {
    setSelectedChoice('');
    setShortInput('');
    setRevealedHints(0);
    setSecondsLeft(problem.timeLimitSec);
    setElapsedSec(0);
    setTimedOut(false);
    setPaused(false);
    setPhase('solving');
    setShowExplanation(false);
    setEarnedXp(0);
    setShowConfetti(false);
    setAttemptRecordedForThisRun(false);
  }, [problem.id, problem.timeLimitSec]);

  // Countdown & elapsed timer
  useEffect(() => {
    if (phase !== 'solving' || paused) return;
    const id = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
      if (timerEnabled) {
        setSecondsLeft((prev) => {
          if (prev <= 1) {
            setTimedOut(true);
            return 0;
          }
          return prev - 1;
        });
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase, paused, timerEnabled]);

  // Keyboard shortcuts for choice questions (1-4)
  useEffect(() => {
    if (phase !== 'solving' || problem.format !== 'choice' || !problem.choices) return;
    const handler = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const num = Number(e.key);
      if (num >= 1 && num <= problem.choices!.length) {
        setSelectedChoice(problem.choices![num - 1]);
      } else if (e.key === 'Enter' && selectedChoice) {
        handleSubmit();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  });

  const currentAnswer = problem.format === 'choice' ? selectedChoice : shortInput;

  const handleSubmit = () => {
    if (!currentAnswer.trim()) return;
    const isCorrect = checkProblemAnswer(problem, currentAnswer);

    let xp = 0;
    if (isCorrect) {
      const base = diff.baseXp;
      const hintPenalty = revealedHints * 5;
      const noHintBonus = revealedHints === 0 ? 20 : 0;
      const speedBonus = timerEnabled && !timedOut && secondsLeft >= problem.timeLimitSec * 0.4 ? 10 : 0;
      xp = Math.max(10, base - hintPenalty + noHintBonus + speedBonus);
      setEarnedXp(xp);
      setPhase('correct');
      setShowExplanation(true);
      setShowConfetti(true);
      window.setTimeout(() => setShowConfetti(false), 2400);
    } else {
      setPhase('wrong');
    }

    if (!attemptRecordedForThisRun || isCorrect) {
      onCompleteAttempt({
        problem,
        isCorrect,
        userAnswer: currentAnswer.trim(),
        hintsUsed: revealedHints,
        timeSpentSec: elapsedSec,
        timedOut,
        xpEarned: xp,
      });
      setAttemptRecordedForThisRun(true);
    }
  };

  const handleRetry = () => {
    setSelectedChoice('');
    setShortInput('');
    setPhase('solving');
    setShowExplanation(false);
    window.setTimeout(() => inputRef.current?.focus(), 50);
  };

  const handleRevealNextHint = () => {
    if (revealedHints < problem.hints.length) {
      setRevealedHints((prev) => prev + 1);
    }
  };

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const timerRatio = problem.timeLimitSec > 0 ? secondsLeft / problem.timeLimitSec : 0;
  const timerState = !timerEnabled
    ? 'off'
    : timedOut || secondsLeft <= 10
    ? 'danger'
    : timerRatio <= 0.35
    ? 'warn'
    : 'safe';

  return (
    <div className="quiz-shell">
      <ConfettiBurst active={showConfetti} />

      {/* Top Bar */}
      <div className="quiz-topbar">
        <button className="btn-ghost quiz-back-btn" onClick={onBack}>
          <ArrowLeft size={18} />
          <span>목록으로</span>
        </button>

        <div className="quiz-badges">
          {isWrongReviewMode && <span className="pill pill-rose">🔁 오답 복습 모드</span>}
          {queueIndex !== undefined && queueTotal !== undefined && (
            <span className="pill pill-slate">
              {queueIndex + 1} / {queueTotal}
            </span>
          )}
          <span
            className="pill"
            style={{ backgroundColor: cat.bgSoft, color: cat.color, borderColor: cat.borderColor }}
          >
            {cat.emoji} {cat.label}
          </span>
          <span className="pill" style={{ backgroundColor: diff.bgSoft, color: diff.color }}>
            {'★'.repeat(diff.stars)} {diff.label}
          </span>
        </div>

        {/* Timer Widget */}
        <div className={`timer-widget timer-${timerState}`}>
          {timerEnabled ? (
            <>
              <Clock size={17} />
              <span className="timer-digits">{timedOut ? '시간 초과' : formatTime(secondsLeft)}</span>
              {phase === 'solving' && !timedOut && (
                <button
                  className="timer-icon-btn"
                  onClick={() => setPaused((p) => !p)}
                  title={paused ? '계속하기' : '일시정지'}
                >
                  {paused ? <Play size={14} /> : <Pause size={14} />}
                </button>
              )}
              <button
                className="timer-icon-btn"
                onClick={() => setTimerEnabled(false)}
                title="타이머 끄기 (자유 모드)"
              >
                <TimerOff size={14} />
              </button>
            </>
          ) : (
            <button
              className="timer-free-btn"
              onClick={() => {
                setTimerEnabled(true);
                setTimedOut(false);
                setSecondsLeft(problem.timeLimitSec);
              }}
            >
              <Clock size={15} />
              <span>자유 모드 · 타이머 켜기</span>
            </button>
          )}
        </div>
      </div>

      {/* Timer Progress Bar */}
      {timerEnabled && (
        <div className="timer-bar-track">
          <div
            className={`timer-bar-fill timer-bar-${timerState}`}
            style={{ width: `${Math.max(0, Math.min(100, timerRatio * 100))}%` }}
          />
        </div>
      )}

      {timedOut && phase === 'solving' && (
        <div className="timeout-banner">
          ⏰ 제한 시간이 끝났어요! 그래도 포기하지 말고 끝까지 풀어서 정답을 맞혀 볼까요?
        </div>
      )}

      {/* Main Problem Card */}
      <div className="quiz-card">
        <div className="quiz-card-header">
          <h1 className="quiz-title">{problem.title}</h1>
          <div className="quiz-card-header-right">
            {problem.isCustom && <span className="pill pill-purple">✨ 내가 만든 문제</span>}
            {onPrintProblem && (
              <button
                type="button"
                className="btn-print-inline"
                onClick={() => onPrintProblem(problem)}
                title="이 문제 인쇄 / PDF 저장"
              >
                <Printer size={15} />
                <span>인쇄</span>
              </button>
            )}
          </div>
        </div>

        <div className="quiz-prompt">
          {problem.prompt.split('\n').map((line, idx) => (
            <p key={idx} className={line.trim() === '' ? 'prompt-spacer' : 'prompt-line'}>
              {line}
            </p>
          ))}
        </div>

        {problem.diagram && <ProblemDiagram type={problem.diagram} />}

        {/* Answer Area */}
        <div className="answer-section">
          {problem.format === 'choice' && problem.choices ? (
            <div className="choice-grid">
              {problem.choices.map((choice, idx) => {
                const isSelected = selectedChoice === choice;
                const isCorrectChoice = phase !== 'solving' && choice === problem.answer;
                const isWrongSelected = phase === 'wrong' && isSelected && choice !== problem.answer;
                let stateClass = '';
                if (phase === 'correct' && isCorrectChoice) stateClass = 'choice-correct';
                else if (isWrongSelected) stateClass = 'choice-wrong';
                else if (showExplanation && isCorrectChoice) stateClass = 'choice-correct';
                else if (isSelected) stateClass = 'choice-selected';

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={phase !== 'solving'}
                    className={`choice-btn ${stateClass}`}
                    onClick={() => setSelectedChoice(choice)}
                  >
                    <span className="choice-badge">{idx + 1}</span>
                    <span className="choice-text">{choice}</span>
                  </button>
                );
              })}
            </div>
          ) : (
            <form
              className="short-answer-form"
              onSubmit={(e) => {
                e.preventDefault();
                if (phase === 'solving') handleSubmit();
              }}
            >
              <input
                ref={inputRef}
                type="text"
                className="short-input"
                value={shortInput}
                disabled={phase !== 'solving'}
                onChange={(e) => setShortInput(e.target.value)}
                placeholder={problem.inputUnit ? `정답 입력 (${problem.inputUnit})` : '정답을 입력하세요'}
                autoFocus
              />
              {phase === 'solving' && (
                <button
                  type="submit"
                  className="btn-game btn-primary"
                  disabled={!shortInput.trim()}
                >
                  정답 확인!
                </button>
              )}
            </form>
          )}

          {problem.format === 'choice' && phase === 'solving' && (
            <div className="submit-row">
              <button
                type="button"
                className="btn-game btn-primary btn-lg"
                disabled={!selectedChoice}
                onClick={handleSubmit}
              >
                정답 제출하기
              </button>
            </div>
          )}
        </div>

        {/* Step-by-Step Hint Section */}
        {problem.hints.length > 0 && (
          <div className="hint-zone">
            <div className="hint-header">
              <div className="hint-title">
                <Lightbulb size={19} className="hint-bulb-icon" />
                <span>단계별 힌트</span>
                <span className="hint-count">
                  ({revealedHints} / {problem.hints.length})
                </span>
              </div>
              {revealedHints < problem.hints.length && phase !== 'correct' && (
                <button type="button" className="btn-hint" onClick={handleRevealNextHint}>
                  💡 {revealedHints + 1}단계 힌트 열기
                </button>
              )}
            </div>

            {revealedHints === 0 ? (
              <p className="hint-empty">
                힌트 없이 맞히면 <strong>+20 노힌트 보너스 XP</strong>를 받을 수 있어요! 막힐 때만 살짝 열어 보세요.
              </p>
            ) : (
              <div className="hint-list">
                {problem.hints.slice(0, revealedHints).map((hint, idx) => (
                  <div key={idx} className="hint-item">
                    <span className="hint-step-tag">{idx + 1}단계</span>
                    <p>{hint}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Result Feedback Banner */}
        {phase === 'correct' && (
          <div className="feedback-box feedback-correct">
            <div className="feedback-head">
              <CheckCircle2 size={28} />
              <div>
                <h3>정답이에요! 정말 훌륭한 사고력이에요! 🎉</h3>
                <p>
                  소요 시간 <strong>{elapsedSec}초</strong> · 힌트 <strong>{revealedHints}회</strong> 사용
                </p>
              </div>
              <div className="xp-reward-pill">
                <Sparkles size={16} />+{earnedXp} XP
              </div>
            </div>
          </div>
        )}

        {phase === 'wrong' && (
          <div className="feedback-box feedback-wrong">
            <div className="feedback-head">
              <XCircle size={28} />
              <div>
                <h3>아쉬워요! 조금만 더 생각해 볼까요?</h3>
                <p>
                  입력한 답: <strong>{currentAnswer}</strong> · 오답 노트에 자동 저장되었어요.
                </p>
              </div>
            </div>
            <div className="feedback-actions">
              <button type="button" className="btn-game btn-amber" onClick={handleRetry}>
                <RotateCcw size={16} />
                다시 풀어보기
              </button>
              {!showExplanation && (
                <button
                  type="button"
                  className="btn-soft"
                  onClick={() => setShowExplanation(true)}
                >
                  <BookOpen size={16} />
                  정답 & 풀이 해설 보기
                </button>
              )}
            </div>
          </div>
        )}

        {/* Detailed Explanation Card */}
        {showExplanation && (
          <div className="explanation-card">
            <div className="explanation-header">
              <span className="exp-badge">📖 자세한 풀이 해설</span>
              <span className="exp-answer">정답: {problem.answer}</span>
            </div>
            <ol className="explanation-steps">
              {problem.explanationSteps.map((step, i) => (
                <li key={i}>{step}</li>
              ))}
            </ol>
            <div className="strategy-box">
              <strong>🧠 핵심 사고력 전략:</strong> {problem.keyStrategy}
            </div>
          </div>
        )}

        {/* Bottom Navigation */}
        {(phase === 'correct' || showExplanation) && (
          <div className="quiz-footer-nav">
            <button type="button" className="btn-soft" onClick={onBack}>
              문제 목록으로
            </button>
            {onNext && (
              <button type="button" className="btn-game btn-emerald" onClick={onNext}>
                <span>다음 문제 도전</span>
                <ArrowRight size={18} />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

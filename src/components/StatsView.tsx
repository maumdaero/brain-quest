import React, { useState } from 'react';
import {
  Award,
  CheckCircle2,
  Clock,
  Flame,
  RotateCcw,
  Star,
  Target,
  Trash2,
  XCircle,
} from 'lucide-react';
import { CATEGORIES, CATEGORY_LIST, DIFFICULTIES } from '../data/problems';
import { Difficulty, Problem, UserStats } from '../types';
import { getLevelInfo } from '../utils/storage';

interface StatsViewProps {
  problems: Problem[];
  stats: UserStats;
  onSelectProblem: (problemId: string) => void;
  onResetStats: () => void;
}

export const StatsView: React.FC<StatsViewProps> = ({
  problems,
  stats,
  onSelectProblem,
  onResetStats,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);

  const levelInfo = getLevelInfo(stats.xp);
  const solvedCount = problems.filter((p) => stats.progressByProblem[p.id]?.status === 'solved').length;
  const totalAttempts = stats.history.length;
  const correctAttempts = stats.history.filter((h) => h.isCorrect).length;
  const accuracy = totalAttempts > 0 ? Math.round((correctAttempts / totalAttempts) * 100) : 0;

  const difficulties: Difficulty[] = ['easy', 'medium', 'hard'];

  const formatDateTime = (ts: number) => {
    const d = new Date(ts);
    const month = d.getMonth() + 1;
    const day = d.getDate();
    const hour = d.getHours().toString().padStart(2, '0');
    const min = d.getMinutes().toString().padStart(2, '0');
    return `${month}/${day} ${hour}:${min}`;
  };

  return (
    <div className="stats-container">
      {/* Level & Hero Summary */}
      <div className="stats-hero-card">
        <div className="stats-level-left">
          <div className="level-medallion">Lv.{levelInfo.level}</div>
          <div>
            <div className="level-title-row">
              <h2>{levelInfo.title}</h2>
              <span className="pill pill-amber">총 {stats.xp} XP</span>
            </div>
            <p className="level-sub">
              다음 레벨까지 <strong>{levelInfo.nextLevelXp - levelInfo.currentLevelXp} XP</strong> 남았어요!
            </p>
            <div className="xp-bar-track">
              <div className="xp-bar-fill" style={{ width: `${levelInfo.progressPercent}%` }} />
            </div>
          </div>
        </div>
        <div className="stats-hero-right">
          {!confirmReset ? (
            <button className="btn-danger-soft" onClick={() => setConfirmReset(true)}>
              <Trash2 size={15} />
              기록 초기화
            </button>
          ) : (
            <div className="reset-confirm-box">
              <span>모든 기록을 지울까요?</span>
              <button
                className="btn-danger-solid"
                onClick={() => {
                  onResetStats();
                  setConfirmReset(false);
                }}
              >
                네, 초기화
              </button>
              <button className="btn-soft" onClick={() => setConfirmReset(false)}>
                취소
              </button>
            </div>
          )}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="kpi-grid">
        <div className="kpi-card kpi-blue">
          <div className="kpi-icon"><Award size={22} /></div>
          <div className="kpi-value">
            {solvedCount} <span className="kpi-sub">/ {problems.length}</span>
          </div>
          <div className="kpi-label">해결한 문제</div>
        </div>
        <div className="kpi-card kpi-emerald">
          <div className="kpi-icon"><Target size={22} /></div>
          <div className="kpi-value">{accuracy}%</div>
          <div className="kpi-label">전체 정답률 ({correctAttempts}/{totalAttempts})</div>
        </div>
        <div className="kpi-card kpi-orange">
          <div className="kpi-icon"><Flame size={22} /></div>
          <div className="kpi-value">
            {stats.currentStreak} <span className="kpi-sub">(최고 {stats.bestStreak})</span>
          </div>
          <div className="kpi-label">연속 정답 스트릭</div>
        </div>
        <div className="kpi-card kpi-amber">
          <div className="kpi-icon"><Star size={22} /></div>
          <div className="kpi-value">{stats.stars}</div>
          <div className="kpi-label">모은 별</div>
        </div>
      </div>

      {/* Category & Difficulty Breakdown */}
      <div className="stats-two-col">
        <div className="panel-card">
          <h3 className="panel-title">📊 영역별 탐험 현황</h3>
          <div className="breakdown-list">
            {CATEGORY_LIST.map((cat) => {
              const catProblems = problems.filter((p) => p.category === cat.id);
              const catSolved = catProblems.filter(
                (p) => stats.progressByProblem[p.id]?.status === 'solved'
              ).length;
              const pct = catProblems.length > 0 ? Math.round((catSolved / catProblems.length) * 100) : 0;

              return (
                <div key={cat.id} className="breakdown-row">
                  <div className="breakdown-label-row">
                    <span>
                      {cat.emoji} <strong>{cat.label}</strong>
                    </span>
                    <span className="breakdown-num">
                      {catSolved} / {catProblems.length} ({pct}%)
                    </span>
                  </div>
                  <div className="progress-track">
                    <div
                      className="progress-fill"
                      style={{ width: `${pct}%`, backgroundColor: cat.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="panel-card">
          <h3 className="panel-title">⭐ 난이도별 정복 현황</h3>
          <div className="breakdown-list">
            {difficulties.map((d) => {
              const meta = DIFFICULTIES[d];
              const diffProblems = problems.filter((p) => p.difficulty === d);
              const diffSolved = diffProblems.filter(
                (p) => stats.progressByProblem[p.id]?.status === 'solved'
              ).length;
              const pct = diffProblems.length > 0 ? Math.round((diffSolved / diffProblems.length) * 100) : 0;

              return (
                <div key={d} className="breakdown-row">
                  <div className="breakdown-label-row">
                    <span>
                      <strong style={{ color: meta.color }}>{'★'.repeat(meta.stars)} {meta.label}</strong>
                      <small className="muted-inline"> ({meta.gradeHint})</small>
                    </span>
                    <span className="breakdown-num">
                      {diffSolved} / {diffProblems.length} ({pct}%)
                    </span>
                  </div>
                  <div className="progress-track">
                    <div
                      className="progress-fill"
                      style={{ width: `${pct}%`, backgroundColor: meta.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Recent History */}
      <div className="panel-card">
        <h3 className="panel-title">🕒 최근 풀이 기록</h3>
        {stats.history.length === 0 ? (
          <div className="empty-state-box">
            <p>아직 풀이 기록이 없어요! 첫 문제를 풀면 여기에 기록이 쌓입니다.</p>
          </div>
        ) : (
          <div className="history-list">
            {stats.history.slice(0, 20).map((item) => {
              const cat = CATEGORIES[item.category];
              const exists = problems.some((p) => p.id === item.problemId);
              return (
                <div key={item.id} className="history-row">
                  <div className="history-left">
                    {item.isCorrect ? (
                      <CheckCircle2 size={20} className="text-emerald" />
                    ) : (
                      <XCircle size={20} className="text-rose" />
                    )}
                    <div>
                      <div className="history-title">
                        <span>{item.problemTitle}</span>
                        <span
                          className="pill-xs"
                          style={{ backgroundColor: cat.bgSoft, color: cat.color }}
                        >
                          {cat.shortLabel}
                        </span>
                      </div>
                      <div className="history-meta">
                        <span>답안: {item.userAnswer}</span>
                        <span>·</span>
                        <span>
                          <Clock size={12} style={{ verticalAlign: '-2px' }} /> {item.timeSpentSec}초
                        </span>
                        <span>·</span>
                        <span>힌트 {item.hintsUsed}회</span>
                        <span>·</span>
                        <span>{formatDateTime(item.timestamp)}</span>
                      </div>
                    </div>
                  </div>
                  <div className="history-right">
                    {item.isCorrect && <span className="xp-chip">+{item.xpEarned} XP</span>}
                    {exists && (
                      <button
                        className="btn-mini"
                        onClick={() => onSelectProblem(item.problemId)}
                      >
                        <RotateCcw size={13} /> 다시 풀기
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

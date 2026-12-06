import React, { useState } from 'react';
import {
  Download,
  Edit3,
  Play,
  Plus,
  Save,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { CATEGORIES, CATEGORY_LIST, DIFFICULTIES } from '../data/problems';
import { CategoryId, Difficulty, Problem, QuestionFormat } from '../types';

interface ProblemStudioProps {
  customProblems: Problem[];
  onSaveProblem: (problem: Problem) => void;
  onDeleteProblem: (id: string) => void;
  onImportProblems: (problems: Problem[]) => void;
  onPlayProblem: (id: string) => void;
}

interface FormState {
  id: string | null;
  title: string;
  category: CategoryId;
  difficulty: Difficulty;
  format: QuestionFormat;
  timeLimitSec: number;
  prompt: string;
  choices: [string, string, string, string];
  choiceCorrectIndex: number;
  shortAnswer: string;
  acceptedAnswersRaw: string;
  inputUnit: string;
  hints: string[];
  explanationRaw: string;
  keyStrategy: string;
}

const EMPTY_FORM: FormState = {
  id: null,
  title: '',
  category: 'number',
  difficulty: 'easy',
  format: 'choice',
  timeLimitSec: 90,
  prompt: '',
  choices: ['', '', '', ''],
  choiceCorrectIndex: 0,
  shortAnswer: '',
  acceptedAnswersRaw: '',
  inputUnit: '숫자 입력',
  hints: ['', ''],
  explanationRaw: '',
  keyStrategy: '',
};

export const ProblemStudio: React.FC<ProblemStudioProps> = ({
  customProblems,
  onSaveProblem,
  onDeleteProblem,
  onImportProblems,
  onPlayProblem,
}) => {
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [statusMsg, setStatusMsg] = useState<string>('');

  const startEdit = (p: Problem) => {
    const ch = p.choices ?? ['', '', '', ''];
    const paddedChoices: [string, string, string, string] = [
      ch[0] ?? '',
      ch[1] ?? '',
      ch[2] ?? '',
      ch[3] ?? '',
    ];
    const correctIdx = Math.max(0, paddedChoices.findIndex((c) => c === p.answer));

    setForm({
      id: p.id,
      title: p.title,
      category: p.category,
      difficulty: p.difficulty,
      format: p.format,
      timeLimitSec: p.timeLimitSec,
      prompt: p.prompt,
      choices: paddedChoices,
      choiceCorrectIndex: correctIdx,
      shortAnswer: p.format === 'short' ? p.answer : '',
      acceptedAnswersRaw: (p.acceptedAnswers ?? []).join(', '),
      inputUnit: p.inputUnit ?? '',
      hints: p.hints.length > 0 ? [...p.hints] : [''],
      explanationRaw: p.explanationSteps.join('\n'),
      keyStrategy: p.keyStrategy,
    });
    setErrorMsg('');
    setStatusMsg('문제를 수정 중입니다. 완료 후 저장 버튼을 눌러 주세요.');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const resetForm = () => {
    setForm(EMPTY_FORM);
    setErrorMsg('');
    setStatusMsg('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setStatusMsg('');

    if (!form.title.trim()) {
      setErrorMsg('문제 제목을 입력해 주세요.');
      return;
    }
    if (!form.prompt.trim()) {
      setErrorMsg('문제 내용을 입력해 주세요.');
      return;
    }

    let finalChoices: string[] | undefined;
    let finalAnswer = '';
    let finalAccepted: string[] | undefined;

    if (form.format === 'choice') {
      const cleaned = form.choices.map((c) => c.trim());
      if (cleaned.some((c) => !c)) {
        setErrorMsg('객관식 보기 4개를 모두 입력해 주세요.');
        return;
      }
      finalChoices = cleaned;
      finalAnswer = cleaned[form.choiceCorrectIndex] ?? cleaned[0];
    } else {
      if (!form.shortAnswer.trim()) {
        setErrorMsg('단답형 정답을 입력해 주세요.');
        return;
      }
      finalAnswer = form.shortAnswer.trim();
      const extra = form.acceptedAnswersRaw
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      finalAccepted = Array.from(new Set([finalAnswer, ...extra]));
    }

    const cleanedHints = form.hints.map((h) => h.trim()).filter(Boolean);
    const explanationSteps = form.explanationRaw
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    if (explanationSteps.length === 0) {
      setErrorMsg('풀이 해설을 한 줄 이상 입력해 주세요.');
      return;
    }

    const newProblem: Problem = {
      id: form.id ?? `custom-${Date.now()}`,
      title: form.title.trim(),
      category: form.category,
      difficulty: form.difficulty,
      format: form.format,
      timeLimitSec: Math.max(15, Math.min(600, Number(form.timeLimitSec) || 90)),
      prompt: form.prompt.trim(),
      choices: finalChoices,
      answer: finalAnswer,
      acceptedAnswers: finalAccepted,
      inputUnit: form.format === 'short' ? form.inputUnit.trim() || undefined : undefined,
      hints: cleanedHints,
      explanationSteps,
      keyStrategy: form.keyStrategy.trim() || '문제를 차근차근 나누어 조건을 정리해 보세요!',
      isCustom: true,
      createdAt: Date.now(),
    };

    onSaveProblem(newProblem);
    setStatusMsg(form.id ? '문제가 수정되었어요! 🎉' : '새 문제가 등록되었어요! 이제 바로 풀어볼 수 있어요 🎉');
    setForm(EMPTY_FORM);
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(customProblems, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `brain-quest-custom-problems.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!Array.isArray(parsed)) {
          setErrorMsg('올바른 문제 JSON 배열 형식이 아닙니다.');
          return;
        }
        const valid: Problem[] = parsed
          .filter((item) => item && typeof item.title === 'string' && typeof item.prompt === 'string' && typeof item.answer === 'string')
          .map((item, idx) => ({
            ...item,
            id: typeof item.id === 'string' ? item.id : `custom-import-${Date.now()}-${idx}`,
            isCustom: true,
            hints: Array.isArray(item.hints) ? item.hints : [],
            explanationSteps: Array.isArray(item.explanationSteps) ? item.explanationSteps : ['해설이 등록되지 않았습니다.'],
            keyStrategy: typeof item.keyStrategy === 'string' ? item.keyStrategy : '조건을 차근차근 정리해 보세요.',
            timeLimitSec: typeof item.timeLimitSec === 'number' ? item.timeLimitSec : 90,
          }));
        if (valid.length === 0) {
          setErrorMsg('가져올 수 있는 유효한 문제가 없습니다.');
          return;
        }
        onImportProblems(valid);
        setStatusMsg(`${valid.length}개의 문제를 불러왔어요!`);
        setErrorMsg('');
      } catch {
        setErrorMsg('JSON 파일을 읽는 데 실패했습니다.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="studio-layout">
      {/* Left: Editor Form */}
      <div className="panel-card studio-form-card">
        <div className="studio-header">
          <div>
            <h2>{form.id ? '✏️ 문제 수정하기' : '🛠️ 새 사고력 문제 만들기'}</h2>
            <p className="muted-sub">직접 만든 문제는 브라우저에 자동 저장되며, 문제 탐험 목록에도 함께 표시됩니다.</p>
          </div>
          {form.id && (
            <button type="button" className="btn-soft" onClick={resetForm}>
              <X size={16} /> 수정 취소
            </button>
          )}
        </div>

        {errorMsg && <div className="alert-box alert-error">⚠️ {errorMsg}</div>}
        {statusMsg && <div className="alert-box alert-success">✅ {statusMsg}</div>}

        <form className="studio-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label>문제 제목 *</label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="예: 마법의 숫자 카드 배열하기"
            />
          </div>

          <div className="form-row-3">
            <div className="form-group">
              <label>영역 (카테고리)</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value as CategoryId })}
              >
                {CATEGORY_LIST.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.emoji} {c.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>난이도</label>
              <select
                value={form.difficulty}
                onChange={(e) => setForm({ ...form, difficulty: e.target.value as Difficulty })}
              >
                <option value="easy">★ 쉬움 (초등 저~중)</option>
                <option value="medium">★★ 보통 (초등 고)</option>
                <option value="hard">★★★ 도전 (중등·심화)</option>
              </select>
            </div>

            <div className="form-group">
              <label>제한 시간 (초)</label>
              <input
                type="number"
                min={15}
                max={600}
                step={15}
                value={form.timeLimitSec}
                onChange={(e) => setForm({ ...form, timeLimitSec: Number(e.target.value) })}
              />
            </div>
          </div>

          <div className="form-group">
            <label>정답 형식</label>
            <div className="segmented-toggle">
              <button
                type="button"
                className={form.format === 'choice' ? 'seg-active' : ''}
                onClick={() => setForm({ ...form, format: 'choice' })}
              >
                객관식 (4지선다)
              </button>
              <button
                type="button"
                className={form.format === 'short' ? 'seg-active' : ''}
                onClick={() => setForm({ ...form, format: 'short' })}
              >
                단답형 (직접 입력)
              </button>
            </div>
          </div>

          <div className="form-group">
            <label>문제 내용 *</label>
            <textarea
              rows={5}
              value={form.prompt}
              onChange={(e) => setForm({ ...form, prompt: e.target.value })}
              placeholder="학생들이 읽기 쉽게 줄바꿈을 활용해 문제를 작성해 주세요."
            />
          </div>

          {form.format === 'choice' ? (
            <div className="form-group">
              <label>객관식 보기 (정답 라디오 버튼을 선택하세요) *</label>
              <div className="choice-editor-grid">
                {form.choices.map((val, idx) => (
                  <div key={idx} className={`choice-editor-item ${form.choiceCorrectIndex === idx ? 'is-correct-choice' : ''}`}>
                    <label className="radio-inline">
                      <input
                        type="radio"
                        name="correctChoice"
                        checked={form.choiceCorrectIndex === idx}
                        onChange={() => setForm({ ...form, choiceCorrectIndex: idx })}
                      />
                      <span>보기 {idx + 1} {form.choiceCorrectIndex === idx ? '(정답)' : ''}</span>
                    </label>
                    <input
                      type="text"
                      value={val}
                      onChange={(e) => {
                        const next = [...form.choices] as [string, string, string, string];
                        next[idx] = e.target.value;
                        setForm({ ...form, choices: next });
                      }}
                      placeholder={`보기 ${idx + 1} 내용`}
                    />
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="form-row-2">
              <div className="form-group">
                <label>정답 *</label>
                <input
                  type="text"
                  value={form.shortAnswer}
                  onChange={(e) => setForm({ ...form, shortAnswer: e.target.value })}
                  placeholder="예: 12"
                />
              </div>
              <div className="form-group">
                <label>추가 허용 답안 (쉼표 구분, 선택)</label>
                <input
                  type="text"
                  value={form.acceptedAnswersRaw}
                  onChange={(e) => setForm({ ...form, acceptedAnswersRaw: e.target.value })}
                  placeholder="예: 12개, 12번"
                />
              </div>
            </div>
          )}

          {/* Hints */}
          <div className="form-group">
            <div className="label-row-between">
              <label>단계별 힌트 (최대 3단계)</label>
              {form.hints.length < 3 && (
                <button
                  type="button"
                  className="btn-mini"
                  onClick={() => setForm({ ...form, hints: [...form.hints, ''] })}
                >
                  <Plus size={13} /> 힌트 추가
                </button>
              )}
            </div>
            <div className="hint-editor-list">
              {form.hints.map((h, idx) => (
                <div key={idx} className="hint-editor-row">
                  <span className="hint-step-tag">{idx + 1}단계</span>
                  <input
                    type="text"
                    value={h}
                    onChange={(e) => {
                      const next = [...form.hints];
                      next[idx] = e.target.value;
                      setForm({ ...form, hints: next });
                    }}
                    placeholder={`${idx + 1}단계 힌트를 입력해 주세요`}
                  />
                  {form.hints.length > 1 && (
                    <button
                      type="button"
                      className="btn-icon-danger"
                      onClick={() =>
                        setForm({ ...form, hints: form.hints.filter((_, i) => i !== idx) })
                      }
                      title="힌트 삭제"
                    >
                      <X size={15} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label>자세한 풀이 해설 (줄바꿈으로 단계 구분) *</label>
            <textarea
              rows={4}
              value={form.explanationRaw}
              onChange={(e) => setForm({ ...form, explanationRaw: e.target.value })}
              placeholder={'1줄에 한 단계씩 적어 주세요.\n예:\n조건을 먼저 표로 정리합니다.\n규칙을 적용해 답을 구합니다.'}
            />
          </div>

          <div className="form-group">
            <label>핵심 사고력 전략 (한 줄 요약)</label>
            <input
              type="text"
              value={form.keyStrategy}
              onChange={(e) => setForm({ ...form, keyStrategy: e.target.value })}
              placeholder="예: 작은 수부터 차례대로 적어 규칙을 찾아보세요!"
            />
          </div>

          <div className="studio-submit-row">
            <button type="submit" className="btn-game btn-primary btn-lg">
              <Save size={18} />
              {form.id ? '수정 내용 저장하기' : '새 문제 등록하기'}
            </button>
          </div>
        </form>
      </div>

      {/* Right: Custom Problems List & JSON Import/Export */}
      <div className="studio-side">
        <div className="panel-card">
          <div className="studio-side-head">
            <h3>📚 내가 만든 문제 ({customProblems.length})</h3>
            <div className="io-actions">
              <button
                type="button"
                className="btn-mini"
                disabled={customProblems.length === 0}
                onClick={handleExportJson}
                title="JSON으로 내보내기"
              >
                <Download size={14} /> 내보내기
              </button>
              <label className="btn-mini file-upload-label" title="JSON 불러오기">
                <Upload size={14} /> 불러오기
                <input type="file" accept=".json" onChange={handleImportJson} hidden />
              </label>
            </div>
          </div>

          {customProblems.length === 0 ? (
            <div className="empty-state-box">
              <p>아직 직접 등록한 문제가 없어요.</p>
              <p className="muted-sub">왼쪽에서 나만의 사고력 문제를 만들어 친구나 가족에게 도전장을 내밀어 보세요!</p>
            </div>
          ) : (
            <div className="custom-problem-list">
              {customProblems.map((p) => {
                const cat = CATEGORIES[p.category];
                const diff = DIFFICULTIES[p.difficulty];
                return (
                  <div key={p.id} className="custom-problem-item">
                    <div className="custom-item-top">
                      <span
                        className="pill-xs"
                        style={{ backgroundColor: cat.bgSoft, color: cat.color }}
                      >
                        {cat.emoji} {cat.shortLabel}
                      </span>
                      <span
                        className="pill-xs"
                        style={{ backgroundColor: diff.bgSoft, color: diff.color }}
                      >
                        {'★'.repeat(diff.stars)} {diff.label}
                      </span>
                    </div>
                    <div className="custom-item-title">{p.title}</div>
                    <div className="custom-item-actions">
                      <button
                        type="button"
                        className="btn-mini btn-mini-primary"
                        onClick={() => onPlayProblem(p.id)}
                      >
                        <Play size={13} /> 풀기
                      </button>
                      <button
                        type="button"
                        className="btn-mini"
                        onClick={() => startEdit(p)}
                      >
                        <Edit3 size={13} /> 수정
                      </button>
                      <button
                        type="button"
                        className="btn-mini btn-mini-danger"
                        onClick={() => onDeleteProblem(p.id)}
                      >
                        <Trash2 size={13} /> 삭제
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

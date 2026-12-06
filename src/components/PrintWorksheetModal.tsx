import React, { useEffect, useState } from 'react';
import { Printer, X, FileText, Columns2, Rows3 } from 'lucide-react';
import { CATEGORIES, DIFFICULTIES } from '../data/problems';
import { Problem } from '../types';
import { ProblemDiagram } from './ProblemDiagram';

interface PrintWorksheetModalProps {
  problems: Problem[];
  defaultTitle?: string;
  onClose: () => void;
}

const CIRCLED_NUMS = ['①', '②', '③', '④', '⑤'];

export const PrintWorksheetModal: React.FC<PrintWorksheetModalProps> = ({
  problems,
  defaultTitle = '두뇌탐험대 사고력 학습지',
  onClose,
}) => {
  const [sheetTitle, setSheetTitle] = useState(defaultTitle);
  const [includeHeaderFields, setIncludeHeaderFields] = useState(true);
  const [includeWorkSpace, setIncludeWorkSpace] = useState(true);
  const [includeHints, setIncludeHints] = useState(false);
  const [includeAnswerSheet, setIncludeAnswerSheet] = useState(true);
  const [columns, setColumns] = useState<1 | 2>(1);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.body.classList.add('printing-modal-open');
    return () => {
      document.body.style.overflow = prevOverflow;
      document.body.classList.remove('printing-modal-open');
    };
  }, []);

  const handlePrint = () => {
    window.print();
  };

  const todayStr = new Date().toLocaleDateString('ko-KR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="print-modal-backdrop" role="dialog" aria-modal="true" aria-label="문제 인쇄 미리보기">
      <div className="print-modal-shell">
        {/* Controls Toolbar (Hidden when actually printing) */}
        <div className="print-toolbar no-print">
          <div className="print-toolbar-top">
            <div className="print-toolbar-title">
              <FileText size={20} />
              <div>
                <h3>학습지 인쇄 미리보기 ({problems.length}문제)</h3>
                <p>인쇄 창에서 프린터 출력 또는 &quot;PDF로 저장&quot;을 선택할 수 있어요.</p>
              </div>
            </div>
            <div className="print-toolbar-actions">
              <button type="button" className="btn-game btn-primary" onClick={handlePrint}>
                <Printer size={18} />
                인쇄 / PDF 저장
              </button>
              <button type="button" className="btn-soft" onClick={onClose}>
                <X size={18} />
                닫기
              </button>
            </div>
          </div>

          <div className="print-options-bar">
            <label className="print-title-input-wrap">
              <span>학습지 제목</span>
              <input
                type="text"
                value={sheetTitle}
                onChange={(e) => setSheetTitle(e.target.value)}
                placeholder="학습지 제목 입력"
              />
            </label>

            <div className="print-layout-toggle">
              <button
                type="button"
                className={columns === 1 ? 'active' : ''}
                onClick={() => setColumns(1)}
              >
                <Rows3 size={15} /> 1단 (넓게)
              </button>
              <button
                type="button"
                className={columns === 2 ? 'active' : ''}
                onClick={() => setColumns(2)}
              >
                <Columns2 size={15} /> 2단 (시험지)
              </button>
            </div>

            <div className="print-checkboxes">
              <label className="print-check">
                <input
                  type="checkbox"
                  checked={includeHeaderFields}
                  onChange={(e) => setIncludeHeaderFields(e.target.checked)}
                />
                <span>이름·날짜·점수란</span>
              </label>
              <label className="print-check">
                <input
                  type="checkbox"
                  checked={includeWorkSpace}
                  onChange={(e) => setIncludeWorkSpace(e.target.checked)}
                />
                <span>풀이 여백</span>
              </label>
              <label className="print-check">
                <input
                  type="checkbox"
                  checked={includeHints}
                  onChange={(e) => setIncludeHints(e.target.checked)}
                />
                <span>힌트 포함</span>
              </label>
              <label className="print-check">
                <input
                  type="checkbox"
                  checked={includeAnswerSheet}
                  onChange={(e) => setIncludeAnswerSheet(e.target.checked)}
                />
                <span>정답·해설지 첨부</span>
              </label>
            </div>
          </div>
        </div>

        {/* Printable A4 Sheet Preview */}
        <div className="print-preview-scroll">
          <div className="print-sheet">
            {/* Sheet Header */}
            <header className="sheet-header">
              <div className="sheet-header-main">
                <span className="sheet-brand">두뇌탐험대 · 사고력 수학 & 논리 퍼즐</span>
                <h1 className="sheet-title">{sheetTitle.trim() || '두뇌탐험대 사고력 학습지'}</h1>
              </div>
              {includeHeaderFields && (
                <div className="sheet-student-box">
                  <div>
                    <strong>날짜:</strong> {todayStr}
                  </div>
                  <div>
                    <strong>이름:</strong> ________________
                  </div>
                  <div>
                    <strong>점수:</strong> ____ / {problems.length}
                  </div>
                </div>
              )}
            </header>

            {/* Problems Section */}
            <section className={`sheet-problems-grid ${columns === 2 ? 'cols-2' : 'cols-1'}`}>
              {problems.map((p, idx) => {
                const cat = CATEGORIES[p.category];
                const diff = DIFFICULTIES[p.difficulty];
                return (
                  <article key={p.id} className="sheet-problem-item">
                    <div className="sheet-problem-head">
                      <span className="sheet-problem-num">{idx + 1}.</span>
                      <span className="sheet-problem-title">{p.title}</span>
                      <span className="sheet-problem-meta">
                        [{cat.shortLabel} · {'★'.repeat(diff.stars)}]
                      </span>
                    </div>

                    <div className="sheet-problem-prompt">
                      {p.prompt.split('\n').map((line, i) => (
                        <p key={i} className={line.trim() === '' ? 'sheet-spacer' : ''}>
                          {line}
                        </p>
                      ))}
                    </div>

                    {p.diagram && (
                      <div className="sheet-diagram-wrap">
                        <ProblemDiagram type={p.diagram} />
                      </div>
                    )}

                    {p.format === 'choice' && p.choices ? (
                      <div className="sheet-choices">
                        {p.choices.map((c, cIdx) => (
                          <div key={cIdx} className="sheet-choice-item">
                            <span className="sheet-circle">{CIRCLED_NUMS[cIdx] ?? `${cIdx + 1})`}</span>
                            <span>{c}</span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="sheet-short-answer-line">
                        <span>정답:</span>
                        <span className="sheet-blank-line" />
                        {p.inputUnit && <span className="sheet-unit">({p.inputUnit})</span>}
                      </div>
                    )}

                    {includeHints && p.hints.length > 0 && (
                      <div className="sheet-hints">
                        <strong>💡 힌트:</strong> {p.hints.join(' / ')}
                      </div>
                    )}

                    {includeWorkSpace && (
                      <div className="sheet-workspace">
                        <span>풀이 과정</span>
                      </div>
                    )}
                  </article>
                );
              })}
            </section>

            {/* Separate Answer & Explanation Sheet */}
            {includeAnswerSheet && (
              <section className="sheet-answer-section">
                <div className="sheet-answer-header">
                  <h2>📖 정답 및 풀이 해설지</h2>
                  <span>{sheetTitle.trim() || '두뇌탐험대 사고력 학습지'} ({problems.length}문제)</span>
                </div>

                <div className="sheet-quick-answers">
                  {problems.map((p, idx) => (
                    <span key={p.id} className="sheet-quick-ans-chip">
                      <strong>{idx + 1}번</strong> {p.answer}
                    </span>
                  ))}
                </div>

                <div className="sheet-explanations-list">
                  {problems.map((p, idx) => (
                    <div key={p.id} className="sheet-exp-item">
                      <div className="sheet-exp-head">
                        <strong>
                          {idx + 1}. {p.title}
                        </strong>
                        <span className="sheet-exp-ans">정답: {p.answer}</span>
                      </div>
                      <ol className="sheet-exp-steps">
                        {p.explanationSteps.map((step, sIdx) => (
                          <li key={sIdx}>{step}</li>
                        ))}
                      </ol>
                      <div className="sheet-exp-strategy">
                        <strong>핵심 전략:</strong> {p.keyStrategy}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

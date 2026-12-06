import React from 'react';
import { DiagramType } from '../types';

interface Props {
  type: DiagramType;
}

export const ProblemDiagram: React.FC<Props> = ({ type }) => {
  switch (type) {
    case 'sequence-steps':
      return (
        <div className="diagram-box" aria-label="징검다리 수열 그림">
          <svg viewBox="0 0 540 130" className="diagram-svg">
            <defs>
              <linearGradient id="pondBg" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#E0F2FE" />
                <stop offset="100%" stopColor="#BAE6FD" />
              </linearGradient>
            </defs>
            <rect x="6" y="6" width="528" height="118" rx="20" fill="url(#pondBg)" stroke="#7DD3FC" strokeWidth="2.5" />
            {[
              { x: 54, val: '2', color: '#38BDF8' },
              { x: 138, val: '5', color: '#22C55E' },
              { x: 222, val: '9', color: '#F59E0B' },
              { x: 306, val: '14', color: '#EC4899' },
              { x: 390, val: '20', color: '#8B5CF6' },
              { x: 478, val: '?', color: '#EF4444', dashed: true },
            ].map((stone, idx) => (
              <g key={idx}>
                {idx < 5 && (
                  <path
                    d={`M ${stone.x + 28} 54 Q ${stone.x + 42} 22 ${stone.x + 56} 54`}
                    fill="none"
                    stroke="#0284C7"
                    strokeWidth="2.5"
                    strokeDasharray="4 4"
                    strokeLinecap="round"
                  />
                )}
                <ellipse cx={stone.x} cy="78" rx="30" ry="26" fill="#FFFFFF" stroke={stone.color} strokeWidth="3.5" strokeDasharray={stone.dashed ? '6 4' : undefined} />
                <text
                  x={stone.x}
                  y="86"
                  textAnchor="middle"
                  fontSize="22"
                  fontWeight="800"
                  fill={stone.dashed ? '#EF4444' : '#1E293B'}
                >
                  {stone.val}
                </text>
              </g>
            ))}
          </svg>
        </div>
      );

    case 'number-pyramid':
      return (
        <div className="diagram-box" aria-label="덧셈 숫자 피라미드 그림">
          <svg viewBox="0 0 360 210" className="diagram-svg" style={{ maxWidth: 360 }}>
            {/* Top */}
            <rect x="140" y="18" width="80" height="50" rx="14" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="3.5" strokeDasharray="6 4" />
            <text x="180" y="52" textAnchor="middle" fontSize="26" fontWeight="800" fill="#D97706">?</text>

            {/* Middle */}
            <rect x="92" y="80" width="80" height="50" rx="14" fill="#E0F2FE" stroke="#38BDF8" strokeWidth="3" />
            <text x="132" y="112" textAnchor="middle" fontSize="18" fontWeight="700" fill="#0369A1">A</text>
            <rect x="188" y="80" width="80" height="50" rx="14" fill="#E0F2FE" stroke="#38BDF8" strokeWidth="3" />
            <text x="228" y="112" textAnchor="middle" fontSize="18" fontWeight="700" fill="#0369A1">B</text>

            {/* Bottom */}
            {[
              { x: 44, val: '4' },
              { x: 140, val: '7' },
              { x: 236, val: '5' },
            ].map((b, i) => (
              <g key={i}>
                <rect x={b.x} y="142" width="80" height="50" rx="14" fill="#DCFCE7" stroke="#22C55E" strokeWidth="3" />
                <text x={b.x + 40} y="175" textAnchor="middle" fontSize="24" fontWeight="800" fill="#15803D">{b.val}</text>
              </g>
            ))}
          </svg>
        </div>
      );

    case 'balance-scale':
      return (
        <div className="diagram-box" aria-label="양팔저울 과일 무게 비교 그림">
          <svg viewBox="0 0 520 175" className="diagram-svg">
            {/* Scale 1 */}
            <g transform="translate(15, 10)">
              <rect x="0" y="0" width="235" height="155" rx="18" fill="#FFFBEB" stroke="#FDE68A" strokeWidth="2.5" />
              <line x1="35" y1="88" x2="200" y2="88" stroke="#78350F" strokeWidth="5" strokeLinecap="round" />
              <polygon points="117,88 100,136 134,136" fill="#D97706" />
              <rect x="30" y="76" width="52" height="10" rx="5" fill="#F59E0B" />
              <rect x="150" y="76" width="58" height="10" rx="5" fill="#F59E0B" />
              {/* Apple */}
              <circle cx="56" cy="56" r="18" fill="#EF4444" />
              <path d="M56 38 Q62 28 68 34" stroke="#16A34A" strokeWidth="3.5" fill="none" strokeLinecap="round" />
              <text x="56" y="61" textAnchor="middle" fontSize="11" fontWeight="800" fill="#FFF">사과</text>
              {/* 3 Tangerines */}
              {[156, 179, 202].map((cx, i) => (
                <g key={i}>
                  <circle cx={cx} cy="62" r="11" fill="#FB923C" stroke="#EA580C" strokeWidth="1.5" />
                  <circle cx={cx} cy="51" r="2.2" fill="#16A34A" />
                </g>
              ))}
              <text x="117" y="150" textAnchor="middle" fontSize="13" fontWeight="700" fill="#92400E">사과 1개 = 귤 3개</text>
            </g>

            {/* Scale 2 */}
            <g transform="translate(270, 10)">
              <rect x="0" y="0" width="235" height="155" rx="18" fill="#F0FDF4" stroke="#BBF7D0" strokeWidth="2.5" />
              <line x1="35" y1="88" x2="200" y2="88" stroke="#14532D" strokeWidth="5" strokeLinecap="round" />
              <polygon points="117,88 100,136 134,136" fill="#16A34A" />
              <rect x="30" y="76" width="52" height="10" rx="5" fill="#22C55E" />
              <rect x="148" y="76" width="62" height="10" rx="5" fill="#22C55E" />
              {/* Pear */}
              <circle cx="56" cy="56" r="19" fill="#FACC15" stroke="#CA8A04" strokeWidth="2" />
              <text x="56" y="61" textAnchor="middle" fontSize="12" fontWeight="800" fill="#713F12">배</text>
              {/* 2 Apples */}
              {[162, 195].map((cx, i) => (
                <g key={i}>
                  <circle cx={cx} cy="58" r="15" fill="#EF4444" />
                  <path d={`M${cx} 43 Q${cx + 5} 35 ${cx + 9} 40`} stroke="#16A34A" strokeWidth="3" fill="none" strokeLinecap="round" />
                </g>
              ))}
              <text x="117" y="150" textAnchor="middle" fontSize="13" fontWeight="700" fill="#166534">배 1개 = 사과 2개</text>
            </g>
          </svg>
        </div>
      );

    case 'grid-2x2':
      return (
        <div className="diagram-box" aria-label="2x2 정사각형 격자 그림">
          <svg viewBox="0 0 220 220" className="diagram-svg" style={{ maxWidth: 210 }}>
            <rect x="25" y="25" width="170" height="170" rx="10" fill="#ECFDF5" stroke="#059669" strokeWidth="5" />
            <line x1="110" y1="25" x2="110" y2="195" stroke="#059669" strokeWidth="4" />
            <line x1="25" y1="110" x2="195" y2="110" stroke="#059669" strokeWidth="4" />
          </svg>
        </div>
      );

    case 'dice-net':
      return (
        <div className="diagram-box" aria-label="주사위 십자 전개도 그림">
          <svg viewBox="0 0 260 280" className="diagram-svg" style={{ maxWidth: 240 }}>
            {[
              { x: 100, y: 16, num: '1', bg: '#E0F2FE', stroke: '#0284C7' },
              { x: 40, y: 76, num: '5', bg: '#FEF3C7', stroke: '#D97706' },
              { x: 100, y: 76, num: '2', bg: '#FCE7F3', stroke: '#DB2777', highlight: true },
              { x: 160, y: 76, num: '6', bg: '#FEF3C7', stroke: '#D97706' },
              { x: 100, y: 136, num: '3', bg: '#E0F2FE', stroke: '#0284C7' },
              { x: 100, y: 196, num: '4', bg: '#DCFCE7', stroke: '#16A34A' },
            ].map((face) => (
              <g key={face.num}>
                <rect
                  x={face.x}
                  y={face.y}
                  width="60"
                  height="60"
                  rx="8"
                  fill={face.bg}
                  stroke={face.stroke}
                  strokeWidth={face.highlight ? 4.5 : 3}
                />
                <text
                  x={face.x + 30}
                  y={face.y + 39}
                  textAnchor="middle"
                  fontSize="24"
                  fontWeight="800"
                  fill="#1E293B"
                >
                  {face.num}
                </text>
              </g>
            ))}
          </svg>
        </div>
      );

    case 'grid-3x3':
      return (
        <div className="diagram-box" aria-label="3x3 정사각형 격자 그림">
          <svg viewBox="0 0 240 240" className="diagram-svg" style={{ maxWidth: 220 }}>
            <rect x="24" y="24" width="192" height="192" rx="8" fill="#F0FDF4" stroke="#059669" strokeWidth="5" />
            <line x1="88" y1="24" x2="88" y2="216" stroke="#10B981" strokeWidth="3.5" />
            <line x1="152" y1="24" x2="152" y2="216" stroke="#10B981" strokeWidth="3.5" />
            <line x1="24" y1="88" x2="216" y2="88" stroke="#10B981" strokeWidth="3.5" />
            <line x1="24" y1="152" x2="216" y2="152" stroke="#10B981" strokeWidth="3.5" />
          </svg>
        </div>
      );

    case 'painted-cube':
      return (
        <div className="diagram-box" aria-label="3x3x3 파란색 페인트 정육면체 그림">
          <svg viewBox="0 0 260 240" className="diagram-svg" style={{ maxWidth: 240 }}>
            {/* Top face */}
            <polygon points="130,22 220,66 130,110 40,66" fill="#60A5FA" stroke="#1D4ED8" strokeWidth="3" />
            {/* Left face */}
            <polygon points="40,66 130,110 130,214 40,170" fill="#3B82F6" stroke="#1D4ED8" strokeWidth="3" />
            {/* Right face */}
            <polygon points="220,66 130,110 130,214 220,170" fill="#2563EB" stroke="#1D4ED8" strokeWidth="3" />
            {/* Grid lines on top */}
            <line x1="70" y1="51.3" x2="160" y2="95.3" stroke="#DBEAFE" strokeWidth="2" />
            <line x1="100" y1="36.6" x2="190" y2="80.6" stroke="#DBEAFE" strokeWidth="2" />
            <line x1="190" y1="51.3" x2="100" y2="95.3" stroke="#DBEAFE" strokeWidth="2" />
            <line x1="160" y1="36.6" x2="70" y2="80.6" stroke="#DBEAFE" strokeWidth="2" />
            {/* Grid lines on left */}
            <line x1="70" y1="80.6" x2="70" y2="184.6" stroke="#DBEAFE" strokeWidth="2" />
            <line x1="100" y1="95.3" x2="100" y2="199.3" stroke="#DBEAFE" strokeWidth="2" />
            <line x1="40" y1="100.6" x2="130" y2="144.6" stroke="#DBEAFE" strokeWidth="2" />
            <line x1="40" y1="135.3" x2="130" y2="179.3" stroke="#DBEAFE" strokeWidth="2" />
            {/* Grid lines on right */}
            <line x1="160" y1="95.3" x2="160" y2="199.3" stroke="#DBEAFE" strokeWidth="2" />
            <line x1="190" y1="80.6" x2="190" y2="184.6" stroke="#DBEAFE" strokeWidth="2" />
            <line x1="220" y1="100.6" x2="130" y2="144.6" stroke="#DBEAFE" strokeWidth="2" />
            <line x1="220" y1="135.3" x2="130" y2="179.3" stroke="#DBEAFE" strokeWidth="2" />
          </svg>
        </div>
      );

    case 'stair-perimeter':
      return (
        <div className="diagram-box" aria-label="계단 모양 도형 둘레 그림">
          <svg viewBox="0 0 340 220" className="diagram-svg" style={{ maxWidth: 330 }}>
            {/* Dashed original corner */}
            <polyline points="120,35 280,35 280,145" fill="none" stroke="#94A3B8" strokeWidth="2.5" strokeDasharray="6 5" />
            {/* Main stair polygon */}
            <polygon
              points="60,35 120,35 120,70 175,70 175,108 230,108 230,145 280,145 280,180 60,180"
              fill="#FEF3C7"
              stroke="#D97706"
              strokeWidth="4"
              strokeLinejoin="round"
            />
            {/* Labels */}
            <text x="170" y="206" textAnchor="middle" fontSize="16" fontWeight="800" fill="#1E293B">가로 8cm</text>
            <text x="28" y="114" textAnchor="middle" fontSize="15" fontWeight="800" fill="#1E293B" transform="rotate(-90 28 114)">세로 6cm</text>
            <text x="228" y="64" textAnchor="middle" fontSize="12" fontWeight="700" fill="#64748B">잘라낸 부분</text>
          </svg>
        </div>
      );

    default:
      return null;
  }
};

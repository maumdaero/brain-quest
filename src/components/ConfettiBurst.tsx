import React from 'react';

const COLORS = ['#FACC15', '#38BDF8', '#4ADE80', '#FB7185', '#A78BFA', '#FB923C'];

export const ConfettiBurst: React.FC<{ active: boolean }> = ({ active }) => {
  if (!active) return null;

  const pieces = Array.from({ length: 28 }, (_, i) => {
    const left = (i * 3.7 + (i % 4) * 2.1) % 100;
    const delay = (i % 7) * 0.06;
    const duration = 1.4 + (i % 5) * 0.22;
    const color = COLORS[i % COLORS.length];
    const size = 8 + (i % 4) * 3;
    return { id: i, left, delay, duration, color, size };
  });

  return (
    <div className="confetti-layer" aria-hidden="true">
      {pieces.map((p) => (
        <span
          key={p.id}
          className="confetti-piece"
          style={{
            left: `${p.left}%`,
            width: `${p.size}px`,
            height: `${p.size * 0.65}px`,
            backgroundColor: p.color,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
          }}
        />
      ))}
    </div>
  );
};

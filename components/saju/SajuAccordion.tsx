'use client';
import { useState } from 'react';
import type { SajuReading } from '@/types';

interface Props { readings: SajuReading[] }

export default function SajuAccordion({ readings }: Props) {
  // 첫 번째 항목만 기본 오픈
  const [openSet, setOpenSet] = useState<Set<number>>(new Set([0]));

  const toggle = (i: number) => {
    setOpenSet(prev => {
      const next = new Set(prev);
      next.has(i) ? next.delete(i) : next.add(i);
      return next;
    });
  };

  return (
    <div>
      {readings.map((r, i) => {
        const isOpen = openSet.has(i);
        // 섹션별 기본 이모지 (캐시 fallback용 — 각 위치마다 다름)
        const FALLBACKS = ['🔮', '🌟', '💰', '💕', '🧭'];
        const emoji = r.emoji || FALLBACKS[i] || '✨';
        return (
          <div key={i} style={{ borderBottom: '1px solid #ececec', backgroundColor: 'white' }}>
            {/* 제목 버튼 */}
            <button
              className="w-full text-left"
              style={{ padding: '15px 16px 13px', display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }}
              onClick={() => toggle(i)}
            >
              <span style={{ display: 'flex', alignItems: 'flex-start', gap: 8, flex: 1 }}>
                {/* 이모지 */}
                <span style={{ fontSize: 20, flexShrink: 0, marginTop: 1, lineHeight: 1 }}>
                  {emoji}
                </span>
                {/* 제목 텍스트 */}
                <span style={{
                  fontSize: 17,
                  fontWeight: 600,
                  lineHeight: 1.5,
                  color: '#1a1a1a',
                  letterSpacing: '-0.2px',
                }}>
                  {r.title}
                </span>
              </span>
              <span style={{ fontSize: 16, color: '#bbb', marginTop: 3, flexShrink: 0 }}>
                {isOpen ? '∧' : '∨'}
              </span>
            </button>

            {/* 본문 */}
            {isOpen && (
              <div style={{
                padding: '2px 20px 20px 48px',
                fontSize: 16,
                lineHeight: 1.85,
                color: '#333',
                whiteSpace: 'pre-wrap',
                letterSpacing: '-0.1px',
              }}>
                {r.content}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

'use client';
import { useEffect, useState } from 'react';
import type { SajuProfile, SajuReading } from '@/types';
import { getProfiles } from '@/lib/storage/sajuStorage';
import { calcManseryok } from '@/lib/manseryok/calculator';
import SajuAccordion from '@/components/saju/SajuAccordion';

const CURRENT_YEAR = 2026;

interface FortuneResult {
  year: number;
  overall: string;
  readings: SajuReading[];
}

const LOADING_MSGS = [
  `${CURRENT_YEAR}년 갓생 가능성 계산 중...`,
  '운명의 흐름 읽는 중... 보자~~',
  '이거 꽤 흥미롭네. 잠깐만~~',
  '갓생 운세 거의 다 왔어~~',
  '조금만 더... 함 보자~~',
];

export default function FortunePage() {
  const [profiles, setProfiles] = useState<SajuProfile[]>([]);
  const [selectedId, setSelectedId] = useState('');
  const [result, setResult] = useState<FortuneResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [msgIdx, setMsgIdx] = useState(0);

  useEffect(() => {
    setProfiles(getProfiles());
  }, []);

  useEffect(() => {
    if (!loading) return;
    const timer = setInterval(() => setMsgIdx(i => (i + 1) % LOADING_MSGS.length), 1800);
    return () => clearInterval(timer);
  }, [loading]);

  async function handleFortune() {
    if (!selectedId) return;
    const profile = profiles.find(p => p.id === selectedId);
    if (!profile) return;

    const [y, m, d] = profile.birthDate.split('-').map(Number);
    const manseryok = calcManseryok(y, m, d, profile.birthTime);

    setLoading(true);
    setResult(null);
    setError('');
    setMsgIdx(0);

    try {
      const res = await fetch('/api/fortune', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profile, manseryok, year: CURRENT_YEAR }),
      });
      const data = await res.json();
      if (data.error) setError(data.error);
      else setResult(data);
    } catch {
      setError('네트워크 오류가 발생했어. 다시 시도해봐.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="bg-gray-100 min-h-screen">
      <div className="section-header-yellow">{CURRENT_YEAR} 갓생 운세</div>

      <div className="bg-white p-4 space-y-4 mb-2">
        {profiles.length === 0 ? (
          <div className="text-center py-6">
            <p className="text-gray-400 text-sm">사주 먼저 등록해야 운세도 봐줄 수 있어.</p>
            <p className="text-gray-300 text-xs mt-1">사주 탭에서 먼저 등록해봐.</p>
          </div>
        ) : (
          <>
            <select value={selectedId} onChange={e => setSelectedId(e.target.value)}
              className="w-full border border-gray-300 rounded px-3 py-2 text-sm">
              <option value="">누구 운세 볼까?</option>
              {profiles.map(p => <option key={p.id} value={p.id}>{p.name} ({p.relation})</option>)}
            </select>

            <button onClick={handleFortune} disabled={!selectedId}
              className="btn-yellow rounded-lg py-3 text-center font-bold cursor-pointer disabled:opacity-50 w-full block">
              ✨ 운세 봐줄게
            </button>
          </>
        )}
      </div>

      {loading && (
        <div className="bg-white px-4 py-10 text-center text-gray-400">
          <div className="text-3xl animate-spin inline-block">🥕</div>
          <p className="mt-3 text-sm font-medium text-gray-500">{LOADING_MSGS[msgIdx]}</p>
        </div>
      )}

      {error && <div className="bg-white px-4 py-4 text-center text-red-500 text-sm">{error}</div>}

      {result && (
        <div>
          <div className="bg-white px-4 py-4">
            <h2 className="font-black text-center mb-2" style={{ color: '#F5C518' }}>{result.year} 갓생 총운</h2>
            <p className="text-sm text-gray-600 leading-relaxed text-center">{result.overall}</p>
          </div>
          <div className="section-header-green mt-2">갓생 운세 리딩</div>
          <div style={{ backgroundColor: '#fff', padding: '10px 16px 6px', textAlign: 'center', fontSize: 13, color: '#aaa' }}>
            카드 눌러서 확인해봐
          </div>
          <SajuAccordion readings={result.readings} />
        </div>
      )}
    </div>
  );
}

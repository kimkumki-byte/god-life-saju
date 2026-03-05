'use client';
import { useEffect, useState } from 'react';
import type { SajuProfile, ManseryokData, CompatibilityResult } from '@/types';
import { getProfiles } from '@/lib/storage/sajuStorage';
import { calcManseryok } from '@/lib/manseryok/calculator';
import SajuAccordion from '@/components/saju/SajuAccordion';

const LOADING_MSGS = [
  '두 사람 기운 맞춰보는 중... 보자~~',
  '궁합 운명 읽는 중... 잠깐만~~',
  '이거 꽤 흥미롭네. 보자 보자~~',
  '갓생 궁합 계산 중... 거의 다 왔어~~',
  '조금만 더... 함 보자~~',
];

export default function CompatibilityPage() {
  const [profiles, setProfiles] = useState<SajuProfile[]>([]);
  const [person1Id, setPerson1Id] = useState('');
  const [person2Id, setPerson2Id] = useState('');
  const [result, setResult] = useState<CompatibilityResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formError, setFormError] = useState('');
  const [msgIdx, setMsgIdx] = useState(0);

  useEffect(() => {
    setProfiles(getProfiles());
  }, []);

  useEffect(() => {
    if (!loading) return;
    const timer = setInterval(() => setMsgIdx(i => (i + 1) % LOADING_MSGS.length), 1800);
    return () => clearInterval(timer);
  }, [loading]);

  async function handleCheck() {
    setFormError('');
    if (!person1Id) { setFormError('나를 먼저 선택해야지.'); return; }
    if (!person2Id) { setFormError('상대방도 선택해야지.'); return; }
    if (person1Id === person2Id) { setFormError('서로 다른 사람 선택해야 해.'); return; }

    const p1 = profiles.find(p => p.id === person1Id)!;
    const p2 = profiles.find(p => p.id === person2Id)!;
    const [y1, m1, d1] = p1.birthDate.split('-').map(Number);
    const [y2, m2, d2] = p2.birthDate.split('-').map(Number);
    const ms1: ManseryokData = calcManseryok(y1, m1, d1, p1.birthTime);
    const ms2: ManseryokData = calcManseryok(y2, m2, d2, p2.birthTime);

    setLoading(true);
    setResult(null);
    setError('');
    setMsgIdx(0);

    try {
      const res = await fetch('/api/compatibility', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ person1: { profile: p1, manseryok: ms1 }, person2: { profile: p2, manseryok: ms2 } }),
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
      <div className="section-header-green">갓생 궁합 한번 봐볼까?</div>

      <div className="bg-white p-4 space-y-4 mb-2">
        {profiles.length === 0 ? (
          <div className="text-center py-6">
            <p className="text-gray-400 text-sm">사주 먼저 등록해야 궁합도 봐줄 수 있어.</p>
            <p className="text-gray-300 text-xs mt-1">사주 탭에서 먼저 등록해봐.</p>
          </div>
        ) : (
          <>
            {/* Person 1 */}
            <div className="border border-gray-200 rounded-lg p-4">
              <div className="flex justify-between mb-2">
                <span className="font-bold text-sm">나는 누구?</span>
                <span className="text-red-500 text-xs">⊗ 필수</span>
              </div>
              <select value={person1Id} onChange={e => setPerson1Id(e.target.value)}
                className="w-full border border-gray-300 rounded px-3 py-2 text-sm">
                <option value="">선택해봐</option>
                {profiles.map(p => <option key={p.id} value={p.id}>{p.name} ({p.relation})</option>)}
              </select>
            </div>

            {/* Person 2 */}
            <div className="border border-gray-200 rounded-lg p-4">
              <div className="flex justify-between mb-2">
                <span className="font-bold text-sm">상대방은?</span>
                <span className="text-red-500 text-xs">⊗ 필수</span>
              </div>
              <select value={person2Id} onChange={e => setPerson2Id(e.target.value)}
                className="w-full border border-gray-300 rounded px-3 py-2 text-sm">
                <option value="">선택해봐</option>
                {profiles.map(p => <option key={p.id} value={p.id}>{p.name} ({p.relation})</option>)}
              </select>
            </div>

            {formError && <p className="text-red-500 text-sm">⚠ {formError}</p>}

            <button onClick={handleCheck}
              className="btn-yellow rounded-lg py-3 text-center font-bold cursor-pointer w-full block">
              💕 궁합 봐줄게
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
          <div className="bg-white px-4 py-5 text-center">
            <div className="text-5xl font-black mb-2" style={{ color: '#E91E8C' }}>
              {result.score}점
            </div>
            <p className="text-sm text-gray-600 font-medium">{result.summary}</p>
          </div>
          <div className="section-header-green mt-2">갓생 궁합 리딩</div>
          <div style={{ backgroundColor: '#fff', padding: '10px 16px 6px', textAlign: 'center', fontSize: 13, color: '#aaa' }}>
            카드 눌러서 확인해봐
          </div>
          <SajuAccordion readings={result.readings} />
        </div>
      )}
    </div>
  );
}

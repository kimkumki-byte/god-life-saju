'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import type { SajuProfile, ManseryokData, SajuReading } from '@/types';
import { getProfile, getCachedReading, setCachedReading } from '@/lib/storage/sajuStorage';
import { calcManseryok } from '@/lib/manseryok/calculator';
import ManseryokTable from '@/components/saju/ManseryokTable';
import SajuAccordion from '@/components/saju/SajuAccordion';

const LOADING_MSGS = [
  '갓생 살 수 있나 함 보자~~',
  '운명의 당근 씨앗 펼치는 중...',
  '갓생 기운 읽는 중... 잠깐만~~',
  '이거 꽤 흥미롭네.',
  '갓생 가능성 계산 중... 거의 다 왔어~~',
];

export default function SajuDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [profile, setProfile] = useState<SajuProfile | null>(null);
  const [manseryok, setManseryok] = useState<ManseryokData | null>(null);
  const [readings, setReadings] = useState<SajuReading[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [msgIdx, setMsgIdx] = useState(0);

  useEffect(() => {
    if (!loading) return;
    const timer = setInterval(() => setMsgIdx(i => (i + 1) % LOADING_MSGS.length), 1800);
    return () => clearInterval(timer);
  }, [loading]);

  useEffect(() => {
    const p = getProfile(id);
    if (!p) { router.push('/'); return; }
    setProfile(p);

    const [y, m, d] = p.birthDate.split('-').map(Number);
    const ms = calcManseryok(y, m, d, p.birthTime);
    setManseryok(ms);

    // 캐시 확인 (emoji 필드 없으면 구버전 캐시 — 무효화)
    const cached = getCachedReading(id) as { readings: SajuReading[] } | null;
    if (cached?.readings && cached.readings[0]?.emoji) {
      setReadings(cached.readings);
      return;
    }

    // Claude API 호출
    setLoading(true);
    fetch('/api/saju', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ profile: p, manseryok: ms }),
    })
      .then(r => r.json())
      .then(data => {
        if (data.readings) {
          setReadings(data.readings);
          setCachedReading(id, data);
        } else {
          setError(data.error || '오류가 발생했습니다.');
        }
      })
      .catch(() => setError('네트워크 오류가 발생했습니다.'))
      .finally(() => setLoading(false));
  }, [id, router]);

  if (!profile || !manseryok) return null;

  const calLabel = profile.calendarType === 'solar' ? '양력' : '음력';
  const timeLabel = !profile.knowsBirthTime ? '시간 모름' : (profile.birthTime || '시간 미상');
  const genderLabel = profile.gender === 'male' ? '남성' : '여성';
  const [y, m, d] = profile.birthDate.split('-');

  return (
    <div className="bg-gray-100 min-h-screen">
      {/* 상단 정보 */}
      <div style={{ backgroundColor: '#F5C518' }} className="px-4 py-4">
        <div className="flex justify-center mb-1">
          <div style={{ width: 52, height: 52, borderRadius: '50%', overflow: 'hidden', border: '2px solid #fff' }}>
            <img src="/rabbit.jpg" alt="토끼" style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 20%' }} />
          </div>
        </div>
        <h1 className="text-center font-black text-lg mb-2">{profile.name}님의 갓생 사주?</h1>
        <div className="flex flex-wrap justify-center gap-2 text-sm">
          <span className="bg-white/50 rounded-full px-3 py-0.5">{y}년 {m}월 {d}일</span>
          <span className="bg-white/50 rounded-full px-3 py-0.5">{calLabel}</span>
          <span className="bg-white/50 rounded-full px-3 py-0.5">{timeLabel}</span>
        </div>
        <div className="flex justify-center gap-2 text-sm mt-2">
          <span className="bg-white/50 rounded-full px-3 py-0.5">{genderLabel}</span>
          <span className="bg-white/50 rounded-full px-3 py-0.5">{profile.relation}</span>
        </div>
      </div>

      {/* 만세력 */}
      <div className="section-header-green">갓생력</div>
      <div className="bg-white">
        <ManseryokTable data={manseryok} />
      </div>

      {/* 사주 해설 */}
      <div className="section-header-green mt-2">갓생 리딩</div>
      <div style={{ backgroundColor: '#fff', padding: '10px 16px 6px', textAlign: 'center', fontSize: 13, color: '#aaa' }}>
        밑에 눌러서 확인해봐
      </div>

      {loading && (
        <div className="bg-white px-4 py-10 text-center text-gray-400">
          <div className="text-3xl animate-spin inline-block">🥕</div>
          <p className="mt-3 text-sm font-medium text-gray-500">{LOADING_MSGS[msgIdx]}</p>
        </div>
      )}

      {error && (
        <div className="bg-white px-4 py-4 text-center text-red-500 text-sm">{error}</div>
      )}

      {readings.length > 0 && <SajuAccordion readings={readings} />}

    </div>
  );
}

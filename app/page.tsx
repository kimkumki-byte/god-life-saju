'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import type { SajuProfile } from '@/types';
import { getProfiles, deleteProfile } from '@/lib/storage/sajuStorage';
import SajuCard from '@/components/saju/SajuCard';

export default function HomePage() {
  const [profiles, setProfiles] = useState<SajuProfile[]>([]);

  useEffect(() => {
    setProfiles(getProfiles());
  }, []);

  function handleDelete(id: string) {
    if (confirm('이 갓생 기록 삭제할까?')) {
      deleteProfile(id);
      setProfiles(getProfiles());
    }
  }

  return (
    <div>
      <div className="section-header-yellow mx-0">나의 갓생 사주</div>

      <div className="p-4">
        <Link href="/add">
          <div className="btn-green text-center py-3 rounded-lg cursor-pointer">
            🐰 갓생 사주 볼 사람 등록하기
          </div>
        </Link>
      </div>

      {profiles.length === 0 ? (
        <div className="text-center text-gray-400 py-12">
          <div style={{ width: 64, height: 64, borderRadius: '50%', overflow: 'hidden', margin: '0 auto 12px' }}>
            <img src="/rabbit.jpg" alt="토끼" style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 20%' }} />
          </div>
          <p className="font-bold">사주가 캄캄하네..</p>
          <p className="text-sm mt-1">갓생 사주 함 볼까?</p>
        </div>
      ) : (
        <div>
          {profiles.map(p => (
            <SajuCard key={p.id} profile={p} onDelete={handleDelete} />
          ))}
        </div>
      )}
    </div>
  );
}

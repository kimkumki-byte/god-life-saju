'use client';
import Link from 'next/link';
import type { SajuProfile } from '@/types';

interface Props {
  profile: SajuProfile;
  onDelete: (id: string) => void;
}

export default function SajuCard({ profile, onDelete }: Props) {
  const calLabel = profile.calendarType === 'solar' ? '양력' : '음력';
  const timeLabel = !profile.knowsBirthTime ? '시간 모름' : (profile.birthTime || '시간 미상');
  const genderLabel = profile.gender === 'male' ? '남성' : '여성';

  return (
    <div className="bg-white rounded-lg mx-4 mb-3 p-4 shadow-sm flex items-start justify-between">
      <Link href={`/saju/${profile.id}`} className="flex-1">
        <div className="font-bold text-base mb-1">{profile.name}</div>
        <div className="text-sm text-gray-500 flex gap-2">
          <span>{profile.relation}</span>
          <span>{genderLabel}</span>
          <span>{profile.birthDate}</span>
        </div>
        <div className="text-sm text-gray-400 flex gap-2 mt-0.5">
          <span>{calLabel}</span>
          <span>{timeLabel}</span>
        </div>
      </Link>
      <div className="flex items-center gap-3 ml-2">
        <span className="text-xs text-gray-400 bg-gray-100 px-2 py-1 rounded">1당근</span>
        <button
          onClick={() => onDelete(profile.id)}
          className="text-gray-400 hover:text-red-500 text-lg"
          aria-label="삭제"
        >
          🗑
        </button>
      </div>
    </div>
  );
}

'use client';
import { useRouter } from 'next/navigation';
import { SajuForm } from '@/components/saju/SajuForm';

export default function AddPage() {
  const router = useRouter();

  return (
    <div className="bg-white min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3" style={{ backgroundColor: '#2E7D32' }}>
        <span className="text-white font-bold text-base">사주 한번 봐볼까?</span>
        <button onClick={() => router.back()} className="text-white text-xl">✕</button>
      </div>

      <SajuForm
        onSave={() => router.push('/')}
        onCancel={() => router.back()}
      />

      <div className="px-4 pb-4">
        <button onClick={() => router.push('/')}
          className="w-full text-center text-sm text-gray-500 underline">
          내 사주 목록으로 돌아가기 →
        </button>
      </div>
    </div>
  );
}

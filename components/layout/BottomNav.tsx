'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const tabs = [
  { label: '사주', icon: '🐰', subtext: '갓생 사주 함 볼까?', path: '/' },
  { label: '궁합', icon: '💕', subtext: '우리 궁합 찐이야?', path: '/compatibility' },
  { label: '운세', icon: '✨', subtext: '2026 갓생 운세 함 보자', path: '/fortune' },
];

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 flex border-t border-gray-200 bg-white" style={{ maxWidth: 480, margin: '0 auto' }}>
      {tabs.map(tab => {
        const isActive = tab.path === '/'
          ? pathname === '/' || pathname.startsWith('/saju') || pathname === '/add'
          : pathname.startsWith(tab.path);

        return (
          <Link
            key={tab.path}
            href={tab.path}
            className="flex-1 flex flex-col items-center py-2 text-center"
            style={{ backgroundColor: isActive ? '#F5C518' : 'white' }}
          >
            <span className="text-xl">{tab.icon}</span>
            <span className="text-xs font-bold" style={{ color: isActive ? '#333' : '#666' }}>{tab.label}</span>
            <span className="text-[9px]" style={{ color: isActive ? '#555' : '#999' }}>{tab.subtext}</span>
          </Link>
        );
      })}
    </nav>
  );
}

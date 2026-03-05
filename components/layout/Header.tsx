'use client';
import Link from 'next/link';
import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import AuthModal from '@/components/auth/AuthModal';
import SideDrawer from '@/components/layout/SideDrawer';

export default function Header() {
  const { user } = useAuth();
  const [showAuth, setShowAuth] = useState(false);
  const [showDrawer, setShowDrawer] = useState(false);

  return (
    <>
      <header className="flex items-center justify-between px-4 py-2 bg-white border-b border-gray-200 sticky top-0 z-10">
        {/* 로고 */}
        <Link href="/">
          <div className="flex items-center gap-1.5 cursor-pointer">
            <div className="w-9 h-9 rounded-full overflow-hidden" style={{ border: '2px solid #F5C518' }}>
              <img src="/rabbit.jpg" alt="토끼" style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 20%' }} />
            </div>
            <span style={{ fontSize: 16, fontWeight: 800, letterSpacing: '-0.3px', color: '#1a1a1a' }}>갓생살고시퍼?</span>
          </div>
        </Link>

        {/* 우측 버튼들 */}
        <div className="flex items-center gap-3">
          {/* 🍀 재화 */}
          <button
            className="flex items-center gap-1 text-sm font-bold text-green-700 bg-green-50 rounded-full px-2.5 py-1"
            onClick={() => {}}
          >
            <span>🥕</span>
            <span>{user ? user.coins : '-'}</span>
          </button>

          {/* ☰ 햄버거 */}
          <button
            className="text-2xl text-gray-600"
            onClick={() => setShowDrawer(true)}
          >
            ☰
          </button>
        </div>
      </header>

      {showAuth && <AuthModal onClose={() => setShowAuth(false)} />}
      {showDrawer && (
        <SideDrawer
          onClose={() => setShowDrawer(false)}
          onLoginClick={() => setShowAuth(true)}
        />
      )}
    </>
  );
}

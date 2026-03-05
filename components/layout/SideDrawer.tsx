'use client';
import { useAuth } from '@/context/AuthContext';

const CONTACT_EMAIL = 'kimkumki@naver.com';

interface Props {
  onClose: () => void;
  onLoginClick: () => void;
}

export default function SideDrawer({ onClose, onLoginClick }: Props) {
  const { user, logout, deleteAccount } = useAuth();

  const handleLogout = () => {
    logout();
    onClose();
  };

  const handleDelete = () => {
    if (confirm('정말 탈퇴 할거야?\n모든 갓생 기록이 삭제돼.')) {
      deleteAccount();
      onClose();
    }
  };

  const handleContact = () => {
    window.location.href = `mailto:${CONTACT_EMAIL}`;
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end" style={{ maxWidth: 480, margin: '0 auto', left: 0, right: 0 }}>
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative bg-white w-72 h-full z-10 flex flex-col shadow-xl">
        {/* 상단 */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <span className="font-black text-base" style={{ color: '#2E7D32' }}>메뉴</span>
          <button onClick={onClose} className="text-gray-400 text-xl font-light">✕</button>
        </div>

        {user ? (
          <>
            {/* 로그인 상태 */}
            <div className="px-5 py-4 bg-gray-50 border-b border-gray-100">
              <p className="font-bold text-sm">{user.name}</p>
              <p className="text-xs text-gray-400 mt-0.5">{user.email}</p>
              <p className="text-xs mt-1">
                <span className="text-green-700 font-bold">🥕 {user.coins}</span>
                <span className="text-gray-400 ml-1">당근</span>
              </p>
            </div>

            <nav className="flex-1 py-2">
              <DrawerItem label="사용내역" icon="📋" onClick={() => {}} />
              <DrawerItem label="문의하기" icon="✉️" onClick={handleContact} />
            </nav>

            <div className="border-t border-gray-100 py-2">
              <DrawerItem label="로그아웃" icon="🚪" onClick={handleLogout} />
              <DrawerItem label="회원탈퇴" icon="⚠️" onClick={handleDelete} danger />
            </div>
          </>
        ) : (
          <>
            {/* 비로그인 상태 */}
            <div className="px-5 py-5 border-b border-gray-100">
              <p className="text-sm text-gray-500 mb-3">로그인하면 사주 저장돼. 갓생 기록 남겨봐.</p>
              <button
                className="btn-green text-sm"
                onClick={() => { onClose(); onLoginClick(); }}
              >
                로그인 / 회원가입
              </button>
            </div>

            <nav className="flex-1 py-2">
              <DrawerItem label="문의하기" icon="✉️" onClick={handleContact} />
            </nav>
          </>
        )}
      </div>
    </div>
  );
}

function DrawerItem({ label, icon, onClick, danger }: {
  label: string; icon: string; onClick: () => void; danger?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-5 py-3.5 text-sm text-left hover:bg-gray-50 active:bg-gray-100 ${danger ? 'text-red-500' : 'text-gray-700'}`}
    >
      <span>{icon}</span>
      <span className="font-medium">{label}</span>
    </button>
  );
}

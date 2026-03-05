'use client';
import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { login, register } from '@/lib/storage/authStorage';

interface Props {
  onClose: () => void;
}

export default function AuthModal({ onClose }: Props) {
  const { setUser } = useAuth();
  const [tab, setTab] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = () => {
    setError('');
    if (!email || !password) { setError('이메일과 비밀번호를 입력해주세요.'); return; }
    const user = login(email, password);
    if (!user) { setError('이메일 또는 비밀번호가 올바르지 않습니다.'); return; }
    setUser(user);
    onClose();
  };

  const handleRegister = () => {
    setError('');
    if (!name || !email || !password) { setError('모든 항목을 입력해주세요.'); return; }
    if (password.length < 6) { setError('비밀번호는 6자 이상이어야 합니다.'); return; }
    const user = register(name, email, password);
    if (!user) { setError('이미 사용 중인 이메일입니다.'); return; }
    setUser(user);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center" style={{ maxWidth: 480, margin: '0 auto', left: 0, right: 0 }}>
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative bg-white rounded-t-2xl w-full px-5 pt-5 pb-8 z-10">
        {/* 탭 */}
        <div className="flex mb-5 border-b border-gray-200">
          <button
            className={`flex-1 py-2 font-bold text-sm ${tab === 'login' ? 'border-b-2 border-green-700 text-green-700' : 'text-gray-400'}`}
            onClick={() => { setTab('login'); setError(''); }}
          >로그인</button>
          <button
            className={`flex-1 py-2 font-bold text-sm ${tab === 'register' ? 'border-b-2 border-green-700 text-green-700' : 'text-gray-400'}`}
            onClick={() => { setTab('register'); setError(''); }}
          >회원가입</button>
        </div>

        {tab === 'register' && (
          <div className="mb-3">
            <label className="text-xs text-gray-500 mb-1 block">이름</label>
            <input
              className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-green-600"
              placeholder="이름을 입력하세요"
              value={name}
              onChange={e => setName(e.target.value)}
            />
          </div>
        )}

        <div className="mb-3">
          <label className="text-xs text-gray-500 mb-1 block">이메일</label>
          <input
            type="email"
            className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-green-600"
            placeholder="이메일을 입력하세요"
            value={email}
            onChange={e => setEmail(e.target.value)}
          />
        </div>

        <div className="mb-4">
          <label className="text-xs text-gray-500 mb-1 block">비밀번호</label>
          <input
            type="password"
            className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-green-600"
            placeholder={tab === 'register' ? '6자 이상 입력하세요' : '비밀번호를 입력하세요'}
            value={password}
            onChange={e => setPassword(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && (tab === 'login' ? handleLogin() : handleRegister())}
          />
        </div>

        {error && <p className="text-red-500 text-xs mb-3">{error}</p>}

        <button
          className="btn-green text-base"
          onClick={tab === 'login' ? handleLogin : handleRegister}
        >
          {tab === 'login' ? '로그인' : '회원가입'}
        </button>
      </div>
    </div>
  );
}

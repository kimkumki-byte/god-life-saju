import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/context/AuthContext';
import Header from '@/components/layout/Header';
import BottomNav from '@/components/layout/BottomNav';

export const metadata: Metadata = {
  title: '갓생 살고시퍼?',
  description: '사주로 보는 나의 갓생 가능성',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body>
        <AuthProvider>
          <div style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', backgroundColor: '#F0F0F0', position: 'relative' }}>
            <Header />
            <main style={{ paddingBottom: 80 }}>
              {children}
            </main>
            <BottomNav />
          </div>
        </AuthProvider>
      </body>
    </html>
  );
}

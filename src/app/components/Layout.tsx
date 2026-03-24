import { Link, Outlet, useLocation } from 'react-router';
import { Code2, Users, Trophy, LogIn, UserCircle, LogOut, Settings } from 'lucide-react';
import { useState, useEffect } from 'react';
import { getCurrentUser, logout, type User } from '../auth';
import { AuthModal } from './AuthModal';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { getGoogleClientId } from '../auth';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';

export function Layout() {
  const location = useLocation();
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const googleClientId = getGoogleClientId();

  useEffect(() => {
    setCurrentUser(getCurrentUser());
  }, []);

  const isActive = (path: string) => {
    if (path === '/') {
      return location.pathname === '/';
    }
    return location.pathname.startsWith(path);
  };

  const handleAuthSuccess = () => {
    setCurrentUser(getCurrentUser());
  };

  const handleLogout = () => {
    logout();
    setCurrentUser(null);
  };

  const openAuthModal = (mode: 'login' | 'signup') => {
    setAuthMode(mode);
    setAuthModalOpen(true);
  };

  const LayoutContent = () => (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link to="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
              <Code2 className="w-8 h-8 text-indigo-600" />
              <span className="font-bold text-xl text-gray-900">Daker's Hackathon Platform</span>
            </Link>

            <nav className="flex items-center gap-6">
              <Link
                to="/"
                className={`flex items-center gap-2 px-3 py-2 rounded-md transition-colors ${
                  isActive('/')
                    ? 'bg-indigo-50 text-indigo-700 font-medium'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                }`}
              >
                <Trophy className="w-5 h-5" />
                <span>해커톤</span>
              </Link>
              <Link
                to="/camp"
                className={`flex items-center gap-2 px-3 py-2 rounded-md transition-colors ${
                  isActive('/camp')
                    ? 'bg-indigo-50 text-indigo-700 font-medium'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                }`}
              >
                <Users className="w-5 h-5" />
                <span>캠프</span>
              </Link>
              <Link
                to="/rankings"
                className={`flex items-center gap-2 px-3 py-2 rounded-md transition-colors ${
                  isActive('/rankings')
                    ? 'bg-indigo-50 text-indigo-700 font-medium'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                }`}
              >
                <Trophy className="w-5 h-5" />
                <span>랭킹</span>
              </Link>
              <Link
                to="/my-teams"
                className={`flex items-center gap-2 px-3 py-2 rounded-md transition-colors ${
                  isActive('/my-teams')
                    ? 'bg-indigo-50 text-indigo-700 font-medium'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                }`}
              >
                <Users className="w-5 h-5" />
                <span>내 팀</span>
              </Link>

              <div className="flex-1"></div>

              {currentUser ? (
                <DropdownMenu.Root>
                  <DropdownMenu.Trigger asChild>
                    <button className="flex items-center gap-2 px-3 py-2 rounded-md bg-indigo-50 text-indigo-700 hover:bg-indigo-100 transition-colors">
                      {currentUser.picture ? (
                        <img src={currentUser.picture} alt={currentUser.name} className="w-6 h-6 rounded-full" />
                      ) : (
                        <UserCircle className="w-5 h-5" />
                      )}
                      <span className="font-medium">{currentUser.name}</span>
                    </button>
                  </DropdownMenu.Trigger>

                  <DropdownMenu.Portal>
                    <DropdownMenu.Content
                      className="min-w-[200px] bg-white rounded-md shadow-lg border border-gray-200 p-1 z-50"
                      sideOffset={5}
                    >
                      <div className="px-3 py-2 border-b border-gray-100">
                        <p className="text-sm font-medium text-gray-900">{currentUser.name}</p>
                        <p className="text-xs text-gray-500">{currentUser.email}</p>
                        {currentUser.provider === 'google' && (
                          <p className="text-xs text-indigo-600 mt-1">Google 계정</p>
                        )}
                      </div>

                      <DropdownMenu.Item
                        className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded cursor-pointer outline-none"
                        onSelect={() => window.location.href = '/my-teams'}
                      >
                        <Users className="w-4 h-4" />
                        <span>내 팀 관리</span>
                      </DropdownMenu.Item>

                      <DropdownMenu.Item
                        className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded cursor-pointer outline-none"
                        onSelect={() => window.location.href = '/settings'}
                      >
                        <Settings className="w-4 h-4" />
                        <span>설정</span>
                      </DropdownMenu.Item>

                      <DropdownMenu.Separator className="h-px bg-gray-200 my-1" />

                      <DropdownMenu.Item
                        className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded cursor-pointer outline-none"
                        onSelect={handleLogout}
                      >
                        <LogOut className="w-4 h-4" />
                        <span>로그아웃</span>
                      </DropdownMenu.Item>
                    </DropdownMenu.Content>
                  </DropdownMenu.Portal>
                </DropdownMenu.Root>
              ) : (
                <button
                  onClick={() => openAuthModal('login')}
                  className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:text-gray-900 transition-colors"
                >
                  <LogIn className="w-5 h-5" />
                  <span>로그인</span>
                </button>
              )}
            </nav>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Outlet />
      </main>

      <footer className="bg-white border-t border-gray-200 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center text-gray-500 text-sm">
            <p>© 2026 Hackathon Platform. Made with Vibe Coding.</p>
          </div>
        </div>
      </footer>

      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        mode={authMode}
        onSuccess={handleAuthSuccess}
      />
    </div>
  );

  // Wrap with GoogleOAuthProvider if clientId is available
  if (googleClientId) {
    return (
      <GoogleOAuthProvider clientId={googleClientId}>
        <LayoutContent />
      </GoogleOAuthProvider>
    );
  }

  return <LayoutContent />;
}
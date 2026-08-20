import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

interface HeaderProps {
  currentView: 'home' | 'workspace' | 'my-filings';
  onNavigate: (view: 'home' | 'workspace' | 'my-filings') => void;
  selectedCity: string;
  onSelectCity: (city: string) => void;
  unreadNotifications?: number;
  filingsCount?: number;
}

export const CITIES = [
  'Bengaluru',
  'Springfield',
  'New York',
  'San Francisco',
  'Chicago',
  'Mumbai',
  'Delhi',
  'London',
];

export const Header: React.FC<HeaderProps> = ({
  currentView,
  onNavigate,
  selectedCity,
  onSelectCity,
  unreadNotifications = 2,
  filingsCount = 0,
}) => {
  const { user, loading, signIn, signOut } = useAuth();
  const [showCityMenu, setShowCityMenu] = useState(false);
  const [showNotificationMenu, setShowNotificationMenu] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [authWorking, setAuthWorking] = useState(false);

  const handleSignIn = async () => {
    setAuthWorking(true);
    try {
      await signIn();
    } catch (err) {
      console.error('Sign-in error:', err);
    } finally {
      setAuthWorking(false);
    }
  };

  const handleSignOut = async () => {
    setAuthWorking(true);
    try {
      await signOut();
      setShowProfileMenu(false);
    } catch (err) {
      console.error('Sign-out error:', err);
    } finally {
      setAuthWorking(false);
    }
  };

  return (
    <header className="bg-white/95 backdrop-blur-md border-b border-[#E2E8F0] sticky top-0 z-50 transition-all duration-200">
      <div className="flex justify-between items-center w-full px-4 sm:px-8 md:px-10 max-w-[1280px] mx-auto h-16">
        {/* Brand & Badges */}
        <div className="flex items-center gap-4">
          <button
            onClick={() => onNavigate('home')}
            className="font-headline text-[22px] font-bold text-[#0F172A] flex items-center gap-2 tracking-tight group text-left cursor-pointer"
          >
            <span className="material-symbols-outlined fill text-[#006c4a] text-[26px] group-hover:rotate-[-6deg] transition-transform duration-200">
              gavel
            </span>
            <span>CaseLoop</span>
          </button>

          <div className="hidden md:flex items-center gap-2">
            {/* City Selector Pill */}
            <div className="relative">
              <button
                onClick={() => setShowCityMenu(!showCityMenu)}
                className="flex items-center gap-1.5 px-2.5 py-1 bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#475569] hover:text-[#0F172A] rounded-full border border-[#CBD5E1] text-[12px] font-medium transition-colors cursor-pointer"
                title="Change jurisdiction location"
              >
                <span className="material-symbols-outlined text-[15px] text-[#64748B]">location_on</span>
                <span>{selectedCity}</span>
                <span className="material-symbols-outlined text-[14px] text-[#94A3B8]">arrow_drop_down</span>
              </button>

              {showCityMenu && (
                <div className="absolute left-0 mt-1.5 w-44 bg-white rounded-lg shadow-lg border border-[#E2E8F0] py-1 z-50 animate-in fade-in zoom-in-95 duration-150">
                  <div className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8] border-b border-[#F1F5F9]">
                    Select Jurisdiction
                  </div>
                  {CITIES.map((city) => (
                    <button
                      key={city}
                      onClick={() => {
                        onSelectCity(city);
                        setShowCityMenu(false);
                      }}
                      className={`w-full text-left px-3 py-1.5 text-[13px] flex items-center justify-between hover:bg-[#F8FAFC] transition-colors ${
                        selectedCity === city ? 'font-semibold text-[#006c4a] bg-[#F0FDF4]' : 'text-[#334155]'
                      }`}
                    >
                      {city}
                      {selectedCity === city && (
                        <span className="material-symbols-outlined text-[16px] text-[#006c4a]">check</span>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Cloud Real-Time Status Pill */}
            <div className="flex items-center gap-1.5 px-2.5 py-1 bg-[#059669]/10 rounded-full border border-[#059669]/25 text-[11.5px] font-medium text-[#059669]">
              <span className="w-2 h-2 rounded-full bg-[#059669] animate-pulse"></span>
              <span>{user ? 'Cloud Synced (Firebase)' : 'Local Mode'}</span>
            </div>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex items-center gap-4 sm:gap-7">
          <button
            onClick={() => onNavigate('home')}
            className={`text-[13.5px] font-medium transition-colors cursor-pointer flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg ${
              currentView === 'home'
                ? 'text-[#006c4a] font-bold bg-[#F0FDF4]'
                : 'text-[#64748B] hover:text-[#0F172A] hover:bg-[#F8FAFC]'
            }`}
          >
            <span className="material-symbols-outlined text-[18px]">auto_awesome</span>
            <span>Intake & Rulebooks</span>
          </button>

          <button
            onClick={() => onNavigate('workspace')}
            className={`text-[13.5px] font-medium transition-colors cursor-pointer flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg ${
              currentView === 'workspace'
                ? 'text-[#006c4a] font-bold bg-[#F0FDF4]'
                : 'text-[#64748B] hover:text-[#0F172A] hover:bg-[#F8FAFC]'
            }`}
          >
            <span className="material-symbols-outlined text-[18px]">edit_document</span>
            <span>Case Workspace</span>
          </button>

          <button
            onClick={() => onNavigate('my-filings')}
            className={`text-[13.5px] font-medium transition-colors cursor-pointer flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg relative ${
              currentView === 'my-filings'
                ? 'text-[#006c4a] font-bold bg-[#F0FDF4]'
                : 'text-[#64748B] hover:text-[#0F172A] hover:bg-[#F8FAFC]'
            }`}
          >
            <span className="material-symbols-outlined text-[18px]">folder</span>
            <span>My Filings</span>
            {filingsCount > 0 && (
              <span className="text-[10px] font-bold px-1.5 py-0.2 bg-[#006c4a] text-white rounded-full">
                {filingsCount}
              </span>
            )}
          </button>
        </nav>

        {/* Trailing Actions & Profile */}
        <div className="flex items-center gap-3">
          {/* Notifications */}
          <div className="relative">
            <button
              onClick={() => setShowNotificationMenu(!showNotificationMenu)}
              className="text-[#64748B] hover:text-[#0F172A] flex items-center justify-center w-9 h-9 rounded-full bg-[#F1F5F9] hover:bg-[#E2E8F0] border border-[#CBD5E1] transition-colors relative cursor-pointer"
              title="Notifications"
            >
              <span className="material-symbols-outlined text-[18px]">notifications</span>
              {unreadNotifications > 0 && (
                <span className="absolute top-1 right-1 w-2 h-2 bg-[#D97706] rounded-full ring-2 ring-white"></span>
              )}
            </button>

            {showNotificationMenu && (
              <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-xl border border-[#E2E8F0] p-3 z-50 animate-in fade-in duration-150">
                <div className="flex justify-between items-center pb-2 border-b border-[#F1F5F9] mb-2">
                  <span className="font-headline font-semibold text-[14px] text-[#0F172A]">Filing Alerts</span>
                  <span className="text-[11px] text-[#059669] font-medium bg-[#059669]/10 px-2 py-0.5 rounded">2 Active</span>
                </div>
                <div className="flex flex-col gap-2">
                  <div className="p-2.5 bg-[#FEF3C7]/60 border border-[#FDE68A] rounded-lg text-[12px]">
                    <div className="font-semibold text-[#92400E] flex items-center gap-1">
                      <span className="material-symbols-outlined text-[14px]">timer</span>
                      Statutory Clock Notice
                    </div>
                    <p className="text-[#78350F] mt-0.5">Agency response required within 18 statutory calendar days.</p>
                  </div>
                  <div className="p-2.5 bg-[#F0FDF4] border border-[#DCFCE7] rounded-lg text-[12px]">
                    <div className="font-semibold text-[#166534] flex items-center gap-1">
                      <span className="material-symbols-outlined text-[14px]">cloud_done</span>
                      Firebase Real-time Storage
                    </div>
                    <p className="text-[#14532D] mt-0.5">Your filings are synced automatically with zero data loss.</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* User Sign-In or Profile Avatar */}
          {loading ? (
            <div className="w-8 h-8 rounded-full bg-slate-200 animate-pulse"></div>
          ) : user ? (
            <div className="relative">
              <button
                onClick={() => setShowProfileMenu(!showProfileMenu)}
                className="flex items-center gap-2 px-2 py-1 rounded-full border border-[#CBD5E1] hover:border-[#94A3B8] bg-white transition-all cursor-pointer shadow-xs"
                title="Account Settings"
              >
                <img
                  alt={user.displayName || 'User'}
                  className="w-7 h-7 rounded-full object-cover border border-[#E2E8F0]"
                  src={
                    user.photoURL ||
                    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
                  }
                />
                <span className="hidden sm:inline text-[12px] font-semibold text-[#1E293B] max-w-[90px] truncate">
                  {user.displayName?.split(' ')[0] || 'Citizen'}
                </span>
                <span className="material-symbols-outlined text-[14px] text-[#94A3B8]">expand_more</span>
              </button>

              {showProfileMenu && (
                <div className="absolute right-0 mt-2 w-64 bg-white rounded-xl shadow-xl border border-[#E2E8F0] p-3 z-50 animate-in fade-in duration-150">
                  <div className="flex items-center gap-2.5 pb-2.5 border-b border-[#F1F5F9]">
                    <img
                      src={
                        user.photoURL ||
                        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
                      }
                      alt="User"
                      className="w-9 h-9 rounded-full object-cover border border-[#E2E8F0]"
                    />
                    <div className="overflow-hidden">
                      <div className="font-semibold text-[13px] text-[#0F172A] truncate">
                        {user.displayName || 'Citizen User'}
                      </div>
                      <div className="text-[11px] text-[#64748B] truncate">{user.email}</div>
                    </div>
                  </div>

                  <div className="mt-2 flex flex-col gap-1 text-[13px]">
                    <div className="px-2 py-1 text-[11px] font-medium text-[#059669] bg-[#DCFCE7]/60 rounded flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-[14px]">cloud_sync</span>
                      <span>Real-time Cloud Database Active</span>
                    </div>

                    <button
                      onClick={() => {
                        onNavigate('my-filings');
                        setShowProfileMenu(false);
                      }}
                      className="w-full text-left px-2 py-1.5 hover:bg-[#F8FAFC] rounded text-[#334155] flex items-center gap-2 cursor-pointer mt-1"
                    >
                      <span className="material-symbols-outlined text-[16px]">folder</span>
                      <span>My Cloud Filings ({filingsCount})</span>
                    </button>

                    <button
                      onClick={() => {
                        onNavigate('workspace');
                        setShowProfileMenu(false);
                      }}
                      className="w-full text-left px-2 py-1.5 hover:bg-[#F8FAFC] rounded text-[#334155] flex items-center gap-2 cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[16px]">edit_note</span>
                      <span>Current Draft Workspace</span>
                    </button>

                    <div className="border-t border-[#F1F5F9] my-1"></div>

                    <button
                      onClick={handleSignOut}
                      disabled={authWorking}
                      className="w-full text-left px-2 py-1.5 hover:bg-[#FEF2F2] rounded text-[#DC2626] font-medium flex items-center gap-2 cursor-pointer transition-colors"
                    >
                      <span className="material-symbols-outlined text-[16px]">logout</span>
                      <span>{authWorking ? 'Signing Out...' : 'Sign Out'}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <button
              onClick={handleSignIn}
              disabled={authWorking}
              className="bg-[#0F172A] hover:bg-[#1E293B] text-white text-[12.5px] font-medium px-3.5 py-1.5 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer shadow-xs disabled:opacity-60"
            >
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24">
                <path
                  fill="currentColor"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="currentColor"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="currentColor"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="currentColor"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
              <span>{authWorking ? 'Connecting...' : 'Sign In'}</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};

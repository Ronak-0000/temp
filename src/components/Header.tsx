import React, { useState } from 'react';

interface HeaderProps {
  currentView: 'home' | 'workspace' | 'my-filings';
  onNavigate: (view: 'home' | 'workspace' | 'my-filings') => void;
  selectedCity: string;
  onSelectCity: (city: string) => void;
  unreadNotifications?: number;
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
}) => {
  const [showCityMenu, setShowCityMenu] = useState(false);
  const [showNotificationMenu, setShowNotificationMenu] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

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

            {/* Privacy Shield Pill */}
            <div className="flex items-center gap-1 px-2.5 py-1 bg-[#059669]/10 rounded-full border border-[#059669]/25 text-[12px] font-medium text-[#059669]">
              <span className="material-symbols-outlined text-[15px]">verified_user</span>
              <span>Privacy Protected</span>
            </div>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex items-center gap-6 sm:gap-8">
          <button
            onClick={() => onNavigate('home')}
            className={`text-[14px] font-medium transition-colors cursor-pointer flex items-center gap-1.5 ${
              currentView === 'home'
                ? 'text-[#0F172A] font-bold'
                : 'text-[#64748B] hover:text-[#0F172A]'
            }`}
          >
            <span className="material-symbols-outlined text-[18px]">auto_stories</span>
            <span className="hidden sm:inline">Rulebooks</span>
          </button>

          <button
            onClick={() => onNavigate('my-filings')}
            className={`text-[14px] font-medium transition-colors cursor-pointer flex items-center gap-1.5 py-1 ${
              currentView === 'my-filings'
                ? 'text-[#0F172A] font-bold border-b-2 border-[#0F172A]'
                : 'text-[#64748B] hover:text-[#0F172A]'
            }`}
          >
            <span className="material-symbols-outlined text-[18px]">folder</span>
            <span>My Filings</span>
          </button>

          <button
            onClick={() => onNavigate('workspace')}
            className={`hidden md:flex items-center gap-1.5 text-[14px] font-medium transition-colors cursor-pointer ${
              currentView === 'workspace'
                ? 'text-[#0F172A] font-bold border-b-2 border-[#0F172A] py-1'
                : 'text-[#64748B] hover:text-[#0F172A]'
            }`}
          >
            <span className="material-symbols-outlined text-[18px]">edit_document</span>
            <span>Workspace</span>
          </button>
        </nav>

        {/* Trailing Actions & Profile */}
        <div className="flex items-center gap-3">
          {/* Quick Icons */}
          <div className="hidden sm:flex items-center gap-2">
            <button
              onClick={() => onNavigate('workspace')}
              className="text-[#64748B] hover:text-[#0F172A] p-2 rounded-full hover:bg-[#F1F5F9] transition-colors cursor-pointer"
              title="Encrypted Vault Verification"
            >
              <span className="material-symbols-outlined text-[20px]">verified_user</span>
            </button>
            <button
              onClick={() => onNavigate('home')}
              className="text-[#64748B] hover:text-[#0F172A] p-2 rounded-full hover:bg-[#F1F5F9] transition-colors cursor-pointer"
              title="Courts & Civic Hub"
            >
              <span className="material-symbols-outlined text-[20px]">location_city</span>
            </button>
          </div>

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
                  <span className="font-headline font-semibold text-[14px] text-[#0F172A]">Notifications</span>
                  <span className="text-[11px] text-[#059669] font-medium bg-[#059669]/10 px-2 py-0.5 rounded">2 New</span>
                </div>
                <div className="flex flex-col gap-2">
                  <div className="p-2 bg-[#FEF3C7]/40 border border-[#FEF3C7] rounded-lg text-[12px]">
                    <div className="font-semibold text-[#92400E] flex items-center gap-1">
                      <span className="material-symbols-outlined text-[14px]">warning</span>
                      Smith v. Horizon Corp
                    </div>
                    <p className="text-[#78350F] mt-0.5">Statutory opposition reply due in 2 calendar days.</p>
                  </div>
                  <div className="p-2 bg-[#F0FDF4] border border-[#DCFCE7] rounded-lg text-[12px]">
                    <div className="font-semibold text-[#166534] flex items-center gap-1">
                      <span className="material-symbols-outlined text-[14px]">check_circle</span>
                      Sunshine Law Request #4992
                    </div>
                    <p className="text-[#14532D] mt-0.5">Automated stress-test score verified at 84%.</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* User Profile Avatar */}
          <div className="relative">
            <div
              onClick={() => setShowProfileMenu(!showProfileMenu)}
              className="w-9 h-9 rounded-full overflow-hidden border border-[#CBD5E1] cursor-pointer hover:ring-2 hover:ring-[#0F172A]/20 transition-all flex-shrink-0"
              title="Citizen Account"
            >
              <img
                alt="Citizen Profile"
                className="w-full h-full object-cover"
                src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80"
              />
            </div>

            {showProfileMenu && (
              <div className="absolute right-0 mt-2 w-60 bg-white rounded-xl shadow-xl border border-[#E2E8F0] p-3 z-50 animate-in fade-in duration-150">
                <div className="flex items-center gap-2 pb-2 border-b border-[#F1F5F9]">
                  <div className="w-8 h-8 rounded-full overflow-hidden">
                    <img
                      src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80"
                      alt="User"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <div className="font-semibold text-[13px] text-[#0F172A]">Jane Doe</div>
                    <div className="text-[11px] text-[#64748B]">Verified Citizen #CL-9021</div>
                  </div>
                </div>
                <div className="mt-2 flex flex-col gap-1 text-[13px]">
                  <button
                    onClick={() => {
                      onNavigate('my-filings');
                      setShowProfileMenu(false);
                    }}
                    className="w-full text-left px-2 py-1.5 hover:bg-[#F8FAFC] rounded text-[#334155] flex items-center gap-2"
                  >
                    <span className="material-symbols-outlined text-[16px]">folder</span>
                    My Filings
                  </button>
                  <button
                    onClick={() => {
                      onNavigate('workspace');
                      setShowProfileMenu(false);
                    }}
                    className="w-full text-left px-2 py-1.5 hover:bg-[#F8FAFC] rounded text-[#334155] flex items-center gap-2"
                  >
                    <span className="material-symbols-outlined text-[16px]">edit_note</span>
                    Current Filing Draft
                  </button>
                  <div className="border-t border-[#F1F5F9] my-1"></div>
                  <div className="px-2 py-1 text-[11px] text-[#94A3B8]">
                    Civic Tech Encryption v2.4 (Active)
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

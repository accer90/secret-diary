import React, { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BookOpen,
  CalendarDays,
  Heart,
  Home,
  Images,
  Lock,
  Menu,
  PenLine,
  Settings,
  X,
} from 'lucide-react';
import { DearlyLogo } from '../common/DearlyLogo';
import { AvatarBadge } from '../common/AvatarBadge';
import { SaveIndicator } from '../common/SaveIndicator';
import { useVault } from '../../context/VaultContext';

const NAV_ITEMS = [
  { to: '/app', label: 'My Diary', icon: Home, end: true },
  { to: '/app/entries', label: 'All Entries', icon: BookOpen },
  { to: '/app/memories', label: 'My Memories', icon: Images },
  { to: '/app/favorites', label: 'Favorites', icon: Heart },
  { to: '/app/calendar', label: 'Calendar', icon: CalendarDays },
  { to: '/app/settings', label: 'Settings', icon: Settings },
];

export function AppShell() {
  const { activeProfile, lockVault } = useVault();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [todayFormatted] = useState(() =>
    new Date().toLocaleDateString(undefined, {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
    })
  );

  const handleLock = () => {
    lockVault(activeProfile?.id || null);
  };

  const renderNavLinks = (onNavigate) => (
    <nav className="space-y-1.5" aria-label="Diary Navigation">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={onNavigate}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-medium transition-all ${
                isActive
                  ? 'bg-[#FCE4EC]/75 text-[#40333A] shadow-2xs border border-[#F4B8C8]/60'
                  : 'text-[#7A6771] hover:bg-[#FFF1F5] hover:text-[#40333A] border border-transparent'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <Icon
                  className={`w-4 h-4 ${
                    isActive ? 'text-[#D9799A]' : 'text-[#96838D]'
                  }`}
                />
                <span>{item.label}</span>
              </>
            )}
          </NavLink>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-68 lg:flex-col lg:fixed lg:inset-y-0 bg-white/85 backdrop-blur-sm border-r border-[#F4B8C8]/35 px-5 py-6 justify-between z-20">
        <div className="space-y-8">
          <div className="px-2">
            <DearlyLogo to="/app" size="md" />
          </div>

          <NavLink
            to="/app/write"
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#D9799A] hover:bg-[#C86387] text-white text-sm font-semibold shadow-sm transition-all"
          >
            <PenLine className="w-4 h-4" />
            New Diary Entry
          </NavLink>

          {renderNavLinks(undefined)}
        </div>

        <div className="space-y-3 pt-6 border-t border-[#F4B8C8]/25">
          <div className="flex items-center gap-3 px-2">
            <AvatarBadge
              username={activeProfile?.username}
              avatarId={activeProfile?.avatarId}
              size="sm"
            />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[#40333A] truncate">
                {activeProfile?.username}
              </p>
              <p className="text-[11px] text-[#96838D]">Private Vault</p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLock}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-[#FFF1F5] hover:bg-[#FCE4EC] text-[#40333A] text-xs font-semibold border border-[#F4B8C8]/50 transition-colors cursor-pointer"
          >
            <Lock className="w-3.5 h-3.5 text-[#D9799A]" />
            Lock Diary
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-[#40333A]/25 backdrop-blur-xs"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 w-72 max-w-[85vw] h-full bg-white border-r border-[#F4B8C8]/40 p-5 flex flex-col justify-between"
            >
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <DearlyLogo to="/app" size="sm" />
                  <button
                    type="button"
                    onClick={() => setMobileMenuOpen(false)}
                    aria-label="Close navigation"
                    className="p-2 rounded-full text-[#96838D] hover:bg-[#FFF1F5]"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <NavLink
                  to="/app/write"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#D9799A] text-white text-sm font-semibold"
                >
                  <PenLine className="w-4 h-4" />
                  New Diary Entry
                </NavLink>

                {renderNavLinks(() => setMobileMenuOpen(false))}
              </div>

              <button
                type="button"
                onClick={handleLock}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-full bg-[#FFF1F5] text-[#40333A] text-sm font-semibold border border-[#F4B8C8]/50"
              >
                <Lock className="w-4 h-4 text-[#D9799A]" />
                Lock Diary
              </button>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-68 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="sticky top-0 z-10 bg-[#FFF7FA]/85 backdrop-blur-md border-b border-[#F4B8C8]/30 px-4 sm:px-8 py-4">
          <div className="max-w-5xl mx-auto flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open navigation menu"
                className="lg:hidden p-2 rounded-xl bg-white border border-[#F4B8C8]/60 text-[#40333A] hover:bg-[#FFF1F5]"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div className="min-w-0">
                <p className="text-sm sm:text-base font-semibold text-[#40333A] truncate">
                  Welcome back, {activeProfile?.username}
                </p>
                <p className="text-xs text-[#96838D] truncate">{todayFormatted}</p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
              <SaveIndicator />
              <div className="hidden sm:block">
                <AvatarBadge
                  username={activeProfile?.username}
                  avatarId={activeProfile?.avatarId}
                  size="sm"
                />
              </div>
              <button
                type="button"
                onClick={handleLock}
                title="Lock Diary"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white hover:bg-[#FCE4EC]/60 border border-[#F4B8C8]/60 text-xs font-semibold text-[#40333A] transition-colors cursor-pointer"
              >
                <Lock className="w-3.5 h-3.5 text-[#D9799A]" />
                <span className="hidden sm:inline">Lock Diary</span>
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-8 py-6 sm:py-8">
          <div className="max-w-5xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}

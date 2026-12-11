import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { BookOpen, Calendar, Heart, Images, PenLine, Sparkles } from 'lucide-react';
import { useVault } from '../context/VaultContext';
import { EntryCard } from '../components/diary/EntryCard';
import { MiniCalendar } from '../components/diary/MiniCalendar';
import { toLocalDateKey } from '../utils/dateUtils';
import { PageTransition } from '../components/common/PageTransition';

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export function DashboardPage() {
  const navigate = useNavigate();
  const { activeProfile, entries, memories, toggleEntryFavorite } = useVault();
  const [nowDate] = useState(() => new Date());
  const todayKey = toLocalDateKey(nowDate);

  const recentEntries = useMemo(() => entries.slice(0, 4), [entries]);
  const favoriteMemories = useMemo(
    () => memories.filter((m) => m.isFavorite).slice(0, 4),
    [memories]
  );

  // Monthly writing activity for the current calendar month (4 weekly buckets)
  const monthlyActivity = useMemo(() => {
    const year = nowDate.getFullYear();
    const month = nowDate.getMonth();
    const thisMonthEntries = entries.filter((e) => {
      const d = new Date(e.entryDate);
      return d.getFullYear() === year && d.getMonth() === month;
    });

    const weeks = [0, 0, 0, 0];
    for (const entry of thisMonthEntries) {
      const day = new Date(entry.entryDate).getDate();
      const idx = Math.min(3, Math.floor((day - 1) / 8));
      weeks[idx] += 1;
    }
    const maxCount = Math.max(1, ...weeks);
    return {
      totalThisMonth: thisMonthEntries.length,
      weeks: weeks.map((count, idx) => ({
        label: `Wk ${idx + 1}`,
        count,
        heightPct: count === 0 ? 14 : Math.max(24, Math.round((count / maxCount) * 100)),
      })),
    };
  }, [entries, nowDate]);

  const monthName = nowDate.toLocaleDateString(undefined, { month: 'long' });

  return (
    <PageTransition className="space-y-8">
      {/* Welcome Banner */}
      <section className="dearly-card p-6 sm:p-8 relative overflow-hidden">
        <div
          className="pointer-events-none absolute -right-12 -top-12 w-56 h-56 rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(244,184,200,0.32) 0%, rgba(255,255,255,0) 70%)',
          }}
        />
        <div className="relative flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#D9799A] bg-[#FFF1F5] px-3 py-1 rounded-full border border-[#F4B8C8]/50">
              <Sparkles className="w-3.5 h-3.5" />
              Your Private Sanctuary
            </span>
            <h1 className="text-3xl sm:text-4xl font-display font-semibold text-[#40333A]">
              {getGreeting()}, {activeProfile?.username}.
            </h1>
            <p className="text-sm text-[#96838D] leading-relaxed">
              A quiet page is always ready whenever you want to capture a thought, a
              feeling, or a little memory worth keeping.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              to="/app/write"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#D9799A] hover:bg-[#C86387] text-white text-sm font-semibold shadow-sm transition-all"
            >
              <PenLine className="w-4 h-4" />
              Create New Entry
            </Link>
            <Link
              to="/app/memories"
              className="inline-flex items-center gap-2 px-5 py-3.5 rounded-full bg-[#FFF1F5] hover:bg-[#FCE4EC] text-[#40333A] text-sm font-medium border border-[#F4B8C8]/50 transition-colors"
            >
              <Images className="w-4 h-4 text-[#D9799A]" />
              Add Memory
            </Link>
          </div>
        </div>
      </section>

      {/* Stats Row */}
      <section className="grid sm:grid-cols-3 gap-4">
        <motion.div
          whileHover={{ y: -2 }}
          className="dearly-soft-panel p-5 flex items-center justify-between"
        >
          <div>
            <p className="text-xs font-medium text-[#96838D]">Total Entries</p>
            <p className="text-3xl font-display font-semibold text-[#40333A] mt-1">
              {entries.length}
            </p>
            <p className="text-xs text-[#96838D] mt-1">
              {entries.filter((e) => e.isFavorite).length} marked favorite
            </p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-white border border-[#F4B8C8]/50 flex items-center justify-center text-[#D9799A]">
            <BookOpen className="w-5 h-5" />
          </div>
        </motion.div>

        <motion.div
          whileHover={{ y: -2 }}
          className="dearly-soft-panel p-5 flex items-center justify-between gap-4"
        >
          <div>
            <p className="text-xs font-medium text-[#96838D]">{monthName} Activity</p>
            <p className="text-3xl font-display font-semibold text-[#40333A] mt-1">
              {monthlyActivity.totalThisMonth}
            </p>
            <p className="text-xs text-[#96838D] mt-1">
              {monthlyActivity.totalThisMonth === 1 ? 'entry' : 'entries'} this month
            </p>
          </div>
          <div className="flex items-end gap-1.5 h-14 pt-2" aria-label="Monthly writing activity">
            {monthlyActivity.weeks.map((wk) => (
              <div key={wk.label} className="flex flex-col items-center gap-1 h-full justify-end">
                <div
                  className="w-3 rounded-full transition-all duration-500"
                  style={{
                    height: `${wk.heightPct}%`,
                    backgroundColor: wk.count > 0 ? '#D9799A' : '#FCE4EC',
                  }}
                  title={`${wk.label}: ${wk.count} entries`}
                />
                <span className="text-[10px] text-[#96838D]">{wk.label.replace('Wk ', 'W')}</span>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div
          whileHover={{ y: -2 }}
          className="dearly-soft-panel p-5 flex items-center justify-between"
        >
          <div>
            <p className="text-xs font-medium text-[#96838D]">Memory Vault</p>
            <p className="text-3xl font-display font-semibold text-[#40333A] mt-1">
              {memories.length}
            </p>
            <p className="text-xs text-[#96838D] mt-1">
              {memories.filter((m) => m.isFavorite).length} favorite moments
            </p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-white border border-[#F4B8C8]/50 flex items-center justify-center text-[#D9799A]">
            <Heart className="w-5 h-5" />
          </div>
        </motion.div>
      </section>

      {/* Main Grid: Recent Entries + Calendar */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-8 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-display font-semibold text-[#40333A]">
              Recent Diary Entries
            </h2>
            {entries.length > 0 && (
              <Link
                to="/app/entries"
                className="text-xs font-semibold text-[#D9799A] hover:text-[#B4466B] transition-colors"
              >
                View all →
              </Link>
            )}
          </div>

          {recentEntries.length === 0 ? (
            <div className="dearly-card p-8 text-center space-y-4">
              <div className="w-12 h-12 mx-auto rounded-2xl bg-[#FFF1F5] border border-[#F4B8C8]/60 flex items-center justify-center text-[#D9799A]">
                <PenLine className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h3 className="text-xl font-display font-semibold text-[#40333A]">
                  Your first page awaits
                </h3>
                <p className="text-sm text-[#96838D] max-w-sm mx-auto">
                  Start your encrypted journal with a note about today, a secret wish, or
                  something you want to remember forever.
                </p>
              </div>
              <Link
                to="/app/write"
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#D9799A] hover:bg-[#C86387] text-white text-sm font-medium transition-colors"
              >
                Write First Entry
              </Link>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-4">
              {recentEntries.map((entry) => (
                <EntryCard
                  key={entry.id}
                  entry={entry}
                  compact
                  onToggleFavorite={toggleEntryFavorite}
                />
              ))}
            </div>
          )}
        </section>

        {/* Calendar Widget */}
        <aside className="lg:col-span-4 dearly-card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D9799A]">
              <Calendar className="w-3.5 h-3.5" />
              Journal Calendar
            </span>
            <Link
              to="/app/calendar"
              className="text-xs text-[#96838D] hover:text-[#40333A]"
            >
              Expand
            </Link>
          </div>
          <MiniCalendar
            entries={entries}
            compact
            selectedDateKey={todayKey}
            onSelectDate={(dateKey) => navigate(`/app/calendar?date=${dateKey}`)}
          />
        </aside>
      </div>

      {/* Favorite Memories Strip */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-display font-semibold text-[#40333A]">
            Favorite Memories
          </h2>
          <Link
            to="/app/memories"
            className="text-xs font-semibold text-[#D9799A] hover:text-[#B4466B] transition-colors"
          >
            Open Memory Gallery →
          </Link>
        </div>

        {favoriteMemories.length === 0 ? (
          <div className="dearly-soft-panel p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="space-y-1 text-center sm:text-left">
              <p className="text-base font-display font-semibold text-[#40333A]">
                Preserve your favorite moments in photos
              </p>
              <p className="text-xs text-[#96838D]">
                Photos uploaded to your Memory Gallery are encrypted into binary blocks
                inside your browser.
              </p>
            </div>
            <Link
              to="/app/memories"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white border border-[#F4B8C8]/70 hover:bg-[#FFF1F5] text-xs font-semibold text-[#40333A] shrink-0"
            >
              <Images className="w-4 h-4 text-[#D9799A]" />
              Visit Gallery
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {favoriteMemories.map((memory) => (
              <Link
                key={memory.id}
                to="/app/memories"
                className="dearly-card overflow-hidden group hover:border-[#D9799A]/60 transition-all"
              >
                <div className="aspect-square bg-[#FFF1F5] overflow-hidden">
                  {memory.imageUrl && (
                    <img
                      src={memory.imageUrl}
                      alt={memory.caption || 'Saved memory'}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  )}
                </div>
                <div className="p-3">
                  <p className="text-xs font-medium text-[#40333A] line-clamp-1">
                    {memory.caption || 'Cherished moment'}
                  </p>
                  <p className="text-[11px] text-[#96838D] mt-0.5">
                    {new Date(memory.memoryDate).toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </PageTransition>
  );
}

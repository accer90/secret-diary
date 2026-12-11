import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, PenLine, Search, X } from 'lucide-react';
import { useVault } from '../context/VaultContext';
import { MOODS } from '../constants/moods';
import { EntryCard } from '../components/diary/EntryCard';
import { PageTransition } from '../components/common/PageTransition';

export function AllEntriesPage() {
  const { entries, toggleEntryFavorite } = useVault();
  const [searchQuery, setSearchQuery] = useState('');
  const [moodFilter, setMoodFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('');

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return entries.filter((entry) => {
      if (moodFilter !== 'all' && entry.mood !== moodFilter) {
        return false;
      }
      if (dateFilter) {
        const d = new Date(entry.entryDate);
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        if (`${y}-${m}-${day}` !== dateFilter) {
          return false;
        }
      }
      if (q) {
        const titleMatch = (entry.title || '').toLowerCase().includes(q);
        const textMatch = (entry.plainText || '').toLowerCase().includes(q);
        if (!titleMatch && !textMatch) return false;
      }
      return true;
    });
  }, [entries, searchQuery, moodFilter, dateFilter]);

  const hasFilters = Boolean(searchQuery || moodFilter !== 'all' || dateFilter);

  return (
    <PageTransition className="space-y-6 pb-10">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-semibold text-[#40333A]">
            All Diary Entries
          </h1>
          <p className="text-sm text-[#96838D]">
            {entries.length} {entries.length === 1 ? 'page' : 'pages'} in your private vault
          </p>
        </div>

        <Link
          to="/app/write"
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#D9799A] hover:bg-[#C86387] text-white text-sm font-semibold transition-colors"
        >
          <PenLine className="w-4 h-4" />
          New Entry
        </Link>
      </div>

      {/* Search & Filter Bar */}
      <div className="dearly-card p-4 sm:p-5 space-y-3">
        <div className="grid sm:grid-cols-12 gap-3">
          <div className="sm:col-span-6 relative">
            <Search className="w-4 h-4 text-[#96838D] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search titles or words..."
              aria-label="Search diary entries"
              className="w-full rounded-2xl bg-[#FFF9FB] pl-10 pr-4 py-2.5 text-sm text-[#40333A] placeholder-[#B8A5AF] border border-[#F4B8C8]/50 focus:outline-none focus:border-[#D9799A]"
            />
          </div>

          <div className="sm:col-span-3">
            <select
              value={moodFilter}
              onChange={(e) => setMoodFilter(e.target.value)}
              aria-label="Filter by mood"
              className="w-full rounded-2xl bg-[#FFF9FB] px-3.5 py-2.5 text-sm text-[#40333A] border border-[#F4B8C8]/50 focus:outline-none focus:border-[#D9799A]"
            >
              <option value="all">All moods</option>
              {MOODS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-3">
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              aria-label="Filter by date"
              className="w-full rounded-2xl bg-[#FFF9FB] px-3.5 py-2.5 text-sm text-[#40333A] border border-[#F4B8C8]/50 focus:outline-none focus:border-[#D9799A]"
            />
          </div>
        </div>

        {hasFilters && (
          <div className="flex items-center justify-between pt-1">
            <span className="text-xs text-[#96838D]">
              Showing {filteredEntries.length} of {entries.length} entries
            </span>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setMoodFilter('all');
                setDateFilter('');
              }}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#D9799A] hover:text-[#B4466B] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              Clear filters
            </button>
          </div>
        )}
      </div>

      {/* Results */}
      {filteredEntries.length === 0 ? (
        <div className="dearly-card p-10 text-center space-y-3">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-[#FFF1F5] border border-[#F4B8C8]/60 flex items-center justify-center text-[#D9799A]">
            <BookOpen className="w-5 h-5" />
          </div>
          <h2 className="text-2xl font-display font-semibold text-[#40333A]">
            {entries.length === 0 ? 'No entries yet' : 'No matching entries'}
          </h2>
          <p className="text-sm text-[#96838D]">
            {entries.length === 0
              ? 'Write your very first encrypted entry whenever you are ready.'
              : 'Try clearing your search or choosing another date or mood.'}
          </p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {filteredEntries.map((entry) => (
            <EntryCard
              key={entry.id}
              entry={entry}
              onToggleFavorite={toggleEntryFavorite}
            />
          ))}
        </div>
      )}
    </PageTransition>
  );
}

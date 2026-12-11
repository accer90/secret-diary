import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CalendarDays, PenLine } from 'lucide-react';
import { useVault } from '../context/VaultContext';
import { MiniCalendar } from '../components/diary/MiniCalendar';
import { toLocalDateKey } from '../utils/dateUtils';
import { EntryCard } from '../components/diary/EntryCard';
import { PageTransition } from '../components/common/PageTransition';

export function CalendarPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [todayKey] = useState(() => toLocalDateKey(new Date()));
  const initialDate = searchParams.get('date') || todayKey;
  const [selectedDateKey, setSelectedDateKey] = useState(initialDate);

  const { entries, toggleEntryFavorite } = useVault();

  const handleSelectDate = (dateKey) => {
    setSelectedDateKey(dateKey);
    setSearchParams({ date: dateKey });
  };

  const dayEntries = useMemo(
    () =>
      entries.filter(
        (entry) => toLocalDateKey(entry.entryDate) === selectedDateKey
      ),
    [entries, selectedDateKey]
  );

  const selectedLabel = useMemo(() => {
    const [y, m, d] = selectedDateKey.split('-').map(Number);
    return new Date(y, m - 1, d).toLocaleDateString(undefined, {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  }, [selectedDateKey]);

  return (
    <PageTransition className="space-y-6 pb-10">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-semibold text-[#40333A]">
            Diary Calendar
          </h1>
          <p className="text-sm text-[#96838D]">
            Select any date with a blush dot to revisit what you wrote that day.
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

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 dearly-card p-6">
          <MiniCalendar
            entries={entries}
            selectedDateKey={selectedDateKey}
            onSelectDate={handleSelectDate}
          />
        </div>

        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center gap-2">
            <CalendarDays className="w-4 h-4 text-[#D9799A]" />
            <h2 className="text-xl font-display font-semibold text-[#40333A]">
              {selectedLabel}
            </h2>
          </div>

          {dayEntries.length === 0 ? (
            <div className="dearly-card p-8 text-center space-y-3">
              <p className="text-lg font-display font-semibold text-[#40333A]">
                No entries on this day
              </p>
              <p className="text-sm text-[#96838D]">
                Click another marked day on the calendar or write a new entry now.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {dayEntries.map((entry) => (
                <EntryCard
                  key={entry.id}
                  entry={entry}
                  onToggleFavorite={toggleEntryFavorite}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </PageTransition>
  );
}

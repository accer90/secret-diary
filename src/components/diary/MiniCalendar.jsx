import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { toLocalDateKey } from '../../utils/dateUtils';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function MiniCalendar({
  entries = [],
  selectedDateKey = null,
  onSelectDate,
  compact = false,
}) {
  const [todayKey] = useState(() => toLocalDateKey(new Date()));
  const [viewMonth, setViewMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  const entryCountsByDay = useMemo(() => {
    const map = {};
    for (const entry of entries) {
      const key = toLocalDateKey(entry.entryDate);
      map[key] = (map[key] || 0) + 1;
    }
    return map;
  }, [entries]);

  const year = viewMonth.getFullYear();
  const month = viewMonth.getMonth();
  const firstDayOffset = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells = [];
  for (let i = 0; i < firstDayOffset; i++) {
    cells.push(null);
  }
  for (let d = 1; d <= daysInMonth; d++) {
    const dateKey = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    cells.push({ day: d, dateKey });
  }

  const monthTitle = viewMonth.toLocaleDateString(undefined, {
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-display font-semibold text-[#40333A]">
          {monthTitle}
        </h3>
        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-label="Previous month"
            onClick={() => setViewMonth(new Date(year, month - 1, 1))}
            className="p-1.5 rounded-full text-[#96838D] hover:bg-[#FFF1F5] hover:text-[#40333A] transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            aria-label="Next month"
            onClick={() => setViewMonth(new Date(year, month + 1, 1))}
            className="p-1.5 rounded-full text-[#96838D] hover:bg-[#FFF1F5] hover:text-[#40333A] transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center">
        {WEEKDAYS.map((wd) => (
          <span
            key={wd}
            className="text-[11px] font-medium text-[#96838D] py-1"
          >
            {compact ? wd.slice(0, 1) : wd}
          </span>
        ))}
        {cells.map((cell, idx) => {
          if (!cell) {
            return <span key={`empty-${idx}`} className="h-9" />;
          }
          const count = entryCountsByDay[cell.dateKey] || 0;
          const isSelected = selectedDateKey === cell.dateKey;
          const isToday = todayKey === cell.dateKey;

          return (
            <button
              key={cell.dateKey}
              type="button"
              onClick={() => onSelectDate?.(cell.dateKey)}
              className={`relative h-9 rounded-xl text-xs font-medium flex flex-col items-center justify-center transition-all cursor-pointer ${
                isSelected
                  ? 'bg-[#D9799A] text-white shadow-2xs'
                  : isToday
                  ? 'bg-[#FFF1F5] text-[#40333A] border border-[#F4B8C8]'
                  : count > 0
                  ? 'bg-[#FFF7FA] text-[#40333A] hover:bg-[#FCE4EC]/70'
                  : 'text-[#7A6771] hover:bg-[#FFF1F5]'
              }`}
            >
              <span>{cell.day}</span>
              {count > 0 && (
                <span
                  className={`w-1.5 h-1.5 rounded-full mt-0.5 ${
                    isSelected ? 'bg-white' : 'bg-[#D9799A]'
                  }`}
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

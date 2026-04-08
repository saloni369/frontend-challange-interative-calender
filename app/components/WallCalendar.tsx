// Complete Interactive Wall Calendar Component
// File: components/WallCalendar.tsx

"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";

// Types
interface Note {
  id: string;
  date: string;
  content: string;
  createdAt: Date;
}

interface DateRange {
  start: Date | null;
  end: Date | null;
}

type SelectionMode = "start" | "end";

// Utility functions
const formatDate = (date: Date): string => {
  return date.toISOString().split("T")[0];
};

const isSameDay = (date1: Date, date2: Date): boolean => {
  return formatDate(date1) === formatDate(date2);
};

const isInRange = (date: Date, range: DateRange): boolean => {
  if (!range.start || !range.end) return false;
  const time = date.getTime();
  return time >= range.start.getTime() && time <= range.end.getTime();
};

const getDaysInMonth = (year: number, month: number): number => {
  return new Date(year, month + 1, 0).getDate();
};

const getFirstDayOfMonth = (year: number, month: number): number => {
  return new Date(year, month, 1).getDay();
};

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const MONTH_IMAGES: Record<number, { url: string; credit: string }> = {
  0: { url: "[images.unsplash.com](https://images.unsplash.com/photo-1491002052546-bf38f186af56?w=800&q=80)", credit: "Winter Mountains" },
  1: { url: "[images.unsplash.com](https://images.unsplash.com/photo-1486496146582-9a5f81a0c88e?w=800&q=80)", credit: "Snowy Forest" },
  2: { url: "[images.unsplash.com](https://images.unsplash.com/photo-1490750967868-88aa4486c946?w=800&q=80)", credit: "Spring Flowers" },
  3: { url: "[images.unsplash.com](https://images.unsplash.com/photo-1462275646964-a0e3571f4f83?w=800&q=80)", credit: "Cherry Blossoms" },
  4: { url: "[images.unsplash.com](https://images.unsplash.com/photo-1433086966358-54859d0ed716?w=800&q=80)", credit: "Waterfall" },
  5: { url: "[images.unsplash.com](https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80)", credit: "Summer Beach" },
  6: { url: "[images.unsplash.com](https://images.unsplash.com/photo-1476611338391-6f395a0ebc7b?w=800&q=80)", credit: "Sunflower Field" },
  7: { url: "[images.unsplash.com](https://images.unsplash.com/photo-1473496169904-658ba7c44d8a?w=800&q=80)", credit: "Golden Hour" },
  8: { url: "[images.unsplash.com](https://images.unsplash.com/photo-1508193638397-1c4234db14d8?w=800&q=80)", credit: "Autumn Forest" },
  9: { url: "[images.unsplash.com](https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80)", credit: "Fall Mountains" },
  10: { url: "[images.unsplash.com](https://images.unsplash.com/photo-1510414842594-a61c69b5ae57?w=800&q=80)", credit: "Misty Lake" },
  11: { url: "[images.unsplash.com](https://images.unsplash.com/photo-1482440308425-276ad0f28b19?w=800&q=80)", credit: "Winter Wonderland" },
};

// Holidays (US)
const HOLIDAYS: Record<string, string> = {
  
  "01-01": "New Year's Day",
  "02-14": "Valentine's Day",
  "07-04": "Independence Day",
  "10-31": "Halloween",
  "11-28": "Thanksgiving",
  "12-25": "Christmas Day",
  "12-31": "New Year's Eve",
};

// Custom hook for localStorage
function useLocalStorage<T>(key: string, initialValue: T): [T, (value: T | ((prev: T) => T)) => void] {
  const [storedValue, setStoredValue] = useState<T>(initialValue);

  useEffect(() => {
    try {
      const item = window.localStorage.getItem(key);
      if (item) {
        setStoredValue(JSON.parse(item));
      }
    } catch (error) {
      console.error(error);
    }
  }, [key]);

  const setValue = useCallback((value: T | ((prev: T) => T)) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      window.localStorage.setItem(key, JSON.stringify(valueToStore));
    } catch (error) {
      console.error(error);
    }
  }, [key, storedValue]);

  return [storedValue, setValue];
}

// Main Component
export default function WallCalendar() {
  const today = new Date();
  const [currentMonth, setCurrentMonth] = useState(today.getMonth());
  const [currentYear, setCurrentYear] = useState(today.getFullYear());
  const [dateRange, setDateRange] = useState<DateRange>({ start: null, end: null });
  const [selectionMode, setSelectionMode] = useState<SelectionMode>("start");
  const [notes, setNotes] = useLocalStorage<Note[]>("calendar-notes", []);
  const [noteInput, setNoteInput] = useState("");
  const [isFlipping, setIsFlipping] = useState(false);
  const [flipDirection, setFlipDirection] = useState<"next" | "prev">("next");
  const [theme, setTheme] = useState<"light" | "dark" | "auto">("auto");
  const [showMiniCalendar, setShowMiniCalendar] = useState(false);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") {
        navigateMonth("prev");
      } else if (e.key === "ArrowRight") {
        navigateMonth("next");
      } else if (e.key === "Escape") {
        clearSelection();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const navigateMonth = (direction: "prev" | "next") => {
    setIsFlipping(true);
    setFlipDirection(direction);
    
    setTimeout(() => {
      if (direction === "prev") {
        if (currentMonth === 0) {
          setCurrentMonth(11);
          setCurrentYear(prev => prev - 1);
        } else {
          setCurrentMonth(prev => prev - 1);
        }
      } else {
        if (currentMonth === 11) {
          setCurrentMonth(0);
          setCurrentYear(prev => prev + 1);
        } else {
          setCurrentMonth(prev => prev + 1);
        }
      }
      setTimeout(() => setIsFlipping(false), 300);
    }, 150);
  };

  const handleDateClick = (day: number) => {
    const clickedDate = new Date(currentYear, currentMonth, day);
    
    if (selectionMode === "start") {
      setDateRange({ start: clickedDate, end: null });
      setSelectionMode("end");
    } else {
      if (dateRange.start && clickedDate < dateRange.start) {
        setDateRange({ start: clickedDate, end: dateRange.start });
      } else {
        setDateRange(prev => ({ ...prev, end: clickedDate }));
      }
      setSelectionMode("start");
    }
  };

  const clearSelection = () => {
    setDateRange({ start: null, end: null });
    setSelectionMode("start");
  };

  const addNote = () => {
    if (!noteInput.trim()) return;
    
    const newNote: Note = {
      id: Date.now().toString(),
      date: dateRange.start ? formatDate(dateRange.start) : formatDate(today),
      content: noteInput.trim(),
      createdAt: new Date(),
    };

    setNotes(prev => [...prev, newNote]);
    setNoteInput("");
  };

  const deleteNote = (id: string) => {
    setNotes(prev => prev.filter(note => note.id !== id));
  };

  const getNotesForRange = useMemo(() => {
    if (!dateRange.start) return notes.filter(n => n.date === formatDate(today));
    
    return notes.filter(note => {
      const noteDate = new Date(note.date);
      if (dateRange.end) {
        return isInRange(noteDate, dateRange);
      }
      return note.date === formatDate(dateRange.start!);
    });
  }, [notes, dateRange, today]);

  const hasNoteOnDay = (day: number): boolean => {
    const dateStr = formatDate(new Date(currentYear, currentMonth, day));
    return notes.some(note => note.date === dateStr);
  };

  const getHoliday = (day: number): string | null => {
    const monthDay = `${String(currentMonth + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    return HOLIDAYS[monthDay] || null;
  };

  const daysInMonth = getDaysInMonth(currentYear, currentMonth);
  const firstDay = getFirstDayOfMonth(currentYear, currentMonth);
  const monthImage = MONTH_IMAGES[currentMonth];

  // Generate calendar days
  const calendarDays = useMemo(() => {
    const days: (number | null)[] = [];
    
    // Empty cells for days before the first day of month
    for (let i = 0; i < firstDay; i++) {
      days.push(null);
    }
    
    // Days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(day);
    }
    
    return days;
  }, [firstDay, daysInMonth]);

  const isDarkMode = theme === "dark" || (theme === "auto" && typeof window !== "undefined" && window.matchMedia("(prefers-color-scheme: dark)").matches);

  return (
    <div className={`calendar-container ${isDarkMode ? "dark" : "light"}`}>
      <style jsx global>{`
        * {
          box-sizing: border-box;
          margin: 0;
          padding: 0;
        }

        .calendar-container {
          --bg-primary: #faf9f7;
          --bg-secondary: #ffffff;
          --bg-tertiary: #f5f4f2;
          --text-primary: #1a1a1a;
          --text-secondary: #666666;
          --text-muted: #999999;
          --accent: #2563eb;
          --accent-light: #dbeafe;
          --accent-dark: #1d4ed8;
          --border: #e5e5e5;
          --shadow: rgba(0, 0, 0, 0.08);
          --range-bg: #eff6ff;
          --holiday: #dc2626;
          --note-indicator: #10b981;
          
          min-height: 100vh;
          background: var(--bg-primary);
          color: var(--text-primary);
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', sans-serif;
          transition: background 0.3s, color 0.3s;
        }

        .calendar-container.dark {
          --bg-primary: #0f0f0f;
          --bg-secondary: #1a1a1a;
          --bg-tertiary: #252525;
          --text-primary: #ffffff;
          --text-secondary: #a0a0a0;
          --text-muted: #666666;
          --border: #333333;
          --shadow: rgba(0, 0, 0, 0.3);
          --range-bg: #1e3a5f;
          --accent-light: #1e3a5f;
        }

        .calendar-wrapper {
          max-width: 1400px;
          margin: 0 auto;
          padding: 20px;
        }

        /* Theme Toggle */
        .theme-toggle {
          position: fixed;
          top: 20px;
          right: 20px;
          z-index: 100;
          display: flex;
          gap: 8px;
          background: var(--bg-secondary);
          padding: 8px;
          border-radius: 12px;
          box-shadow: 0 2px 10px var(--shadow);
        }

        .theme-btn {
          width: 36px;
          height: 36px;
          border: none;
          background: transparent;
          border-radius: 8px;
          cursor: pointer;
          font-size: 18px;
          transition: all 0.2s;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .theme-btn.active {
          background: var(--accent);
          color: white;
        }

        .theme-btn:hover:not(.active) {
          background: var(--bg-tertiary);
        }

        /* Main Calendar Card */
        .calendar-card {
          background: var(--bg-secondary);
          border-radius: 24px;
          box-shadow: 0 4px 30px var(--shadow);
          overflow: hidden;
          display: grid;
          grid-template-columns: 1fr 1fr;
        }

        @media (max-width: 1024px) {
          .calendar-card {
            grid-template-columns: 1fr;
          }
        }

        /* Image Section */
        .image-section {
          position: relative;
          min-height: 400px;
          overflow: hidden;
        }

        .calendar-image {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.5s ease;
        }

        .image-section:hover .calendar-image {
          transform: scale(1.02);
        }

        .image-overlay {
          position: absolute;
          bottom: 0;
          left: 0;
          right: 0;
          padding: 40px 30px 30px;
          background: linear-gradient(transparent, rgba(0,0,0,0.7));
          color: white;
        }

        .month-title {
          font-size: 3rem;
          font-weight: 300;
          letter-spacing: -1px;
          margin-bottom: 4px;
        }

        .year-display {
          font-size: 1.25rem;
          opacity: 0.8;
          font-weight: 300;
        }

        .image-credit {
          position: absolute;
          top: 16px;
          right: 16px;
          background: rgba(0,0,0,0.5);
          color: white;
          padding: 6px 12px;
          border-radius: 20px;
          font-size: 12px;
          backdrop-filter: blur(4px);
        }

        /* Calendar Section */
        .calendar-section {
          padding: 30px;
          display: flex;
          flex-direction: column;
        }

        /* Navigation */
        .calendar-nav {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 24px;
        }

        .nav-btn {
          width: 44px;
          height: 44px;
          border: 1px solid var(--border);
          background: var(--bg-secondary);
          border-radius: 12px;
          cursor: pointer;
          font-size: 20px;
          color: var(--text-primary);
          transition: all 0.2s;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .nav-btn:hover {
          background: var(--accent);
          color: white;
          border-color: var(--accent);
          transform: scale(1.05);
        }

        .nav-btn:active {
          transform: scale(0.95);
        }

        .today-btn {
          padding: 10px 20px;
          width: auto;
          font-size: 14px;
          font-weight: 500;
        }

        /* Day Headers */
        .day-headers {
          display: grid;
          grid-template-columns: repeat(7, 1fr);
          gap: 4px;
          margin-bottom: 12px;
        }

        .day-header {
          text-align: center;
          font-size: 12px;
          font-weight: 600;
          color: var(--text-secondary);
          padding: 8px 0;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        /* Calendar Grid */
        .calendar-grid {
          display: grid;
          grid-template-columns: repeat(7, 1fr);
          gap: 4px;
          perspective: 1000px;
        }

        .calendar-grid.flipping {
          animation: ${flipDirection === "next" ? "flipNext" : "flipPrev"} 0.3s ease;
        }

        @keyframes flipNext {
          0% { transform: rotateX(0deg); opacity: 1; }
          50% { transform: rotateX(-90deg); opacity: 0; }
          100% { transform: rotateX(0deg); opacity: 1; }
        }

        @keyframes flipPrev {
          0% { transform: rotateX(0deg); opacity: 1; }
          50% { transform: rotateX(90deg); opacity: 0; }
          100% { transform: rotateX(0deg); opacity: 1; }
        }

        /* Day Cell */
        .day-cell {
          aspect-ratio: 1;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          border-radius: 12px;
          cursor: pointer;
          transition: all 0.15s ease;
          position: relative;
          font-size: 15px;
          font-weight: 500;
          background: var(--bg-secondary);
          border: 1px solid transparent;
        }

        .day-cell:hover:not(.empty) {
          background: var(--bg-tertiary);
          transform: scale(1.05);
        }

        .day-cell.empty {
          cursor: default;
          background: transparent;
        }

        .day-cell.today {
          border: 2px solid var(--accent);
          font-weight: 700;
        }

        .day-cell.start-date {
          background: var(--accent) !important;
          color: white !important;
          border-radius: 12px 4px 4px 12px;
        }

        .day-cell.end-date {
          background: var(--accent) !important;
          color: white !important;
          border-radius: 4px 12px 12px 4px;
        }

        .day-cell.start-date.end-date {
          border-radius: 12px;
        }

        .day-cell.in-range {
          background: var(--range-bg);
          border-radius: 4px;
        }

        .day-cell.in-range:hover {
          background: var(--accent-light);
        }

        /* Indicators */
        .holiday-name {
          position: absolute;
          bottom: 2px;
          font-size: 6px;
          color: var(--holiday);
          font-weight: 600;
          max-width: 90%;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .note-dot {
          position: absolute;
          top: 4px;
          right: 4px;
          width: 6px;
          height: 6px;
          background: var(--note-indicator);
          border-radius: 50%;
        }

        .day-cell.start-date .note-dot,
        .day-cell.end-date .note-dot {
          background: white;
        }

        /* Selection Info */
        .selection-info {
          margin-top: 20px;
          padding: 16px;
          background: var(--bg-tertiary);
          border-radius: 12px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 12px;
        }

        .selection-text {
          font-size: 14px;
          color: var(--text-secondary);
        }

        .selection-text strong {
          color: var(--accent);
        }

        .clear-btn {
          padding: 8px 16px;
          background: transparent;
          border: 1px solid var(--border);
          border-radius: 8px;
          cursor: pointer;
          font-size: 13px;
          color: var(--text-secondary);
          transition: all 0.2s;
        }

        .clear-btn:hover {
          background: var(--holiday);
          color: white;
          border-color: var(--holiday);
        }

        /* Notes Section */
        .notes-section {
          margin-top: 30px;
          padding: 30px;
          background: var(--bg-secondary);
          border-radius: 24px;
          box-shadow: 0 4px 30px var(--shadow);
        }

        .notes-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
        }

        .notes-title {
          font-size: 1.5rem;
          font-weight: 600;
        }

        .notes-count {
          background: var(--accent);
          color: white;
          padding: 4px 12px;
          border-radius: 20px;
          font-size: 13px;
          font-weight: 500;
        }

        .note-input-container {
          display: flex;
          gap: 12px;
          margin-bottom: 24px;
        }

        .note-input {
          flex: 1;
          padding: 14px 18px;
          border: 2px solid var(--border);
          border-radius: 12px;
          font-size: 15px;
          background: var(--bg-secondary);
          color: var(--text-primary);
          transition: border-color 0.2s;
        }

        .note-input:focus {
          outline: none;
          border-color: var(--accent);
        }

        .note-input::placeholder {
          color: var(--text-muted);
        }

        .add-note-btn {
          padding: 14px 28px;
          background: var(--accent);
          color: white;
          border: none;
          border-radius: 12px;
          cursor: pointer;
          font-size: 15px;
          font-weight: 600;
          transition: all 0.2s;
        }

        .add-note-btn:hover {
          background: var(--accent-dark);
          transform: translateY(-2px);
        }

        .add-note-btn:active {
          transform: translateY(0);
        }

        .notes-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
          max-height: 300px;
          overflow-y: auto;
        }

        .note-item {
          padding: 16px;
          background: var(--bg-tertiary);
          border-radius: 12px;
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 16px;
          animation: slideIn 0.2s ease;
        }

        @keyframes slideIn {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .note-content {
          flex: 1;
        }

        .note-text {
          font-size: 15px;
          line-height: 1.5;
          margin-bottom: 6px;
        }

        .note-date {
          font-size: 12px;
          color: var(--text-muted);
        }

        .delete-note-btn {
          width: 32px;
          height: 32px;
          border: none;
          background: transparent;
          color: var(--text-muted);
          border-radius: 8px;
          cursor: pointer;
          font-size: 18px;
          transition: all 0.2s;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .delete-note-btn:hover {
          background: var(--holiday);
          color: white;
        }

        .empty-notes {
          text-align: center;
          padding: 40px;
          color: var(--text-muted);
        }

        .empty-notes-icon {
          font-size: 48px;
          margin-bottom: 12px;
        }

        /* Mini Calendar Toggle */
        .mini-calendar-toggle {
          position: fixed;
          bottom: 20px;
          right: 20px;
          width: 56px;
          height: 56px;
          border-radius: 50%;
          background: var(--accent);
          color: white;
          border: none;
          cursor: pointer;
          font-size: 24px;
          box-shadow: 0 4px 20px rgba(37, 99, 235, 0.4);
          transition: all 0.3s;
          z-index: 100;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .mini-calendar-toggle:hover {
          transform: scale(1.1);
        }

        /* Mini Calendar */
        .mini-calendar {
          position: fixed;
          bottom: 90px;
          right: 20px;
          background: var(--bg-secondary);
          border-radius: 16px;
          padding: 20px;
          box-shadow: 0 10px 40px var(--shadow);
          z-index: 100;
          animation: popIn 0.2s ease;
        }

        @keyframes popIn {
          from { opacity: 0; transform: scale(0.9) translateY(10px); }
          to { opacity: 1; transform: scale(1) translateY(0); }
        }

        .mini-calendar-title {
          font-size: 14px;
          font-weight: 600;
          margin-bottom: 12px;
          text-align: center;
        }

        .mini-months {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 8px;
        }

        .mini-month-btn {
          padding: 10px 12px;
          border: 1px solid var(--border);
          background: var(--bg-secondary);
          border-radius: 8px;
          cursor: pointer;
          font-size: 12px;
          color: var(--text-primary);
          transition: all 0.2s;
        }

        .mini-month-btn:hover {
          background: var(--accent);
          color: white;
          border-color: var(--accent);
        }

        .mini-month-btn.current {
          background: var(--accent);
          color: white;
          border-color: var(--accent);
        }

        /* Keyboard Hint */
        .keyboard-hint {
          text-align: center;
          padding: 16px;
          color: var(--text-muted);
          font-size: 12px;
        }

        .keyboard-hint kbd {
          background: var(--bg-tertiary);
          padding: 2px 8px;
          border-radius: 4px;
          border: 1px solid var(--border);
          font-family: monospace;
        }

        /* Mobile Styles */
        @media (max-width: 768px) {
          .calendar-wrapper {
            padding: 12px;
          }

          .calendar-card {
            border-radius: 20px;
          }

          .image-section {
            min-height: 250px;
          }

          .month-title {
            font-size: 2rem;
          }

          .calendar-section {
            padding: 20px;
          }

          .day-cell {
            font-size: 13px;
          }

          .notes-section {
            padding: 20px;
            border-radius: 20px;
          }

          .note-input-container {
            flex-direction: column;
          }

          .add-note-btn {
            width: 100%;
          }

          .theme-toggle {
            top: 12px;
            right: 12px;
          }

          .keyboard-hint {
            display: none;
          }
        }

        @media (max-width: 480px) {
          .day-cell {
            font-size: 12px;
            border-radius: 8px;
          }

          .day-cell.start-date {
            border-radius: 8px 2px 2px 8px;
          }

          .day-cell.end-date {
            border-radius: 2px 8px 8px 2px;
          }

          .holiday-name {
            display: none;
          }

          .selection-info {
            flex-direction: column;
            text-align: center;
          }
        }
      `}</style>

      <div className="calendar-wrapper">
        {/* Theme Toggle */}
        <div className="theme-toggle">
          <button 
            className={`theme-btn ${theme === "light" ? "active" : ""}`}
            onClick={() => setTheme("light")}
            title="Light mode"
          >
            ☀️
          </button>
          <button 
            className={`theme-btn ${theme === "auto" ? "active" : ""}`}
            onClick={() => setTheme("auto")}
            title="Auto mode"
          >
            🌓
          </button>
          <button 
            className={`theme-btn ${theme === "dark" ? "active" : ""}`}
            onClick={() => setTheme("dark")}
            title="Dark mode"
          >
            🌙
          </button>
        </div>

        {/* Main Calendar Card */}
        <div className="calendar-card">
          {/* Image Section */}
          <div className="image-section">
            <img 
              src={monthImage.url} 
              alt={`${MONTH_NAMES[currentMonth]} scenic`}
              className="calendar-image"
            />
            <div className="image-credit">{monthImage.credit}</div>
            <div className="image-overlay">
              <h1 className="month-title">{MONTH_NAMES[currentMonth]}</h1>
              <p className="year-display">{currentYear}</p>
            </div>
          </div>

          {/* Calendar Section */}
          <div className="calendar-section">
            {/* Navigation */}
            <div className="calendar-nav">
              <button className="nav-btn" onClick={() => navigateMonth("prev")} title="Previous month">
                ←
              </button>
              <button 
                className="nav-btn today-btn" 
                onClick={() => {
                  setCurrentMonth(today.getMonth());
                  setCurrentYear(today.getFullYear());
                }}
              >
                Today
              </button>
              <button className="nav-btn" onClick={() => navigateMonth("next")} title="Next month">
                →
              </button>
            </div>

            {/* Day Headers */}
            <div className="day-headers">
              {DAY_NAMES.map(day => (
                <div key={day} className="day-header">{day}</div>
              ))}
            </div>

            {/* Calendar Grid */}
            <div className={`calendar-grid ${isFlipping ? "flipping" : ""}`}>
              {calendarDays.map((day, index) => {
                if (day === null) {
                  return <div key={`empty-${index}`} className="day-cell empty" />;
                }

                const date = new Date(currentYear, currentMonth, day);
                const isToday = isSameDay(date, today);
                const isStart = dateRange.start && isSameDay(date, dateRange.start);
                const isEnd = dateRange.end && isSameDay(date, dateRange.end);
                const inRange = dateRange.start && dateRange.end && isInRange(date, dateRange) && !isStart && !isEnd;
                const holiday = getHoliday(day);
                const hasNote = hasNoteOnDay(day);

                return (
                  <div
                    key={day}
                    className={`day-cell 
                      ${isToday ? "today" : ""} 
                      ${isStart ? "start-date" : ""} 
                      ${isEnd ? "end-date" : ""} 
                      ${inRange ? "in-range" : ""}
                    `}
                    onClick={() => handleDateClick(day)}
                    title={holiday || undefined}
                  >
                    {day}
                    {hasNote && <span className="note-dot" />}
                    {holiday && <span className="holiday-name">{holiday}</span>}
                  </div>
                );
              })}
            </div>

            {/* Selection Info */}
            {(dateRange.start || dateRange.end) && (
              <div className="selection-info">
                <span className="selection-text">
                  {dateRange.start && dateRange.end ? (
                    <>
                      <strong>{formatDate(dateRange.start)}</strong> → <strong>{formatDate(dateRange.end)}</strong>
                      {" "}({Math.ceil((dateRange.end.getTime() - dateRange.start.getTime()) / (1000 * 60 * 60 * 24)) + 1} days)
                    </>
                  ) : (
                    <>Start: <strong>{formatDate(dateRange.start!)}</strong> — Select end date</>
                  )}
                </span>
                <button className="clear-btn" onClick={clearSelection}>
                  Clear Selection
                </button>
              </div>
            )}

            <div className="keyboard-hint">
              <kbd>←</kbd> <kbd>→</kbd> Navigate months • <kbd>Esc</kbd> Clear selection
            </div>
          </div>
        </div>

        {/* Notes Section */}
        <div className="notes-section">
          <div className="notes-header">
            <h2 className="notes-title">📝 Notes</h2>
            <span className="notes-count">{notes.length} total</span>
          </div>

          <div className="note-input-container">
            <input
              type="text"
              className="note-input"
              placeholder={dateRange.start 
                ? `Add note for ${formatDate(dateRange.start)}...` 
                : "Select a date to add notes..."
              }
              value={noteInput}
              onChange={(e) => setNoteInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addNote()}
            />
            <button className="add-note-btn" onClick={addNote}>
              Add Note
            </button>
          </div>

          <div className="notes-list">
            {getNotesForRange.length > 0 ? (
              getNotesForRange.map(note => (
                <div key={note.id} className="note-item">
                  <div className="note-content">
                    <p className="note-text">{note.content}</p>
                    <span className="note-date">{note.date}</span>
                  </div>
                  <button 
                    className="delete-note-btn" 
                    onClick={() => deleteNote(note.id)}
                    title="Delete note"
                  >
                    ×
                  </button>
                </div>
              ))
            ) : (
              <div className="empty-notes">
                <div className="empty-notes-icon">📋</div>
                <p>No notes for selected dates</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mini Calendar Toggle */}
      <button 
        className="mini-calendar-toggle"
        onClick={() => setShowMiniCalendar(!showMiniCalendar)}
        title="Jump to month"
      >
        📅
      </button>

      {/* Mini Calendar Popup */}
      {showMiniCalendar && (
        <div className="mini-calendar">
          <div className="mini-calendar-title">{currentYear}</div>
          <div className="mini-months">
            {MONTH_NAMES.map((month, index) => (
              <button
                key={month}
                className={`mini-month-btn ${index === currentMonth ? "current" : ""}`}
                onClick={() => {
                  setCurrentMonth(index);
                  setShowMiniCalendar(false);
                }}
              >
                {month.slice(0, 3)}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

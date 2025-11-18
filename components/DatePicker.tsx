import React, { useState, useEffect, useRef } from 'react';

interface DatePickerProps {
  label: string;
  value: string;
  onChange: (date: string) => void;
  brandColor: string;
  isOptional?: boolean;
}

const formatDate = (date: Date): string => {
  return date.toISOString().split('T')[0];
};

const parseDate = (dateString: string): Date => {
  return new Date(`${dateString}T00:00:00`);
};

const formatDisplayDate = (dateString: string): string => {
  if (!dateString) return '';
  const date = parseDate(dateString);
  const options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'long', day: 'numeric' };
  return new Intl.DateTimeFormat('en-US', options).format(date);
};

const DatePicker: React.FC<DatePickerProps> = ({ label, value, onChange, brandColor, isOptional = false }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [viewDate, setViewDate] = useState(value ? parseDate(value) : new Date());
  const datePickerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Update view date when the external value changes
    setViewDate(value ? parseDate(value) : new Date());
  }, [value]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (datePickerRef.current && !datePickerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleDateSelect = (day: number) => {
    const newDate = new Date(viewDate.getFullYear(), viewDate.getMonth(), day);
    onChange(formatDate(newDate));
    setIsOpen(false);
  };

  const changeMonth = (offset: number) => {
    setViewDate(prev => {
      const newDate = new Date(prev);
      newDate.setMonth(prev.getMonth() + offset);
      return newDate;
    });
  };

  const renderCalendar = () => {
    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();
    const firstDayOfMonth = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const blanks = Array.from({ length: firstDayOfMonth }, (_, i) => <div key={`blank-${i}`} />);
    const days = Array.from({ length: daysInMonth }, (_, i) => {
      const day = i + 1;
      const date = new Date(year, month, day);
      const dateString = formatDate(date);
      const isSelected = value === dateString;
      const isToday = date.getTime() === today.getTime();

      return (
        <button
          key={day}
          onClick={() => handleDateSelect(day)}
          className={`w-9 h-9 flex items-center justify-center rounded-full text-sm transition-colors ${
            isSelected ? 'text-white' : 'hover:bg-slate-100'
          } ${isToday && !isSelected ? 'border border-slate-300' : ''}`}
          style={{ backgroundColor: isSelected ? brandColor : undefined }}
        >
          {day}
        </button>
      );
    });

    return [...blanks, ...days];
  };

  return (
    <div className="relative" ref={datePickerRef}>
      <label className="block text-sm font-medium text-slate-600 mb-1.5">{label}</label>
      <div className="relative">
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="block w-full px-3 py-2 bg-white border border-slate-300 rounded-lg shadow-sm text-left placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary sm:text-sm transition"
        >
          <div className="flex justify-between items-center">
            <span className={value ? 'text-slate-800' : 'text-slate-400'}>
              {value ? formatDisplayDate(value) : 'Select a date'}
            </span>
            <svg className="h-5 w-5 text-slate-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" />
            </svg>
          </div>
        </button>
        {isOptional && value && (
            <button
              type="button"
              onClick={() => onChange('')}
              className="absolute top-1/2 right-10 -translate-y-1/2 p-1 text-slate-400 hover:text-red-600 rounded-full"
              title="Clear date"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" /></svg>
            </button>
        )}
      </div>

      {isOpen && (
        <div className="absolute z-10 mt-2 w-72 bg-white rounded-lg shadow-2xl border border-slate-200 p-3">
          <div className="flex justify-between items-center mb-2">
            <button type="button" onClick={() => changeMonth(-1)} className="p-2 rounded-full hover:bg-slate-100">
              <svg className="h-5 w-5 text-slate-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" /></svg>
            </button>
            <div className="font-semibold text-slate-800">
              {viewDate.toLocaleString('default', { month: 'long', year: 'numeric' })}
            </div>
            <button type="button" onClick={() => changeMonth(1)} className="p-2 rounded-full hover:bg-slate-100">
              <svg className="h-5 w-5 text-slate-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" /></svg>
            </button>
          </div>
          <div className="grid grid-cols-7 gap-1 text-center text-xs text-slate-500 mb-2">
            {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(day => <div key={day}>{day}</div>)}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {renderCalendar()}
          </div>
        </div>
      )}
    </div>
  );
};

export default DatePicker;
'use client';

import { useState, useEffect, useRef } from 'react';

const DAY_NAMES = ['일', '월', '화', '수', '목', '금', '토'];
const STORAGE_KEY = 'workLogs';

interface WorkLog {
  id: string;
  date: string;
  siteName: string;
  description: string;
  amount: number;
}

function formatDate(year: number, month: number, day: number): string {
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function loadLogs(): WorkLog[] {
  if (typeof window === 'undefined') return [];
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  } catch {
    return [];
  }
}

function saveLogs(logs: WorkLog[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(logs));
}

export default function Calendar() {
  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [logs, setLogs] = useState<WorkLog[]>([]);

  const [siteName, setSiteName] = useState('');
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const siteInputRef = useRef<HTMLInputElement>(null);

  const todayStr = formatDate(today.getFullYear(), today.getMonth(), today.getDate());

  useEffect(() => {
    setLogs(loadLogs());
  }, []);

  // 현장명 자동완성 목록 (최근 입력 순, 중복 제거)
  const siteNameSuggestions = Array.from(
    new Map(
      [...logs]
        .reverse()
        .filter(l => l.siteName)
        .map(l => [l.siteName, l.siteName])
    ).values()
  ).filter(name => name.toLowerCase().includes(siteName.toLowerCase()) && name !== siteName);

  function prevMonth() {
    if (month === 0) { setYear(y => y - 1); setMonth(11); }
    else setMonth(m => m - 1);
    setSelectedDate(null);
  }

  function nextMonth() {
    if (month === 11) { setYear(y => y + 1); setMonth(0); }
    else setMonth(m => m + 1);
    setSelectedDate(null);
  }

  const firstDayOfWeek = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells: (number | null)[] = [
    ...Array(firstDayOfWeek).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  while (cells.length < 42) cells.push(null);

  function handleDayClick(day: number) {
    const dateStr = formatDate(year, month, day);
    setSelectedDate(prev => (prev === dateStr ? null : dateStr));
    setSiteName('');
    setDescription('');
    setAmount('');
    setShowSuggestions(false);
  }

  function handleAdd() {
    if (!selectedDate || !siteName.trim() || !amount.trim()) return;
    const newLog: WorkLog = {
      id: `${Date.now()}-${Math.random()}`,
      date: selectedDate,
      siteName: siteName.trim(),
      description: description.trim(),
      amount: Number(amount),
    };
    const updated = [...logs, newLog];
    setLogs(updated);
    saveLogs(updated);
    setSiteName('');
    setDescription('');
    setAmount('');
    setShowSuggestions(false);
  }

  function handleDelete(id: string) {
    const updated = logs.filter(l => l.id !== id);
    setLogs(updated);
    saveLogs(updated);
  }

  // 날짜별 로그 맵
  const logsByDate = logs.reduce<Record<string, WorkLog[]>>((acc, log) => {
    (acc[log.date] = acc[log.date] || []).push(log);
    return acc;
  }, {});

  // 이번 달 통계
  const monthPrefix = `${year}-${String(month + 1).padStart(2, '0')}`;
  const monthLogs = logs.filter(l => l.date.startsWith(monthPrefix));
  const workDays = new Set(monthLogs.map(l => l.date)).size;
  const totalAmount = monthLogs.reduce((sum, l) => sum + l.amount, 0);

  const selectedLogs = selectedDate ? (logsByDate[selectedDate] || []) : [];

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      {/* 헤더 */}
      <header className="bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between">
        <h1 className="text-lg font-bold text-gray-800">공수 계산</h1>
      </header>

      <main className="flex-1 px-4 py-4 max-w-[480px] w-full mx-auto">
        {/* 월 네비게이션 */}
        <div className="flex items-center justify-between mb-3">
          <button
            onClick={prevMonth}
            className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-gray-100 active:bg-gray-200 text-gray-600 text-xl font-light"
            aria-label="이전 달"
          >
            ‹
          </button>
          <span className="text-base font-semibold text-gray-800">
            {year}년 {month + 1}월
          </span>
          <button
            onClick={nextMonth}
            className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-gray-100 active:bg-gray-200 text-gray-600 text-xl font-light"
            aria-label="다음 달"
          >
            ›
          </button>
        </div>

        {/* 이번 달 통계 */}
        <div className="flex gap-3 mb-4">
          <div className="flex-1 bg-white rounded-xl border border-gray-100 shadow-sm px-4 py-3 text-center">
            <div className="text-xs text-gray-400 mb-0.5">총 근무일수</div>
            <div className="text-xl font-bold text-gray-800">{workDays}<span className="text-sm font-normal text-gray-500 ml-0.5">일</span></div>
          </div>
          <div className="flex-1 bg-white rounded-xl border border-gray-100 shadow-sm px-4 py-3 text-center">
            <div className="text-xs text-gray-400 mb-0.5">총 금액</div>
            <div className="text-xl font-bold text-blue-600">{totalAmount.toLocaleString()}<span className="text-sm font-normal text-gray-500 ml-0.5">원</span></div>
          </div>
        </div>

        {/* 캘린더 */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-4">
          {/* 요일 헤더 */}
          <div className="grid grid-cols-7 border-b border-gray-100">
            {DAY_NAMES.map((name, i) => (
              <div
                key={name}
                className={`py-2 text-center text-xs font-medium ${
                  i === 0 ? 'text-red-400' : i === 6 ? 'text-blue-400' : 'text-gray-400'
                }`}
              >
                {name}
              </div>
            ))}
          </div>

          {/* 날짜 그리드 */}
          <div className="grid grid-cols-7">
            {cells.map((day, idx) => {
              if (day === null) return <div key={`empty-${idx}`} className="aspect-square" />;

              const dateStr = formatDate(year, month, day);
              const isToday = dateStr === todayStr;
              const isSelected = dateStr === selectedDate;
              const dayOfWeek = idx % 7;
              const isSunday = dayOfWeek === 0;
              const isSaturday = dayOfWeek === 6;
              const hasLogs = !!(logsByDate[dateStr]?.length);

              return (
                <button
                  key={dateStr}
                  onClick={() => handleDayClick(day)}
                  className={`
                    aspect-square flex flex-col items-center justify-center gap-0.5 text-sm font-medium
                    transition-colors active:scale-95
                    ${isSelected
                      ? 'bg-blue-500 text-white'
                      : isToday
                      ? 'bg-blue-50 text-blue-600'
                      : isSunday
                      ? 'text-red-400 hover:bg-gray-50'
                      : isSaturday
                      ? 'text-blue-400 hover:bg-gray-50'
                      : 'text-gray-700 hover:bg-gray-50'
                    }
                  `}
                >
                  <span
                    className={`w-8 h-8 flex items-center justify-center rounded-full ${
                      isToday && !isSelected ? 'ring-2 ring-blue-400 ring-offset-1' : ''
                    }`}
                  >
                    {day}
                  </span>
                  {/* 작업 마커 */}
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      hasLogs
                        ? isSelected
                          ? 'bg-white opacity-80'
                          : 'bg-blue-400'
                        : 'invisible'
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </div>

        {/* 선택된 날짜 작업 기록 영역 */}
        {selectedDate && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="px-4 py-3 border-b border-gray-100">
              <h2 className="text-sm font-semibold text-gray-700">
                {selectedDate.replace(/-/g, '.')} 작업 기록
              </h2>
            </div>

            {/* 기존 기록 목록 */}
            {selectedLogs.length > 0 ? (
              <ul className="divide-y divide-gray-50">
                {selectedLogs.map(log => (
                  <li key={log.id} className="flex items-start justify-between px-4 py-3 gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="text-sm font-semibold text-gray-800 truncate">{log.siteName}</span>
                        <span className="text-sm font-bold text-blue-600 shrink-0">{log.amount.toLocaleString()}원</span>
                      </div>
                      {log.description && (
                        <p className="text-xs text-gray-400 truncate">{log.description}</p>
                      )}
                    </div>
                    <button
                      onClick={() => handleDelete(log.id)}
                      className="shrink-0 w-7 h-7 flex items-center justify-center rounded-full hover:bg-red-50 text-gray-300 hover:text-red-400 transition-colors"
                      aria-label="삭제"
                    >
                      ✕
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="px-4 py-4 text-center text-sm text-gray-400">
                기록된 작업이 없습니다.
              </div>
            )}

            {/* 입력 폼 */}
            <div className="px-4 pb-4 pt-3 border-t border-gray-100 space-y-2">
              {/* 현장명 + 자동완성 */}
              <div className="relative">
                <input
                  ref={siteInputRef}
                  type="text"
                  placeholder="현장명 *"
                  value={siteName}
                  onChange={e => { setSiteName(e.target.value); setShowSuggestions(true); }}
                  onFocus={() => setShowSuggestions(true)}
                  onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
                  className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm placeholder-gray-300 focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400"
                />
                {showSuggestions && siteNameSuggestions.length > 0 && (
                  <ul className="absolute z-10 left-0 right-0 top-full mt-1 bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden">
                    {siteNameSuggestions.slice(0, 5).map(name => (
                      <li key={name}>
                        <button
                          type="button"
                          onMouseDown={() => { setSiteName(name); setShowSuggestions(false); }}
                          className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-blue-50 active:bg-blue-100"
                        >
                          {name}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <input
                type="text"
                placeholder="작업내용"
                value={description}
                onChange={e => setDescription(e.target.value)}
                className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm placeholder-gray-300 focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400"
              />

              <input
                type="number"
                placeholder="일당금액 (원) *"
                value={amount}
                onChange={e => setAmount(e.target.value)}
                inputMode="numeric"
                className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm placeholder-gray-300 focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400"
              />

              <button
                onClick={handleAdd}
                disabled={!siteName.trim() || !amount.trim()}
                className="w-full bg-blue-500 hover:bg-blue-600 active:bg-blue-700 disabled:bg-gray-200 disabled:text-gray-400 text-white font-semibold rounded-xl py-2.5 text-sm transition-colors"
              >
                저장
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

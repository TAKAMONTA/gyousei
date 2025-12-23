import { useEffect, useState } from "react";

export interface StudyRecord {
  questionId: number;
  isCorrect: boolean;
  timestamp: number;
  category: string;
}

export interface DailyStats {
  date: string;
  count: number;
  correctCount: number;
}

const STORAGE_KEY = "gyousei_shoshi_study_history";

export function useStudyHistory() {
  const [history, setHistory] = useState<StudyRecord[]>([]);

  useEffect(() => {
    const savedHistory = localStorage.getItem(STORAGE_KEY);
    if (savedHistory) {
      try {
        setHistory(JSON.parse(savedHistory));
      } catch (e) {
        console.error("Failed to parse study history", e);
      }
    }
  }, []);

  const addRecord = (record: Omit<StudyRecord, "timestamp">) => {
    const newRecord = { ...record, timestamp: Date.now() };
    const newHistory = [...history, newRecord];
    setHistory(newHistory);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newHistory));
  };

  const getDailyStats = (): DailyStats[] => {
    const statsMap = new Map<string, DailyStats>();
    
    // 過去7日分の日付を初期化
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toLocaleDateString("ja-JP", { month: "numeric", day: "numeric" });
      statsMap.set(dateStr, { date: dateStr, count: 0, correctCount: 0 });
    }

    history.forEach(record => {
      const date = new Date(record.timestamp);
      const dateStr = date.toLocaleDateString("ja-JP", { month: "numeric", day: "numeric" });
      
      if (statsMap.has(dateStr)) {
        const stats = statsMap.get(dateStr)!;
        stats.count++;
        if (record.isCorrect) {
          stats.correctCount++;
        }
      }
    });

    return Array.from(statsMap.values());
  };

  const getCategoryStats = () => {
    const statsMap = new Map<string, { total: number; correct: number }>();

    history.forEach(record => {
      if (!statsMap.has(record.category)) {
        statsMap.set(record.category, { total: 0, correct: 0 });
      }
      const stats = statsMap.get(record.category)!;
      stats.total++;
      if (record.isCorrect) {
        stats.correct++;
      }
    });

    return Array.from(statsMap.entries()).map(([name, stats]) => ({
      name,
      total: stats.total,
      correct: stats.correct,
      rate: stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0
    }));
  };

  const getTotalStats = () => {
    const total = history.length;
    const correct = history.filter(r => r.isCorrect).length;
    const rate = total > 0 ? Math.round((correct / total) * 100) : 0;
    return { total, correct, rate };
  };

  const getWeakCategories = (threshold = 60) => {
    const stats = getCategoryStats();
    return stats.filter(s => s.rate < threshold).map(s => s.name);
  };

  return {
    history,
    addRecord,
    getDailyStats,
    getCategoryStats,
    getTotalStats,
    getWeakCategories
  };
}

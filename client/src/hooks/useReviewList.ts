import { useState, useEffect } from "react";
import type { Question } from "@/lib/sample-data";

interface ReviewItem {
  questionId: number;
  addedAt: number;
  reviewCount: number;
  lastReviewedAt?: number;
  understood: boolean;
}

const STORAGE_KEY = "gyousei-review-list";

export function useReviewList() {
  const [reviewList, setReviewList] = useState<ReviewItem[]>([]);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        setReviewList(JSON.parse(stored));
      } catch (e) {
        console.error("Failed to parse review list:", e);
      }
    }
  }, []);

  const saveReviewList = (list: ReviewItem[]) => {
    setReviewList(list);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  };

  const addToReviewList = (questionId: number) => {
    const existing = reviewList.find(item => item.questionId === questionId);
    if (existing) {
      // Update existing item
      const updated = reviewList.map(item =>
        item.questionId === questionId
          ? { ...item, reviewCount: item.reviewCount + 1, understood: false }
          : item
      );
      saveReviewList(updated);
    } else {
      // Add new item
      const newItem: ReviewItem = {
        questionId,
        addedAt: Date.now(),
        reviewCount: 1,
        understood: false
      };
      saveReviewList([...reviewList, newItem]);
    }
  };

  const markAsUnderstood = (questionId: number) => {
    const updated = reviewList.map(item =>
      item.questionId === questionId
        ? { ...item, understood: true, lastReviewedAt: Date.now() }
        : item
    );
    saveReviewList(updated);
  };

  const removeFromReviewList = (questionId: number) => {
    const updated = reviewList.filter(item => item.questionId !== questionId);
    saveReviewList(updated);
  };

  const getReviewQuestions = (allQuestions: Question[]): Question[] => {
    const notUnderstood = reviewList.filter(item => !item.understood);
    const questionIds = new Set(notUnderstood.map(item => item.questionId));
    return allQuestions.filter(q => questionIds.has(q.id));
  };

  const clearReviewList = () => {
    saveReviewList([]);
  };

  return {
    reviewList,
    addToReviewList,
    markAsUnderstood,
    removeFromReviewList,
    getReviewQuestions,
    clearReviewList,
    reviewCount: reviewList.filter(item => !item.understood).length
  };
}

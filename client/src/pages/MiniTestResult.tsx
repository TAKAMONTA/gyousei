import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EnhancedExplanation } from "@/components/EnhancedExplanation";
import { Trophy, Target, Clock, RotateCcw, Home, ChevronDown, ChevronUp } from "lucide-react";
import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import type { Question } from "@/lib/sample-data";

interface Answer {
  questionId: number;
  selectedOption: number;
  isCorrect: boolean;
}

interface ResultData {
  category: string;
  score: number;
  total: number;
  answers: Answer[];
  questions: Question[];
}

const STORAGE_KEY = "gyousei-minitest-progress";

export default function MiniTestResult() {
  const [, setLocation] = useLocation();
  const [resultData, setResultData] = useState<ResultData | null>(null);
  const [expandedQuestions, setExpandedQuestions] = useState<Set<number>>(new Set());

  useEffect(() => {
    const stored = localStorage.getItem("minitest-result");
    if (stored) {
      try {
        const data = JSON.parse(stored) as ResultData;
        setResultData(data);
        
        // Save progress
        saveProgress(data);
        
        // Clear result data
        localStorage.removeItem("minitest-result");
      } catch (e) {
        console.error("Failed to parse result data:", e);
        setLocation("/mini-test");
      }
    } else {
      setLocation("/mini-test");
    }
  }, [setLocation]);

  const saveProgress = (data: ResultData) => {
    const stored = localStorage.getItem(STORAGE_KEY);
    let progress: Record<string, any> = {};
    
    if (stored) {
      try {
        progress = JSON.parse(stored);
      } catch (e) {
        console.error("Failed to parse progress:", e);
      }
    }

    const categoryProgress = progress[data.category] || { completed: 0, bestScore: 0 };
    categoryProgress.completed += 1;
    categoryProgress.bestScore = Math.max(categoryProgress.bestScore, data.score);
    categoryProgress.lastAttempt = Date.now();
    
    progress[data.category] = categoryProgress;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  };

  const toggleQuestion = (questionId: number) => {
    setExpandedQuestions(prev => {
      const next = new Set(prev);
      if (next.has(questionId)) {
        next.delete(questionId);
      } else {
        next.add(questionId);
      }
      return next;
    });
  };

  if (!resultData) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">結果を読み込んでいます...</p>
        </div>
      </div>
    );
  }

  const { category, score, total, answers, questions } = resultData;
  const percentage = Math.round((score / total) * 100);
  const passed = percentage >= 60;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-background/95 backdrop-blur-sm border-b border-border/50">
        <div className="container flex items-center justify-between h-16">
          <Link href="/mini-test">
            <Button variant="ghost" size="sm">
              ミニテスト一覧
            </Button>
          </Link>
          <h1 className="text-lg font-bold">テスト結果</h1>
          <Link href="/">
            <Button variant="ghost" size="sm" className="gap-2">
              <Home className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </header>

      {/* Content */}
      <main className="container py-8">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Result Summary */}
          <Card className={`shadow-lg ${passed ? "bg-primary/5 border-primary/20" : "bg-secondary/30"}`}>
            <CardContent className="p-8 text-center space-y-6">
              <div className={`inline-flex items-center justify-center w-20 h-20 rounded-full ${passed ? "bg-primary/10" : "bg-secondary"}`}>
                {passed ? (
                  <Trophy className={`h-10 w-10 ${passed ? "text-primary" : "text-muted-foreground"}`} />
                ) : (
                  <Target className="h-10 w-10 text-muted-foreground" />
                )}
              </div>
              
              <div>
                <h2 className="text-3xl font-bold mb-2">
                  {passed ? "合格!" : "もう少し!"}
                </h2>
                <p className="text-muted-foreground">
                  {category}のミニテスト
                </p>
              </div>

              <div className="flex items-center justify-center gap-8">
                <div>
                  <div className="text-4xl font-bold">{score}</div>
                  <div className="text-sm text-muted-foreground">正解数</div>
                </div>
                <div className="text-4xl text-muted-foreground">/</div>
                <div>
                  <div className="text-4xl font-bold">{total}</div>
                  <div className="text-sm text-muted-foreground">問題数</div>
                </div>
              </div>

              <div>
                <div className="text-5xl font-bold mb-2">{percentage}%</div>
                <Badge variant={passed ? "default" : "secondary"} className="text-sm">
                  {passed ? "合格ライン達成" : "合格ラインは60%"}
                </Badge>
              </div>

              <div className="flex gap-3 justify-center pt-4">
                <Link href={`/mini-test/${encodeURIComponent(category)}`}>
                  <Button className="gap-2 rounded-full shadow-md">
                    <RotateCcw className="h-4 w-4" />
                    再挑戦
                  </Button>
                </Link>
                <Link href="/mini-test">
                  <Button variant="outline" className="gap-2 rounded-full">
                    他の分野を選ぶ
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>

          {/* Questions Review */}
          <div className="space-y-4">
            <h3 className="text-xl font-bold">問題の復習</h3>
            
            {questions.map((question, index) => {
              const answer = answers.find(a => a.questionId === question.id);
              const isExpanded = expandedQuestions.has(question.id);
              const isCorrect = answer?.isCorrect || false;

              return (
                <Card key={question.id} className="overflow-hidden">
                  <CardContent className="p-0">
                    {/* Question Header */}
                    <button
                      onClick={() => toggleQuestion(question.id)}
                      className="w-full p-6 flex items-center justify-between hover:bg-secondary/30 transition-colors"
                    >
                      <div className="flex items-center gap-4 flex-1 text-left">
                        <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center font-bold ${isCorrect ? "bg-primary/10 text-primary" : "bg-destructive/10 text-destructive"}`}>
                          {index + 1}
                        </div>
                        <div className="flex-1">
                          <p className="font-medium line-clamp-2">{question.questionText}</p>
                        </div>
                        <Badge variant={isCorrect ? "default" : "destructive"}>
                          {isCorrect ? "正解" : "不正解"}
                        </Badge>
                      </div>
                      {isExpanded ? (
                        <ChevronUp className="h-5 w-5 text-muted-foreground ml-4" />
                      ) : (
                        <ChevronDown className="h-5 w-5 text-muted-foreground ml-4" />
                      )}
                    </button>

                    {/* Question Details */}
                    {isExpanded && (
                      <div className="p-6 pt-0 space-y-6 border-t border-border/50">
                        {/* Options */}
                        <div className="space-y-2">
                          {question.options.map((option, optionIndex) => {
                            const isSelected = answer?.selectedOption === optionIndex;
                            const isCorrectOption = optionIndex === question.correctOptionIndex;

                            let optionClass = "p-3 rounded-lg border-2 ";
                            if (isSelected && isCorrectOption) {
                              optionClass += "bg-primary/10 border-primary text-primary";
                            } else if (isSelected && !isCorrectOption) {
                              optionClass += "bg-destructive/10 border-destructive text-destructive";
                            } else if (isCorrectOption) {
                              optionClass += "bg-primary/5 border-primary/50 text-primary";
                            } else {
                              optionClass += "border-border/50 opacity-50";
                            }

                            return (
                              <div key={optionIndex} className={optionClass}>
                                <div className="flex items-center gap-3">
                                  <span className="font-bold">{optionIndex + 1}.</span>
                                  <span>{option}</span>
                                </div>
                              </div>
                            );
                          })}
                        </div>

                        {/* Explanation */}
                        <EnhancedExplanation
                          explanation={question.explanation}
                          isCorrect={isCorrect}
                          tags={question.tags}
                        />
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
}

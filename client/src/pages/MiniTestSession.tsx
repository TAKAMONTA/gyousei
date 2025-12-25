import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { sampleQuestions, type Question } from "@/lib/sample-data";
import { ArrowLeft, Clock, AlertCircle } from "lucide-react";
import { useState, useEffect, useMemo } from "react";
import { Link, useParams, useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";

const TEST_DURATION = 15 * 60; // 15 minutes in seconds
const QUESTIONS_PER_TEST = 10;

interface Answer {
  questionId: number;
  selectedOption: number;
  isCorrect: boolean;
}

export default function MiniTestSession() {
  const params = useParams<{ category: string }>();
  const [, setLocation] = useLocation();
  const category = decodeURIComponent(params.category || "");

  // Get 10 random questions from the category
  const testQuestions = useMemo(() => {
    const categoryQuestions = sampleQuestions.filter(q => q.category === category);
    const shuffled = [...categoryQuestions].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, QUESTIONS_PER_TEST);
  }, [category]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [timeRemaining, setTimeRemaining] = useState(TEST_DURATION);
  const [isFinished, setIsFinished] = useState(false);

  // Timer
  useEffect(() => {
    if (isFinished) return;

    const timer = setInterval(() => {
      setTimeRemaining(prev => {
        if (prev <= 1) {
          setIsFinished(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isFinished]);

  // Auto-finish when all questions answered
  useEffect(() => {
    if (answers.length === testQuestions.length && !isFinished) {
      setIsFinished(true);
    }
  }, [answers.length, testQuestions.length, isFinished]);

  const currentQuestion = testQuestions[currentIndex];
  const hasAnswered = answers.some(a => a.questionId === currentQuestion?.id);

  const handleAnswer = (optionIndex: number) => {
    if (hasAnswered || isFinished) return;

    const isCorrect = optionIndex === currentQuestion.correctOptionIndex;
    const newAnswer: Answer = {
      questionId: currentQuestion.id,
      selectedOption: optionIndex,
      isCorrect
    };

    setAnswers(prev => [...prev, newAnswer]);

    // Auto-advance after 1 second
    setTimeout(() => {
      if (currentIndex < testQuestions.length - 1) {
        setCurrentIndex(prev => prev + 1);
      }
    }, 1000);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const progress = ((currentIndex + 1) / testQuestions.length) * 100;
  const timeProgress = (timeRemaining / TEST_DURATION) * 100;

  // Redirect to results when finished
  useEffect(() => {
    if (isFinished && answers.length > 0) {
      const score = answers.filter(a => a.isCorrect).length;
      const resultData = {
        category,
        score,
        total: testQuestions.length,
        answers,
        questions: testQuestions
      };
      localStorage.setItem("minitest-result", JSON.stringify(resultData));
      setLocation("/mini-test/result");
    }
  }, [isFinished, answers, category, testQuestions, setLocation]);

  if (!currentQuestion) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card>
          <CardContent className="p-6 text-center">
            <AlertCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
            <h2 className="text-xl font-bold mb-2">問題が見つかりません</h2>
            <p className="text-muted-foreground mb-4">
              この分野の問題が不足しています
            </p>
            <Link href="/mini-test">
              <Button>ミニテスト一覧に戻る</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-background/95 backdrop-blur-sm border-b border-border/50">
        <div className="container py-4 space-y-3">
          <div className="flex items-center justify-between">
            <Link href="/mini-test">
              <Button variant="ghost" size="sm" className="gap-2">
                <ArrowLeft className="h-4 w-4" />
                中断
              </Button>
            </Link>
            <div className="flex items-center gap-2">
              <Clock className={`h-4 w-4 ${timeRemaining < 60 ? "text-destructive" : "text-muted-foreground"}`} />
              <span className={`font-mono text-sm ${timeRemaining < 60 ? "text-destructive font-bold" : "text-muted-foreground"}`}>
                {formatTime(timeRemaining)}
              </span>
            </div>
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">{category}</span>
              <span className="font-medium">{currentIndex + 1} / {testQuestions.length}</span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="container py-8">
        <div className="max-w-3xl mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentQuestion.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              <Card className="shadow-lg">
                <CardContent className="p-8 space-y-6">
                  {/* Question */}
                  <div>
                    <h2 className="text-xl font-bold leading-relaxed">
                      {currentQuestion.questionText}
                    </h2>
                  </div>

                  {/* Options */}
                  <div className="space-y-3">
                    {currentQuestion.options.map((option, index) => {
                      const isSelected = answers.find(a => a.questionId === currentQuestion.id)?.selectedOption === index;
                      const isCorrect = index === currentQuestion.correctOptionIndex;
                      const showResult = hasAnswered;

                      let buttonClass = "w-full text-left p-4 rounded-xl border-2 transition-all hover:shadow-md";
                      
                      if (showResult) {
                        if (isSelected && isCorrect) {
                          buttonClass += " bg-primary/10 border-primary text-primary";
                        } else if (isSelected && !isCorrect) {
                          buttonClass += " bg-destructive/10 border-destructive text-destructive";
                        } else if (isCorrect) {
                          buttonClass += " bg-primary/5 border-primary/50 text-primary";
                        } else {
                          buttonClass += " border-border/50 opacity-50";
                        }
                      } else {
                        buttonClass += " border-border/50 hover:border-primary/50 hover:bg-primary/5";
                      }

                      return (
                        <button
                          key={index}
                          onClick={() => handleAnswer(index)}
                          disabled={hasAnswered || isFinished}
                          className={buttonClass}
                        >
                          <div className="flex items-center gap-3">
                            <div className="flex-shrink-0 w-8 h-8 rounded-full border-2 flex items-center justify-center font-bold">
                              {index + 1}
                            </div>
                            <div className="flex-1">{option}</div>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Navigation */}
                  {hasAnswered && currentIndex < testQuestions.length - 1 && (
                    <div className="flex justify-end pt-4">
                      <Button 
                        onClick={() => setCurrentIndex(prev => prev + 1)}
                        className="rounded-full px-6"
                      >
                        次の問題へ
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          </AnimatePresence>

          {/* Time Warning */}
          {timeRemaining < 60 && timeRemaining > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4"
            >
              <Card className="bg-destructive/10 border-destructive/20">
                <CardContent className="p-4 flex items-center gap-3">
                  <AlertCircle className="h-5 w-5 text-destructive" />
                  <span className="text-sm font-medium text-destructive">
                    残り時間が1分を切りました!
                  </span>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </div>
      </main>
    </div>
  );
}

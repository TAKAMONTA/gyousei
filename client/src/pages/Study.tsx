import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useStudyHistory } from "@/hooks/useStudyHistory";
import { useReviewList } from "@/hooks/useReviewList";
import { useTextToSpeech } from "@/hooks/useTextToSpeech";
import { trpc } from "@/lib/trpc";
import { EnhancedExplanation } from "@/components/EnhancedExplanation";
import { sampleQuestions } from "@/lib/sample-data";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, Bot, Check, ChevronRight, Gauge, Loader2, RefreshCw, Volume2, VolumeX, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useSearch } from "wouter";

export default function Study() {
  const { addRecord, getWeakCategories } = useStudyHistory();
  const search = useSearch();
  const query = new URLSearchParams(search);
  const mode = query.get("mode");

  const [questions, setQuestions] = useState(sampleQuestions);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [showExplanation, setShowExplanation] = useState(false);
  
  // AI Tutor State
  const [aiExplanation, setAiExplanation] = useState<string | null>(null);
  const generateExplanationMutation = trpc.ai.generateExplanation.useMutation();

  // Text to Speech
  const { speak, stop, isSpeaking, isSupported, rate, setRate } = useTextToSpeech();
  
  // Review List
  const { addToReviewList, markAsUnderstood } = useReviewList();
  const [markedAsUnderstood, setMarkedAsUnderstood] = useState(false);

  // Stop speech when leaving the page or moving to next question
  useEffect(() => {
    return () => stop();
  }, [stop]);

  useEffect(() => {
    const category = query.get("category");
    const difficulty = query.get("difficulty");
    
    let filtered = [...sampleQuestions];
    
    if (mode === "weakness") {
      const weakCategories = getWeakCategories();
      if (weakCategories.length > 0) {
        filtered = filtered.filter(q => weakCategories.includes(q.category));
      }
    }
    
    if (category) {
      filtered = filtered.filter(q => q.category === category);
    }
    
    if (difficulty) {
      filtered = filtered.filter(q => q.difficulty === difficulty);
    }
    
    if (filtered.length > 0) {
      setQuestions(filtered);
    }
  }, [mode, search]);

  const currentQuestion = questions[currentQuestionIndex];
  const isCorrect = selectedOption === currentQuestion.correctOptionIndex;

  const handleOptionClick = (index: number) => {
    if (isAnswered) return;
    setSelectedOption(index);
    setIsAnswered(true);
    setShowExplanation(true);
    
    const correct = index === currentQuestion.correctOptionIndex;
    
    // Save history
    addRecord({
      questionId: currentQuestion.id,
      isCorrect: correct,
      category: currentQuestion.category
    });
    
    // Add to review list if incorrect
    if (!correct) {
      addToReviewList(currentQuestion.id);
    }
    
    setMarkedAsUnderstood(false);
  };

  const handleMarkAsUnderstood = () => {
    markAsUnderstood(currentQuestion.id);
    setMarkedAsUnderstood(true);
  };
  
  const handleNextQuestion = () => {
    stop(); // Stop any ongoing speech
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
      setSelectedOption(null);
      setIsAnswered(false);
      setShowExplanation(false);
      setAiExplanation(null);
      setMarkedAsUnderstood(false);
    } else {
      // End of questions
      alert("全ての問題が終了しました。お疲れ様でした。");
      setCurrentQuestionIndex(0);
      setSelectedOption(null);
      setIsAnswered(false);
      setShowExplanation(false);
      setAiExplanation(null);
    }
  };

  const handleAskAi = async () => {
    if (selectedOption === null) return;

    try {
      const result = await generateExplanationMutation.mutateAsync({
        question: currentQuestion.questionText,
        options: currentQuestion.options,
        correctOptionIndex: currentQuestion.correctOptionIndex,
        selectedOptionIndex: selectedOption,
        category: currentQuestion.category,
      });
      
      if (result.explanation && typeof result.explanation === 'string') {
        setAiExplanation(result.explanation);
      }
    } catch (error) {
      alert(error instanceof Error ? error.message : "エラーが発生しました");
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col relative overflow-hidden">
      {/* Background Texture */}
      <div className="absolute inset-0 bg-[url('/images/study-mode-bg.jpg')] opacity-30 bg-cover bg-center mix-blend-multiply pointer-events-none" />

      {/* Header */}
      <header className="relative z-10 flex items-center justify-between p-4 md:p-6">
        <Link href="/">
          <Button variant="ghost" size="icon" className="rounded-full hover:bg-primary/10 text-muted-foreground hover:text-primary transition-colors">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div className="text-sm font-medium text-muted-foreground">
          {mode === "weakness" && <span className="mr-2 text-destructive font-bold">弱点克服</span>}
          {currentQuestion.category}・{currentQuestion.year}年度
        </div>
        <div className="flex items-center gap-4">
          <div className="text-sm font-medium text-muted-foreground">
            {currentQuestionIndex + 1} / {questions.length}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 relative z-10 container max-w-3xl mx-auto px-4 pb-20 flex flex-col justify-center min-h-[80vh]">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentQuestion.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
          >
            {/* Question Card */}
            <Card className="border-none shadow-lg bg-white/90 dark:bg-black/40 backdrop-blur-sm overflow-hidden mb-6">
              <CardContent className="p-6 md:p-10">
                <h2 className="text-xl md:text-2xl font-medium leading-relaxed text-foreground mb-8">
                  {currentQuestion.questionText}
                </h2>

                <div className="space-y-3">
                  {currentQuestion.options.map((option, index) => {
                    let optionStyle = "border-2 border-transparent bg-secondary/30 hover:bg-secondary/50 text-foreground/80";
                    
                    if (isAnswered) {
                      if (index === currentQuestion.correctOptionIndex) {
                        optionStyle = "border-2 border-primary bg-primary/10 text-primary font-medium";
                      } else if (index === selectedOption) {
                        optionStyle = "border-2 border-destructive bg-destructive/10 text-destructive";
                      } else {
                        optionStyle = "opacity-50 bg-secondary/20";
                      }
                    } else if (selectedOption === index) {
                      optionStyle = "border-2 border-primary bg-primary/10 text-primary";
                    }

                    return (
                      <motion.button
                        key={index}
                        whileHover={!isAnswered ? { scale: 1.01, x: 4 } : {}}
                        whileTap={!isAnswered ? { scale: 0.99 } : {}}
                        onClick={() => handleOptionClick(index)}
                        disabled={isAnswered}
                        className={`w-full text-left p-4 rounded-xl transition-all duration-200 flex items-start gap-3 ${optionStyle}`}
                      >
                        <div className={`flex-shrink-0 w-6 h-6 rounded-full border flex items-center justify-center text-xs mt-0.5 
                          ${isAnswered && index === currentQuestion.correctOptionIndex ? "border-primary bg-primary text-primary-foreground" : 
                            isAnswered && index === selectedOption ? "border-destructive bg-destructive text-destructive-foreground" : 
                            "border-muted-foreground/30 text-muted-foreground"}`}
                        >
                          {index + 1}
                        </div>
                        <span className="leading-relaxed">{option}</span>
                      </motion.button>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Explanation Area */}
            {showExplanation && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-8 space-y-6"
              >
                <EnhancedExplanation 
                  explanation={currentQuestion.explanation}
                  isCorrect={isCorrect}
                  tags={currentQuestion.tags}
                />

                {/* AI Tutor Button / Result */}
                {!isCorrect && (
                  <div className="p-6 bg-primary/5 rounded-xl border border-primary/10">
                    {!aiExplanation ? (
                      <div className="flex flex-col items-center text-center gap-4">
                        <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                          <Bot className="h-6 w-6 text-primary" />
                        </div>
                        <div>
                          <h4 className="font-bold text-foreground">AI先生に詳しく聞く</h4>
                          <p className="text-sm text-muted-foreground mt-1">
                            なぜ間違えたのか、あなたの回答に合わせて解説します。
                          </p>
                        </div>
                        <Button 
                          onClick={handleAskAi} 
                          disabled={generateExplanationMutation.isPending}
                          className="w-full sm:w-auto"
                        >
                          {generateExplanationMutation.isPending ? (
                            <>
                              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                              解説を生成中...
                            </>
                          ) : (
                            "AI解説を表示する"
                          )}
                        </Button>
                      </div>
                    ) : (
                      <div className="animate-in fade-in slide-in-from-bottom-2">
                        <div className="flex items-center justify-between mb-4">
                          <h4 className="font-bold flex items-center gap-2 text-primary">
                            <Bot className="h-5 w-5" />
                            AI先生からのアドバイス
                          </h4>
                          {isSupported && (
                            <div className="flex items-center gap-2">
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" size="sm" className="rounded-full text-muted-foreground hover:text-primary">
                                    <Gauge className="h-4 w-4 mr-2" />
                                    x{rate}
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  {[0.5, 0.75, 1.0, 1.25, 1.5, 1.75, 2.0].map((r) => (
                                    <DropdownMenuItem key={r} onClick={() => setRate(r)}>
                                      x{r} {r === rate && <Check className="ml-2 h-3 w-3" />}
                                    </DropdownMenuItem>
                                  ))}
                                </DropdownMenuContent>
                              </DropdownMenu>
                              
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => isSpeaking ? stop() : speak(aiExplanation)}
                                className={`rounded-full ${isSpeaking ? "text-primary bg-primary/10" : "text-muted-foreground hover:text-primary"}`}
                              >
                                {isSpeaking ? <VolumeX className="h-4 w-4 mr-2" /> : <Volume2 className="h-4 w-4 mr-2" />}
                                {isSpeaking ? "停止" : "読み上げ"}
                              </Button>
                            </div>
                          )}
                        </div>
                        <div className="prose prose-sm dark:prose-invert max-w-none text-muted-foreground leading-relaxed whitespace-pre-wrap">
                          {aiExplanation}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3 pt-4">
                  {!isCorrect && (
                    <Button 
                      onClick={handleMarkAsUnderstood}
                      variant={markedAsUnderstood ? "secondary" : "outline"}
                      disabled={markedAsUnderstood}
                      className="rounded-full px-6 shadow-sm hover:shadow-md transition-all"
                    >
                      {markedAsUnderstood ? (
                        <>
                          <Check className="mr-2 h-4 w-4" />
                          理解しました
                        </>
                      ) : (
                        "理解した"
                      )}
                    </Button>
                  )}
                  <Button onClick={handleNextQuestion} className="rounded-full px-6 shadow-md hover:shadow-lg transition-all">
                    次の問題へ <ChevronRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </motion.div>
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Floating Action Button for Zen Mode Toggle (Future Implementation) */}
      <div className="fixed bottom-6 right-6 z-50">
        <Button size="icon" variant="outline" className="h-12 w-12 rounded-full shadow-lg bg-background/80 backdrop-blur-md border-primary/20 hover:bg-primary/10 hover:scale-105 transition-all">
          <RefreshCw className="h-5 w-5 text-primary" />
        </Button>
      </div>
    </div>
  );
}

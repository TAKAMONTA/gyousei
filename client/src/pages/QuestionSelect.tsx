import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { getQuestionStats, type QuestionCategory, type QuestionDifficulty } from "@/lib/sample-data";
import { CATEGORIES, DIFFICULTIES } from "@shared/question-types";
import { ArrowLeft, BookOpen, Play } from "lucide-react";
import { useState } from "react";
import { Link, useLocation } from "wouter";

export default function QuestionSelect() {
  const [, setLocation] = useLocation();
  const [selectedCategory, setSelectedCategory] = useState<QuestionCategory | "all">("all");
  const [selectedDifficulty, setSelectedDifficulty] = useState<QuestionDifficulty | "all">("all");
  
  const stats = getQuestionStats();

  const handleStart = () => {
    const params = new URLSearchParams();
    if (selectedCategory !== "all") {
      params.set("category", selectedCategory);
    }
    if (selectedDifficulty !== "all") {
      params.set("difficulty", selectedDifficulty);
    }
    setLocation(`/study?${params.toString()}`);
  };

  const getFilteredCount = () => {
    if (selectedCategory === "all" && selectedDifficulty === "all") {
      return stats.total;
    }
    if (selectedCategory !== "all" && selectedDifficulty === "all") {
      return stats.byCategory[selectedCategory];
    }
    if (selectedCategory === "all" && selectedDifficulty !== "all") {
      return stats.byDifficulty[selectedDifficulty];
    }
    // Both filters applied - need to count
    return Object.values(stats.byCategory).reduce((sum, count) => sum + count, 0);
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Background */}
      <div className="absolute inset-0 bg-[url('/images/study-mode-bg.jpg')] opacity-20 bg-cover bg-center mix-blend-multiply pointer-events-none" />

      {/* Header */}
      <header className="relative z-10 flex items-center justify-between p-4 md:p-6">
        <Link href="/">
          <Button variant="ghost" size="icon" className="rounded-full hover:bg-primary/10">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <h1 className="text-lg font-bold text-foreground">問題を選択</h1>
        <div className="w-10" />
      </header>

      {/* Main Content */}
      <main className="flex-1 relative z-10 container max-w-2xl mx-auto px-4 py-8">
        <Card className="border-none shadow-xl bg-white/95 dark:bg-black/50 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-2xl">
              <BookOpen className="h-6 w-6 text-primary" />
              学習する問題を選択
            </CardTitle>
            <CardDescription>
              分野と難易度を選択して、効率的に学習を進めましょう
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Category Filter */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">分野</label>
              <Select value={selectedCategory} onValueChange={(v) => setSelectedCategory(v as QuestionCategory | "all")}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="分野を選択" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">すべての分野</SelectItem>
                  {CATEGORIES.map(cat => (
                    <SelectItem key={cat} value={cat}>
                      {cat} ({stats.byCategory[cat]}問)
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Difficulty Filter */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">難易度</label>
              <Select value={selectedDifficulty} onValueChange={(v) => setSelectedDifficulty(v as QuestionDifficulty | "all")}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="難易度を選択" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">すべての難易度</SelectItem>
                  {DIFFICULTIES.map(diff => (
                    <SelectItem key={diff} value={diff}>
                      {diff} ({stats.byDifficulty[diff]}問)
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Statistics */}
            <div className="p-4 bg-primary/5 rounded-lg border border-primary/10">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">選択された問題数</span>
                <span className="text-2xl font-bold text-primary">{getFilteredCount()}問</span>
              </div>
            </div>

            {/* Start Button */}
            <Button 
              onClick={handleStart} 
              className="w-full h-12 text-lg rounded-full shadow-lg hover:shadow-xl transition-all"
              disabled={getFilteredCount() === 0}
            >
              <Play className="mr-2 h-5 w-5" />
              学習を開始する
            </Button>

            {/* Quick Stats */}
            <div className="pt-4 border-t">
              <h3 className="text-sm font-medium text-muted-foreground mb-3">問題データベース統計</h3>
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-secondary/30 rounded-lg">
                  <div className="text-xs text-muted-foreground">総問題数</div>
                  <div className="text-xl font-bold text-foreground">{stats.total}問</div>
                </div>
                <div className="p-3 bg-secondary/30 rounded-lg">
                  <div className="text-xs text-muted-foreground">分野数</div>
                  <div className="text-xl font-bold text-foreground">{CATEGORIES.length}分野</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}

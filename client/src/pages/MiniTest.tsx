import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { sampleQuestions } from "@/lib/sample-data";
import { ArrowLeft, Clock, FileText, CheckCircle2 } from "lucide-react";
import { Link } from "wouter";
import { useState, useEffect } from "react";

interface MiniTestProgress {
  [category: string]: {
    completed: number;
    bestScore: number;
    lastAttempt?: number;
  };
}

const STORAGE_KEY = "gyousei-minitest-progress";

export default function MiniTest() {
  const [progress, setProgress] = useState<MiniTestProgress>({});

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        setProgress(JSON.parse(stored));
      } catch (e) {
        console.error("Failed to parse mini test progress:", e);
      }
    }
  }, []);

  // Get question counts by category
  const categoryCounts = sampleQuestions.reduce((acc, q) => {
    acc[q.category] = (acc[q.category] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const categories = [
    { id: "憲法", name: "憲法", icon: "⚖️", color: "bg-blue-500/10 border-blue-500/20 hover:bg-blue-500/20" },
    { id: "行政法", name: "行政法", icon: "🏛️", color: "bg-purple-500/10 border-purple-500/20 hover:bg-purple-500/20" },
    { id: "民法", name: "民法", icon: "📜", color: "bg-green-500/10 border-green-500/20 hover:bg-green-500/20" },
    { id: "商法", name: "商法", icon: "💼", color: "bg-orange-500/10 border-orange-500/20 hover:bg-orange-500/20" },
    { id: "一般知識", name: "一般知識", icon: "🌐", color: "bg-pink-500/10 border-pink-500/20 hover:bg-pink-500/20" }
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-background/95 backdrop-blur-sm border-b border-border/50">
        <div className="container flex items-center justify-between h-16">
          <Link href="/">
            <Button variant="ghost" size="sm" className="gap-2">
              <ArrowLeft className="h-4 w-4" />
              ホームへ
            </Button>
          </Link>
          <h1 className="text-lg font-bold">ミニテスト</h1>
          <div className="w-20" />
        </div>
      </header>

      {/* Content */}
      <main className="container py-8">
        <div className="max-w-4xl mx-auto space-y-8">
          {/* Introduction */}
          <div className="text-center space-y-3">
            <h2 className="text-3xl font-bold">分野別ミニテスト</h2>
            <p className="text-muted-foreground">
              各分野10問、15分の制限時間で実力をチェック
            </p>
          </div>

          {/* Category Cards */}
          <div className="grid gap-4 md:grid-cols-2">
            {categories.map((category) => {
              const count = categoryCounts[category.id] || 0;
              const categoryProgress = progress[category.id];
              const hasProgress = categoryProgress && categoryProgress.completed > 0;

              return (
                <Card 
                  key={category.id} 
                  className={`border-2 transition-all hover:shadow-lg ${category.color}`}
                >
                  <CardContent className="p-6 space-y-4">
                    {/* Header */}
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="text-4xl">{category.icon}</div>
                        <div>
                          <h3 className="text-xl font-bold">{category.name}</h3>
                          <p className="text-sm text-muted-foreground">
                            全{count}問から10問出題
                          </p>
                        </div>
                      </div>
                      {hasProgress && (
                        <Badge variant="secondary" className="gap-1">
                          <CheckCircle2 className="h-3 w-3" />
                          {categoryProgress.completed}回
                        </Badge>
                      )}
                    </div>

                    {/* Stats */}
                    {hasProgress && (
                      <div className="flex items-center gap-4 text-sm">
                        <div className="flex items-center gap-1 text-muted-foreground">
                          <FileText className="h-4 w-4" />
                          最高得点: {categoryProgress.bestScore}点
                        </div>
                      </div>
                    )}

                    {/* Test Info */}
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <FileText className="h-4 w-4" />
                        10問
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="h-4 w-4" />
                        15分
                      </div>
                    </div>

                    {/* Start Button */}
                    <Link href={`/mini-test/${category.id}`}>
                      <Button className="w-full rounded-full shadow-md hover:shadow-lg transition-all">
                        {hasProgress ? "再挑戦する" : "テストを開始"}
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Tips */}
          <Card className="bg-primary/5 border-primary/10">
            <CardContent className="p-6">
              <h3 className="font-bold mb-3 flex items-center gap-2">
                <Clock className="h-5 w-5 text-primary" />
                ミニテストのポイント
              </h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>• 各分野から10問がランダムに出題されます</li>
                <li>• 制限時間は15分です(1問あたり約1.5分)</li>
                <li>• 一度回答すると変更できません</li>
                <li>• テスト終了後、詳細な解説と分析が表示されます</li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}

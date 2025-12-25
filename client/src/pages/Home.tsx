import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useStudyHistory } from "@/hooks/useStudyHistory";
import { BookOpen, Brain, BrainCircuit, CheckCircle, ChevronRight, LayoutDashboard, Play, Trophy, Clock } from "lucide-react";
import { Link } from "wouter";

export default function Home() {
  // The userAuth hooks provides authentication state
  // To implement login/logout functionality, simply call logout() or redirect to getLoginUrl()
  let { user, loading, error, isAuthenticated, logout } = useAuth();

  const { getWeakCategories } = useStudyHistory();
  const weakCategories = getWeakCategories();
  const hasWeakness = weakCategories.length > 0;

  return (
    <div className="min-h-screen flex flex-col bg-background selection:bg-primary/20">
      {/* Navigation */}
      <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/80 backdrop-blur-md">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-2">
            <img src="/images/logo-icon.png" alt="Logo" className="h-8 w-8 object-contain opacity-90" />
            <span className="text-lg font-medium tracking-tight text-foreground/90">Gyousei Shoshi</span>
          </div>
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-muted-foreground">
            <Link href="/study"><span className="hover:text-primary transition-colors cursor-pointer">学習する</span></Link>
            <Link href="/analytics"><span className="hover:text-primary transition-colors cursor-pointer">分析</span></Link>
            <Link href="/community"><span className="hover:text-primary transition-colors cursor-pointer">コミュニティ</span></Link>
          </nav>
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-primary">
              ログイン
            </Button>
            <Button size="sm" className="rounded-full px-6 shadow-sm hover:shadow-md transition-all">
              無料で始める
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden py-20 md:py-32 lg:py-40">
          <div className="absolute inset-0 z-0">
            <img 
              src="/images/hero-bg.jpg" 
              alt="Zen Workspace" 
              className="h-full w-full object-cover opacity-30 dark:opacity-10"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-background/80 via-background/50 to-background" />
          </div>
          
          <div className="container relative z-10 flex flex-col items-center text-center">
            <div className="inline-flex items-center rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-sm font-medium text-primary mb-6 backdrop-blur-sm">
              <span className="flex h-2 w-2 rounded-full bg-primary mr-2 animate-pulse"></span>
              2025年度試験対応
            </div>
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold tracking-tight text-foreground mb-6 max-w-4xl text-balance">
              静寂の中で、<br className="hidden md:block" />
              <span className="text-primary">確かな知識</span>を深める。
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mb-10 text-balance leading-relaxed">
              余計なノイズを削ぎ落とした、行政書士試験のための没入型学習アプリ。<br />
              あなたのペースで、着実に合格へと歩みを進めましょう。
            </p>
            <div className="flex flex-col sm:flex-row gap-4 w-full justify-center mb-8">
              <Link href="/question-select">
                <Button size="lg" className="rounded-full px-8 h-12 text-base shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 w-full sm:w-auto">
                  今すぐ学習を始める <ChevronRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Link href="/analytics">
                <Button variant="outline" size="lg" className="rounded-full px-8 h-12 text-base bg-background/50 backdrop-blur-sm border-primary/20 hover:bg-primary/5 w-full sm:w-auto">
                  機能を見る
                </Button>
              </Link>
            </div>

            {/* Weakness Mode Card (Conditional) */}
            {hasWeakness && (
              <div className="w-full max-w-md animate-in fade-in slide-in-from-bottom-4 duration-700">
                <Link href="/study?mode=weakness">
                  <Card className="border-destructive/20 bg-destructive/5 hover:bg-destructive/10 transition-colors cursor-pointer group">
                    <CardContent className="p-4 flex items-center gap-4">
                      <div className="h-10 w-10 rounded-full bg-destructive/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                        <BrainCircuit className="h-5 w-5 text-destructive" />
                      </div>
                      <div className="text-left flex-1">
                        <div className="font-bold text-destructive">弱点克服モード</div>
                        <div className="text-xs text-muted-foreground">
                          苦手な「{weakCategories.join("・")}」を重点的に学習
                        </div>
                      </div>
                      <Play className="h-4 w-4 text-destructive opacity-50 group-hover:opacity-100 transition-opacity" />
                    </CardContent>
                  </Card>
                </Link>
              </div>
            )}
          </div>
        </section>

        {/* Features Grid */}
        <section className="py-20 bg-secondary/30">
          <div className="container">
            <div className="text-center mb-16">
              <h2 className="text-3xl font-bold tracking-tight mb-4">合格に必要なすべてを、シンプルに。</h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                複雑な機能を排除し、学習の本質に集中できる環境を用意しました。
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              <FeatureCard 
                icon={<BookOpen className="h-6 w-6 text-primary" />}
                title="過去問演習"
                description="厳選された過去問を、紙のような読みやすさで。解説も充実しており、理解が深まります。"
              />
              <FeatureCard 
                icon={<Brain className="h-6 w-6 text-primary" />}
                title="AI 解説パートナー"
                description="わからない問題はAIに質問。あなたの理解度に合わせて、丁寧に解説してくれます。"
              />
              <FeatureCard 
                icon={<LayoutDashboard className="h-6 w-6 text-primary" />}
                title="進捗の可視化"
                description="学習の積み重ねを美しいグラフで確認。日々の成長が、モチベーションになります。"
              />
              <Link href="/mini-test">
                <FeatureCard 
                  icon={<Clock className="h-6 w-6 text-primary" />}
                  title="分野別ミニテスト"
                  description="各分野10問、15分の制限時間で実力をチェック。即座に結果と詳細な解説が表示されます。"
                />
              </Link>
              <FeatureCard 
                icon={<Trophy className="h-6 w-6 text-primary" />}
                title="実力診断模試"
                description="本番形式の模試で実力をチェック。弱点を分析し、効率的な学習プランを提案します。"
              />
              <FeatureCard 
                icon={<CheckCircle className="h-6 w-6 text-primary" />}
                title="学習スケジュール"
                description="試験日までの残り日数から、最適な学習ペースを自動算出。無理なく続けられます。"
              />
              <FeatureCard 
                icon={<div className="h-6 w-6 rounded-full border-2 border-primary/30 flex items-center justify-center text-xs font-bold text-primary">禅</div>}
                title="Zen モード"
                description="通知や装飾をオフにし、問題だけに集中できるモード。深い集中状態へ導きます。"
              />
            </div>
          </div>
        </section>

        {/* Zen Mode Preview */}
        <section className="py-24 relative overflow-hidden">
          <div className="absolute inset-0 bg-[url('/images/study-mode-bg.jpg')] opacity-20 bg-cover bg-center mix-blend-multiply" />
          <div className="container relative z-10">
            <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-20">
              <div className="flex-1 space-y-8">
                <h2 className="text-3xl md:text-4xl font-bold tracking-tight">
                  「解く」ことだけに<br />没頭する時間。
                </h2>
                <p className="text-lg text-muted-foreground leading-relaxed">
                  Zen Focusのデザイン哲学は「引き算」です。
                  学習者の集中を阻害するあらゆる要素を排除し、
                  まるで静かな書斎で机に向かっているような体験を提供します。
                </p>
                <ul className="space-y-4">
                  {[
                    "目に優しい配色とタイポグラフィ",
                    "直感的な操作性",
                    "心地よいマイクロインタラクション"
                  ].map((item, i) => (
                    <li key={i} className="flex items-center gap-3">
                      <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                        <CheckCircle className="h-4 w-4" />
                      </div>
                      <span className="text-foreground/80">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="flex-1 w-full max-w-md lg:max-w-full">
                <div className="relative aspect-[4/3] rounded-2xl overflow-hidden shadow-2xl border border-white/20 ring-1 ring-black/5">
                  <img 
                    src="/images/meditation-break.jpg" 
                    alt="Zen Mode Interface" 
                    className="object-cover w-full h-full hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-8">
                    <div className="text-white">
                      <p className="text-sm font-medium opacity-80 mb-2">休憩モード</p>
                      <p className="text-xl font-medium">深呼吸をして、心を整える。</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border/40 bg-secondary/20 py-12">
        <div className="container flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2">
            <img src="/images/logo-icon.png" alt="Logo" className="h-6 w-6 object-contain opacity-70" />
            <span className="text-sm font-medium text-muted-foreground">Gyousei Shoshi App</span>
          </div>
          <p className="text-sm text-muted-foreground">
            © 2025 Zen Focus Study. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <Card className="border-none shadow-sm bg-background/50 hover:bg-background hover:shadow-md transition-all duration-300 group">
      <CardContent className="p-6">
        <div className="mb-4 p-3 rounded-2xl bg-primary/5 w-fit group-hover:bg-primary/10 transition-colors">
          {icon}
        </div>
        <h3 className="text-lg font-bold mb-2 group-hover:text-primary transition-colors">{title}</h3>
        <p className="text-sm text-muted-foreground leading-relaxed">
          {description}
        </p>
      </CardContent>
    </Card>
  );
}

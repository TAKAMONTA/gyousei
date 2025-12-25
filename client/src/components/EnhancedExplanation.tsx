import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BookOpen, CheckCircle2, XCircle, Scale, FileText } from "lucide-react";

interface EnhancedExplanationProps {
  explanation: string;
  isCorrect: boolean;
  tags?: string[];
}

export function EnhancedExplanation({ explanation, isCorrect, tags }: EnhancedExplanationProps) {
  // Parse explanation to extract structured information
  const parseExplanation = (text: string) => {
    const sections = {
      main: "",
      correctReason: "",
      incorrectReasons: [] as string[],
      relatedLaws: [] as string[],
      cases: [] as string[]
    };

    // Extract main explanation
    sections.main = text;

    // Extract law references (e.g., 第XX条, 憲法第XX条)
    const lawMatches = text.match(/(?:日本国憲法|憲法|民法|行政法|商法)?第?\d+条(?:第?\d+項)?(?:第?\d+号)?/g);
    if (lawMatches) {
      sections.relatedLaws = Array.from(new Set(lawMatches));
    }

    // Extract case names (e.g., XX判決, XX事件)
    const caseMatches = text.match(/[^\s、。]+(?:判決|事件|判例)/g);
    if (caseMatches) {
      sections.cases = Array.from(new Set(caseMatches));
    }

    // Try to extract correct/incorrect reasons
    const correctMatch = text.match(/(?:正解|正しい|適切)(?:は|の理由|な理由)(?:は|：|:)?([^。]+。)/);
    if (correctMatch) {
      sections.correctReason = correctMatch[1];
    }

    return sections;
  };

  const parsed = parseExplanation(explanation);

  return (
    <Card className="border-none shadow-lg bg-white/95 dark:bg-black/50 backdrop-blur-sm">
      <CardContent className="p-6 space-y-4">
        {/* Header */}
        <div className="flex items-center gap-3 pb-3 border-b border-border/50">
          <div className={`h-10 w-10 rounded-full flex items-center justify-center ${isCorrect ? "bg-primary/10 text-primary" : "bg-destructive/10 text-destructive"}`}>
            {isCorrect ? <CheckCircle2 className="h-6 w-6" /> : <XCircle className="h-6 w-6" />}
          </div>
          <div>
            <h3 className={`text-xl font-bold ${isCorrect ? "text-primary" : "text-destructive"}`}>
              {isCorrect ? "正解です!" : "不正解"}
            </h3>
            <p className="text-sm text-muted-foreground">
              {isCorrect ? "よく理解できています" : "解説を読んで理解を深めましょう"}
            </p>
          </div>
        </div>

        {/* Tags */}
        {tags && tags.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {tags.map((tag, index) => (
              <Badge key={index} variant="secondary" className="text-xs">
                {tag}
              </Badge>
            ))}
          </div>
        )}

        {/* Main Explanation */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <BookOpen className="h-4 w-4 text-primary" />
            解説
          </div>
          <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap pl-6">
            {parsed.main}
          </p>
        </div>

        {/* Related Laws */}
        {parsed.relatedLaws.length > 0 && (
          <div className="p-4 bg-primary/5 rounded-lg border border-primary/10">
            <div className="flex items-center gap-2 text-sm font-semibold text-primary mb-2">
              <Scale className="h-4 w-4" />
              関連条文
            </div>
            <div className="flex flex-wrap gap-2">
              {parsed.relatedLaws.map((law, index) => (
                <Badge key={index} variant="outline" className="text-xs border-primary/20 text-primary">
                  {law}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {/* Related Cases */}
        {parsed.cases.length > 0 && (
          <div className="p-4 bg-secondary/30 rounded-lg border border-border/50">
            <div className="flex items-center gap-2 text-sm font-semibold text-foreground mb-2">
              <FileText className="h-4 w-4 text-muted-foreground" />
              関連判例
            </div>
            <div className="space-y-1">
              {parsed.cases.map((caseName, index) => (
                <div key={index} className="text-sm text-muted-foreground">
                  • {caseName}
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

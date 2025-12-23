import { describe, expect, it, vi } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

// Mock the LLM module
vi.mock("./_core/llm", () => ({
  invokeLLM: vi.fn(async () => ({
    choices: [
      {
        message: {
          content: "これはテスト用のAI解説です。選択肢1が間違っている理由は〜です。正解は選択肢2で、その根拠は〜です。",
        },
      },
    ],
  })),
}));

function createTestContext(): TrpcContext {
  const ctx: TrpcContext = {
    user: undefined,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };

  return ctx;
}

describe("ai.generateExplanation", () => {
  it("should generate AI explanation for incorrect answer", async () => {
    const ctx = createTestContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.ai.generateExplanation({
      question: "行政法の基本原則として正しいものはどれか。",
      options: [
        "行政の自由裁量は無制限である",
        "法律による行政の原理が適用される",
        "行政は法律に拘束されない",
        "行政処分は司法審査の対象外である",
      ],
      correctOptionIndex: 1,
      selectedOptionIndex: 0,
      category: "行政法",
    });

    expect(result.success).toBe(true);
    expect(result.explanation).toBeDefined();
    expect(typeof result.explanation).toBe("string");
    expect(result.explanation.length).toBeGreaterThan(0);
  });

  it("should handle empty question gracefully", async () => {
    const ctx = createTestContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.ai.generateExplanation({
      question: "",
      options: ["選択肢1", "選択肢2"],
      correctOptionIndex: 0,
      selectedOptionIndex: 1,
      category: "テスト",
    });

    expect(result.success).toBe(true);
    expect(result.explanation).toBeDefined();
  });

  it("should work with different categories", async () => {
    const ctx = createTestContext();
    const caller = appRouter.createCaller(ctx);

    const categories = ["憲法", "民法", "行政法"];

    for (const category of categories) {
      const result = await caller.ai.generateExplanation({
        question: `${category}に関する問題`,
        options: ["選択肢A", "選択肢B", "選択肢C"],
        correctOptionIndex: 1,
        selectedOptionIndex: 0,
        category,
      });

      expect(result.success).toBe(true);
      expect(result.explanation).toBeDefined();
    }
  });
});

import { COOKIE_NAME } from "@shared/const";
import { z } from "zod";
import { getSessionCookieOptions } from "./_core/cookies";
import { invokeLLM } from "./_core/llm";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";

export const appRouter = router({
    // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // AI Explanation API
  ai: router({
    generateExplanation: publicProcedure
      .input(z.object({
        question: z.string(),
        options: z.array(z.string()),
        correctOptionIndex: z.number(),
        selectedOptionIndex: z.number(),
        category: z.string(),
      }))
      .mutation(async ({ input }) => {
        const { question, options, correctOptionIndex, selectedOptionIndex, category } = input;

        const prompt = `
あなたは行政書士試験のプロフェッショナル講師です。
以下の問題について、学習者が間違った選択肢を選んでしまいました。
なぜその選択肢が間違いなのか、そして正解の選択肢がなぜ正しいのかを、
初学者にもわかりやすく、優しく解説してください。

【問題】
${question}

【選択肢】
${options.map((opt, i) => `${i + 1}. ${opt}`).join("\n")}

【正解】
${options[correctOptionIndex]}

【学習者の回答】
${options[selectedOptionIndex]}

【解説の構成】
1. 学習者の回答がなぜ間違いなのか（簡潔に）
2. 正解の根拠（条文や判例があれば引用して）
3. 覚え方のコツやポイント（あれば）

口調は「〜ですね」「〜しましょう」といった、丁寧で励ますようなトーンでお願いします。
`;

        try {
          const response = await invokeLLM({
            messages: [
              { role: "system", content: "あなたは親切で知識豊富な行政書士試験の講師です。" },
              { role: "user", content: prompt }
            ],
          });

          const explanation = response.choices[0]?.message?.content || "解説の生成に失敗しました。";
          
          return {
            explanation,
            success: true,
          };
        } catch (error) {
          console.error("[AI] 解説生成エラー:", error);
          throw new Error("解説の生成に失敗しました。しばらくしてから再度お試しください。");
        }
      }),
  }),

  // TODO: add feature routers here, e.g.
  // todo: router({
  //   list: protectedProcedure.query(({ ctx }) =>
  //     db.getUserTodos(ctx.user.id)
  //   ),
  // }),
});

export type AppRouter = typeof appRouter;

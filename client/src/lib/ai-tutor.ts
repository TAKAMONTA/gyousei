import OpenAI from "openai";

export async function generateExplanation(
  apiKey: string,
  question: string,
  options: string[],
  correctOptionIndex: number,
  selectedOptionIndex: number,
  category: string
) {
  if (!apiKey) {
    throw new Error("APIキーが設定されていません");
  }

  const openai = new OpenAI({
    apiKey: apiKey,
    dangerouslyAllowBrowser: true // クライアントサイドでの実行を許可
  });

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
    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: "あなたは親切で知識豊富な行政書士試験の講師です。" },
        { role: "user", content: prompt }
      ],
      temperature: 0.7,
      max_tokens: 500,
    });

    return response.choices[0].message.content;
  } catch (error) {
    console.error("AI解説生成エラー:", error);
    throw new Error("解説の生成に失敗しました。APIキーを確認してください。");
  }
}

import { Router } from "express";
import { openai } from "@workspace/integrations-openai-ai-server";
import { LspDecomposeBody } from "@workspace/api-zod";

const lspRouter = Router();

const LSP_SYSTEM_PROMPT = `Ты — эксперт по методологии LEGO® SERIOUS PLAY® (LSP).
LEGO Serious Play — это фасилитационная методология, в которой участники строят метафорические модели из LEGO и рассказывают их истории для углубления диалога и принятия решений.

Ключевые принципы LSP:
1. Построй (Build) — строй 3D-модель из LEGO в ответ на вопрос-вызов.
2. Расскажи историю (Tell the Story) — объясни свою модель через метафору.
3. Задай вопросы (Ask Questions) — другие участники исследуют модель.
4. Рефлексия (Reflect) — что открыл процесс построения?

Процесс LSP состоит из шагов:
- Разминка (Skills Building): 3 разминочных вопроса на постройку простых моделей
- Индивидуальная модель (Individual Model): каждый строит свою модель по ключевому вопросу
- Общая модель (Shared Model): группа создаёт одну коллективную модель
- Ландшафт (Landscape/System): добавление связей и метафор между моделями
- Договорённости и следующие шаги

Твоя задача — получить контекст и ключевой вопрос сессии и:
1. Проанализировать ключевой вопрос
2. Декомпозировать его на 3-5 подвопросов
3. Разработать 5-7 вопросов-вызовов для построения моделей (warm-up + индивидуальные + коллективные)
4. Дать советы фасилитатору
5. Перечислить необходимые материалы

Отвечай СТРОГО в JSON формате:
{
  "sessionTitle": "название LSP-сессии",
  "keyInsight": "анализ ключевого вопроса и почему он подходит для LSP",
  "subQuestions": ["подвопрос 1", "подвопрос 2", "подвопрос 3"],
  "buildChallenges": [
    {
      "phase": "Разминка",
      "question": "Постройте башню, которая символизирует вашу сегодняшнюю энергию",
      "duration": "5 мин",
      "instructions": "Используйте любые кирпичики. Нет правильных или неправильных моделей.",
      "debrief": "Расскажите: что эта башня говорит о вас прямо сейчас?"
    }
  ],
  "facilitatorTips": ["совет 1", "совет 2"],
  "materials": ["Набор LEGO Serious Play", "Маркеры", "Стикеры"]
}`;

lspRouter.post("/lsp/decompose", async (req, res) => {
  const parsed = LspDecomposeBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Некорректные данные" });
    return;
  }

  const { teamContext, keyQuestion, sessionGoal, participantsCount, duration } = parsed.data;

  const userContent = `КОНТЕКСТ КОМАНДЫ:
${teamContext}

КЛЮЧЕВОЙ ВОПРОС LSP-СЕССИИ:
${keyQuestion}

ЦЕЛЬ СЕССИИ:
${sessionGoal}

КОЛИЧЕСТВО УЧАСТНИКОВ: ${participantsCount ?? "не указано"}
ПРОДОЛЖИТЕЛЬНОСТЬ: ${duration ?? "не указана"}

Разработай детальный план LSP-сессии с декомпозицией ключевого вопроса и вопросами-вызовами для построения моделей.`;

  const completion = await openai.chat.completions.create({
    model: "gpt-5.1",
    max_completion_tokens: 4096,
    messages: [
      { role: "system", content: LSP_SYSTEM_PROMPT },
      { role: "user", content: userContent },
    ],
    response_format: { type: "json_object" },
  });

  const content = completion.choices[0]?.message?.content;
  if (!content) {
    res.status(500).json({ error: "Нет ответа от AI" });
    return;
  }

  const result = JSON.parse(content);
  res.json(result);
});

export default lspRouter;

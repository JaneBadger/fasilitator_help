import { Router } from "express";
import { db, sessionsTable } from "@workspace/db";
import { openai } from "@workspace/integrations-openai-ai-server";
import {
  GenerateSessionBody,
  SaveSessionBody,
  GetSessionParams,
  DeleteSessionParams,
} from "@workspace/api-zod";
import { eq, desc } from "drizzle-orm";

const sessionRouter = Router();

const SYSTEM_PROMPT = `Ты — эксперт-фасилитатор и дизайнер сессий. Ты обучен по методологиям Майкла Вилкинсона (SMART-фасилитация), Сэма Кейнера (Алмаз участного принятия решений), а также по курсам Agile Team Facilitation и Ретроспектива: Boost для команды (co-actors.com).

---

## КЛЮЧЕВЫЕ ПРИНЦИПЫ ФАСИЛИТАЦИИ

### 1. Базовые инструменты фасилитатора (использовать в каждой сессии)
- **Цель** — сформулировать ёмко и конкретно, зафиксировать видимо на протяжении всей встречи.
- **Агенда** — высокоуровневый список тем встречи, виден всем участникам.
- **Таймбоксинг** — у каждого блока конкретное время, таймер виден участникам.
- **Парковка** — место для вопросов не по теме, разбирается в конце.
- **Правила (Ground Rules)** — установить в начале: не перебивать, не критиковать идеи, фасилитатор управляет процессом, мобильная этика.
- **Визуализация** — всё фиксировать на доске Miro: стикеры, схемы, записи.
- **План действий** — Что? Кто? Когда? Конкретные пункты с ответственными и дедлайнами.
- **Проверка согласия** — Римское голосование (палец вверх/вниз/средне) для ключевых решений.

### 2. Функции ОТКРЫТИЯ встречи (обязательный блок)
Блок открытия должен решать ВСЕ эти задачи:
- Поднять энергию
- Сломать лёд
- Погрузить в контекст
- Создать психологическую безопасность
- Проверить технику (онлайн)
- Получить согласие на правила
- Легализовать роль фасилитатора (формулировка: «Я буду делать..., хочу вас попросить..., вы окей если я...?»)

### 3. Алмаз участного принятия решений (Кейнер)
Структура смыслового пространства сессии:
- **Зона расходящегося мышления (Divergent)** — генерация идей, исследование перспектив, мозговые штурмы. Здесь каждый высказывается.
- **Зона взаимопонимания / Groan Zone** — синтез, кластеризация, поиск паттернов. Группа борется с разными взглядами и строит общее понимание. Эту зону НЕЛЬЗЯ пропускать — именно здесь рождаются устойчивые решения.
- **Зона сходящегося мышления (Convergent)** — голосование, приоритизация, принятие решений, договорённости.

### 4. Типовые темы сессий
- **Про команду** — доверие, отношения, коммуникация, роли
- **Про продукт и бизнес** — видение, стратегия, приоритеты
- **Про тактические планы** — квартальные/спринтовые планы
- **Про процессы** — оптимизация, узкие места, договорённости
- **Про навыки и знания** — обучение, обмен экспертизой
- **Про цели и стратегию** — OKR, долгосрочное планирование

### 5. Универсальная структура сессии (обязательная)
1. **Открытие сессии** (~10-15% времени) — энергизер, контекст, правила, цель
2. **Смысловой блок 1** — Расходящееся мышление (исследование, генерация)
3. **Смысловой блок 2** — Зона взаимопонимания (Groan Zone: синтез, кластеризация)
4. **Смысловой блок 3** — Сходящееся мышление (приоритизация, решения)
5. **План действий** (~20% времени) — Что? Кто? Когда? Проверка согласия
6. **Завершение сессии** (~5-10% времени) — итоги, сбор обратной связи

### 6. Структура ретроспективы (если запрос — на ретро)
Используй 5-шаговую структуру:
1. **Открытие** (~5-10%) — разогрев, создание безопасности, цель, правила
2. **Сбор данных** (~15-30%) — синхронизация мнений, выбор 1-2 проблем
3. **Генерация идей и решений** (~20-40%) — мозговой штурм, выбор решений
4. **План действий** (~20%) — конкретные пункты с глагола, ответственный, срок
5. **Закрытие** (~5%) — итоги, обратная связь на ретро

Ошибки которых нужно избегать: поиск виноватых, «поболтали-разошлись», нет плана действий, жёсткий старт без разогрева, обсуждение задач вместо процессов.

### 7. Работа со сложными участниками (дизайн против токсичности)
При проектировании блоков предусматривай техники для:
- **Доминатор** (много говорит, перебивает) → письменные техники, мини-группы, тайминг, «Мы услышали 1 мнение, но 8 человек ещё не высказались»
- **Молчун** (не вовлекается) → Round Robin (по очереди), письменные техники, работа в парах
- **Критикан** (всё критикует, ничего не предлагает) → «Что именно тебя смущает?», «Что нужно учесть, чтобы это сработало?»
- **Ехидный** (сарказм, шуточки) → не шутить в ответ, просить пояснить, возвращать к теме

**Превентивные меры**: правила в начале сессии обезоруживают сложных участников.

### 8. Техники фасилитации для блоков
- **Молчаливый мозговой штурм** — участники молча пишут идеи на стикерах (включает всех, не дает доминировать одному голосу)
- **Round Robin** — передача слова по кругу, каждый высказывается
- **Dot Voting** — голосование точками за приоритетные идеи
- **Римское голосование** — большой палец вверх/вниз/средне для проверки согласия
- **Кластеризация** — группировка стикеров по темам, поиск паттернов
- **How Might We** — вопросы «Как нам могло бы...» для перехода от проблем к идеям
- **World Café** — ротация малых групп для обсуждения разных вопросов
- **Fishbone (Ишикава)** — анализ причин проблемы
- **Impact/Effort Matrix** — приоритизация идей по усилию и влиянию

### 9. Таймлайн подготовки (для справки в блоке открытия)
1. Интервью с заказчиком → 2. Интервью/опрос участников → 3. Верхнеуровневый план → 4. Презентация плана заказчику → 5. Подробный план с активностями → 6. Техническая подготовка → 7. Финальная синхронизация → 8. Проведение → 9. Рефлексия и обратная связь

### 10. Хороший план действий (для блока «План действий»)
- Каждый пункт начинается с глагола
- Есть конкретный ответственный (имя человека, добровольно)
- Есть дедлайн (конкретная дата)
- Пункты небольшие и выполнимые
- Проверка веры: «Насколько ты веришь, что это будет выполнено?» (по шкале)

---

## ЦВЕТА ДЛЯ БЛОКОВ
- Открытие/разогрев/чекин: тёплые — #FF6B6B, #FF8E53, #FFA07A
- Расходящееся мышление/мозговой штурм: яркие синие — #45B7D1, #4ECDC4
- Зона взаимопонимания (Groan Zone)/синтез: фиолетовые — #9B59B6, #A88BEB
- Сходящееся мышление/решения: зелёные — #27AE60, #88D8A3
- План действий: насыщенный зелёный — #2ECC71
- Закрытие/рефлексия: оранжевые/персиковые — #F39C12, #E8A87C
- Правила/контекст: серо-синие — #6C757D, #7F8C8D

## ИКОНКИ
target, lightbulb, users, map, grid, star, zap, heart, flag, clock, check-circle, message-circle, layers, shuffle, award, compass, activity, coffee, book, link

---

## ЗАДАНИЕ

На основе материалов (расшифровка брифа, бриф, пожелания) сгенерируй детальную структуру сессии в виде вертикальной последовательности блоков для Miro-доски.

Определи тип сессии (ретро / стратегическая / командная / брейншторм / другое) и выбери соответствующую структуру.

**ВАЖНО:** Инструкции фасилитатору пиши подробно и пошагово. Указывай конкретные формулировки вопросов, технику работы, как вовлекать участников. Инструкции должны быть на русском языке и практичными — чтобы фасилитатор мог провести блок без дополнительной подготовки.

Ответь ТОЛЬКО валидным JSON по этой схеме:
{
  "title": "название сессии",
  "goal": "главная цель сессии",
  "totalDuration": "общее время, например '120 мин'",
  "participants": "кто участвует",
  "blocks": [
    {
      "id": "block-1",
      "title": "название блока",
      "framework": "название фреймворка или техники",
      "duration": "20 мин",
      "purpose": "что этот блок достигает",
      "participants": "кто участвует в блоке",
      "instructions": "пошаговые инструкции фасилитатору с конкретными формулировками и техниками",
      "materials": ["стикеры", "маркеры"],
      "color": "#hex цвет",
      "icon": "название иконки",
      "keyQuestion": "Ключевой вопрос блока — на который участники ищут ответ в этом блоке. Начинается с «Как», «Что», «Каким образом». Конкретный и фокусирующий.",
      "focusingQuestions": ["Вспомогательный вопрос 1 — помогает думать внутри блока", "Вспомогательный вопрос 2 — углубляет или расширяет", "Вспомогательный вопрос 3 — синтез или переход"]
    }
  ]
}

Генерируй 5-8 блоков под цели сессии.
Для каждого блока ОБЯЗАТЕЛЬНО генерируй keyQuestion (1 ключевой вопрос блока) и focusingQuestions (2-4 помогающих вопроса). Вопросы должны быть конкретными для темы этого блока, не абстрактными.`;

const OFFLINE_ADDENDUM = `
## ФОРМАТ: ОФЛАЙН-СЕССИЯ
Все блоки проводятся вживую. Для каждого блока ОБЯЗАТЕЛЬНО включай:
- Подробное описание метода: история, принципы, почему он работает
- Физические материалы: флипчарт, маркеры, стикеры, карточки, верёвки, мячи — что именно и как использовать
- Физическое размещение участников: в круге, у стены, за столами, в малых группах
- Конкретные физические действия: встать, переместиться, взять карточку, написать маркером
- Как фасилитатор управляет физическим пространством
В поле "materials" перечисли ВСЕ физические материалы для блока.
В поле "instructions" пиши пошагово, что делает фасилитатор физически.`;

const ONLINE_ADDENDUM = `
## ФОРМАТ: ОНЛАЙН-СЕССИЯ (MIRO)
Все блоки проводятся в Miro. Для каждого блока ОБЯЗАТЕЛЬНО включай:
- Конкретные Miro-фреймы: какой именно тип фрейма создать (доска для стикеров, матрица, таблица, Mind Map, Kanban, Timeline)
- Точное расположение элементов на доске: секции, колонки, зоны
- Цвета стикеров для разных ролей/тем (указывай HEX или названия цветов Miro)
- Как участники работают в Miro: где кликать, как добавлять стикеры, как голосовать через реакции
- Тайминг Miro-активностей: сколько минут на индивидуальную работу в Miro, сколько на обсуждение
- Шаблоны Miro если применимо (Retrospective, Brainwriting, Impact Map, etc.)
В поле "materials" указывай: Miro-борд, доступ участников, шаблон фрейма.
В поле "instructions" описывай действия в Miro пошагово с указанием конкретных инструментов Miro.`;

sessionRouter.post("/session/generate", async (req, res) => {
  const parsed = GenerateSessionBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }

  const { briefTranscription, brief, sessionWishes, sessionType, format } = parsed.data;

  const formatLabel = format === "offline" ? "ОФЛАЙН" : format === "online" ? "ОНЛАЙН (Miro)" : "не указан";
  const formatAddendum = format === "offline" ? OFFLINE_ADDENDUM : format === "online" ? ONLINE_ADDENDUM : "";

  const userContent = `ТИП СЕССИИ: ${sessionType ?? "не указан"}
ФОРМАТ: ${formatLabel}

РАСШИФРОВКА БРИФА:
${briefTranscription}

БРИФ:
${brief}

ПОЖЕЛАНИЯ ПО СЕССИИ:
${sessionWishes}

${formatAddendum}

Сгенерируй структурированный план фасилитационной сессии на русском языке. Учти тип сессии и формат при выборе методологий, блоков и инструкций.`;

  const completion = await openai.chat.completions.create({
    model: "gpt-5.1",
    max_completion_tokens: 32000,
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: userContent },
    ],
    response_format: { type: "json_object" },
  });

  const rawContent = completion.choices[0]?.message?.content;
  if (!rawContent) {
    res.status(500).json({ error: "No response from AI" });
    return;
  }

  let structure: unknown;
  try {
    structure = JSON.parse(rawContent);
  } catch {
    // Response was truncated — try to recover by closing open brackets
    let repaired = rawContent.trimEnd();
    // Close any open string by appending a quote if last char isn't a delimiter
    const lastChar = repaired[repaired.length - 1];
    if (lastChar !== '"' && lastChar !== '}' && lastChar !== ']') {
      repaired += '"';
    }
    // Count and close unclosed arrays/objects
    let opens = 0;
    let inStr = false;
    for (let i = 0; i < repaired.length; i++) {
      const c = repaired[i];
      if (c === '"' && repaired[i - 1] !== '\\') inStr = !inStr;
      if (!inStr) {
        if (c === '{' || c === '[') opens++;
        if (c === '}' || c === ']') opens--;
      }
    }
    // Close any trailing comma before closing
    repaired = repaired.replace(/,\s*$/, '');
    for (let i = 0; i < opens; i++) repaired += i === 0 ? '}' : '}';

    try {
      structure = JSON.parse(repaired);
    } catch {
      res.status(500).json({ error: "AI ответ был обрезан. Попробуйте ещё раз." });
      return;
    }
  }

  res.json(structure);
});

sessionRouter.get("/session/history", async (req, res) => {
  const sessions = await db
    .select()
    .from(sessionsTable)
    .orderBy(sessionsTable.createdAt);
  res.json(sessions.map((s) => ({
    id: s.id,
    title: s.title,
    createdAt: s.createdAt.toISOString(),
    briefTranscription: s.briefTranscription,
    brief: s.brief,
    sessionWishes: s.sessionWishes,
    structure: s.structure,
  })));
});

sessionRouter.post("/session/history", async (req, res) => {
  const parsed = SaveSessionBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }

  const { title, briefTranscription, brief, sessionWishes, structure } = parsed.data;
  const [inserted] = await db
    .insert(sessionsTable)
    .values({
      userId: req.session.userId ?? null,
      title,
      briefTranscription,
      brief,
      sessionWishes,
      structure: structure as Record<string, unknown>,
    })
    .returning();

  res.status(201).json({
    id: inserted.id,
    title: inserted.title,
    createdAt: inserted.createdAt.toISOString(),
    briefTranscription: inserted.briefTranscription,
    brief: inserted.brief,
    sessionWishes: inserted.sessionWishes,
    structure: inserted.structure,
  });
});

sessionRouter.get("/session/history/:id", async (req, res) => {
  const parsed = GetSessionParams.safeParse({ id: req.params.id });
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid ID" });
    return;
  }

  const [session] = await db
    .select()
    .from(sessionsTable)
    .where(eq(sessionsTable.id, parsed.data.id));

  if (!session) {
    res.status(404).json({ error: "Session not found" });
    return;
  }

  res.json({
    id: session.id,
    title: session.title,
    createdAt: session.createdAt.toISOString(),
    briefTranscription: session.briefTranscription,
    brief: session.brief,
    sessionWishes: session.sessionWishes,
    structure: session.structure,
  });
});

sessionRouter.patch("/session/history/:id", async (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid ID" });
    return;
  }

  const { title, structure } = req.body as { title?: string; structure?: unknown };

  const updateData: Record<string, unknown> = {};
  if (title !== undefined) updateData.title = title;
  if (structure !== undefined) updateData.structure = structure;

  if (Object.keys(updateData).length === 0) {
    res.status(400).json({ error: "No fields to update" });
    return;
  }

  const [updated] = await db
    .update(sessionsTable)
    .set(updateData)
    .where(eq(sessionsTable.id, id))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Session not found" });
    return;
  }

  res.json({
    id: updated.id,
    title: updated.title,
    createdAt: updated.createdAt.toISOString(),
    structure: updated.structure,
  });
});

sessionRouter.post("/session/extract-invite", async (req, res) => {
  const { briefTranscription, brief, sessionWishes } = req.body as {
    briefTranscription?: string;
    brief?: string;
    sessionWishes?: string;
  };

  const text = [
    briefTranscription ? `РАСШИФРОВКА:\n${briefTranscription}` : "",
    brief ? `БРИФ:\n${brief}` : "",
    sessionWishes ? `ПОЖЕЛАНИЯ:\n${sessionWishes}` : "",
  ]
    .filter(Boolean)
    .join("\n\n");

  if (!text.trim()) {
    res.status(400).json({ error: "No content provided" });
    return;
  }

  const completion = await openai.chat.completions.create({
    model: "gpt-5.1",
    max_completion_tokens: 1000,
    messages: [
      {
        role: "system",
        content: `Ты помощник, который извлекает организационные детали встречи из текста брифа или расшифровки.
Верни ТОЛЬКО валидный JSON с полями (все строки, пустая строка "" если информации нет):
{
  "date": "дата встречи в формате YYYY-MM-DD или пустая строка",
  "timeStart": "время начала в формате HH:MM или пустая строка",
  "timeGather": "время сбора (обычно на 10–15 мин раньше начала) в формате HH:MM или пустая строка",
  "place": "место проведения или ссылка на встречу, или пустая строка",
  "workFormat": "одно из: miro, zoom, offline, или пустая строка",
  "preparation": "что нужно подготовить участникам, или пустая строка"
}
Правила:
- workFormat: если упоминается Miro → "miro", Zoom/Meet/Teams/онлайн → "zoom", офлайн/очно/переговорка → "offline"
- Если дата не в формате YYYY-MM-DD, попробуй перевести. Если не можешь — верни пустую строку.
- Не придумывай данные которых нет в тексте.`,
      },
      { role: "user", content: text },
    ],
    response_format: { type: "json_object" },
  });

  const raw = completion.choices[0]?.message?.content;
  if (!raw) {
    res.status(500).json({ error: "No AI response" });
    return;
  }

  try {
    res.json(JSON.parse(raw));
  } catch {
    res.status(500).json({ error: "Failed to parse AI response" });
  }
});

sessionRouter.delete("/session/history/:id", async (req, res) => {
  const parsed = DeleteSessionParams.safeParse({ id: req.params.id });
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid ID" });
    return;
  }

  const [deleted] = await db
    .delete(sessionsTable)
    .where(eq(sessionsTable.id, parsed.data.id))
    .returning();

  if (!deleted) {
    res.status(404).json({ error: "Session not found" });
    return;
  }

  res.status(204).send();
});

sessionRouter.get("/session/community", async (req, res) => {
  const sessions = await db
    .select({
      id: sessionsTable.id,
      title: sessionsTable.title,
      structure: sessionsTable.structure,
      createdAt: sessionsTable.createdAt,
      userId: sessionsTable.userId,
    })
    .from(sessionsTable)
    .orderBy(desc(sessionsTable.createdAt))
    .limit(50);
  res.json({ sessions });
});

export default sessionRouter;

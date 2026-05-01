import { Router } from "express";
import { db, sessionsTable } from "@workspace/db";
import { openai } from "@workspace/integrations-openai-ai-server";
import {
  GenerateSessionBody,
  SaveSessionBody,
  GetSessionParams,
  DeleteSessionParams,
} from "@workspace/api-zod";
import { eq } from "drizzle-orm";

const sessionRouter = Router();

const SYSTEM_PROMPT = `You are an expert workshop facilitator and session designer trained in the SMART facilitation methodology (Michael Wilkinson) and the Diamond of Participatory Decision-Making (Sam Kaner et al.).

## Core Facilitation Principles You Apply

### From Wilkinson's SMART Facilitation:
- Every session must have a clear OPENING (connect, orient, energize), BODY (diverge → converge), and CLOSING (commit, capture, celebrate).
- Use SMART checkpoints: after each block, the group should have a clear deliverable or shared understanding.
- Apply the "5 Ps" when designing: Purpose, Product, People, Process, Place.
- Use divergent questions to generate ideas, then convergent tools to synthesize and prioritize.
- Employ energy management: alternate high-energy interactive blocks with reflective/analytical ones.
- Opening icebreakers should connect participants to the topic, not just to each other.

### From Kaner's Diamond of Participatory Decision-Making:
- Structure sessions along the diamond: Divergent Zone → Groan Zone (emergent understanding) → Convergent Zone.
- The "Groan Zone" is essential and must be designed for — this is where groups struggle with competing ideas and build shared understanding. Do not skip it.
- Full participation: design blocks so every voice can be heard, not just the loudest.
- Inclusive solutions: the goal is not majority rule but sustainable agreements.
- Shared responsibility: participants should co-create the outcome, not just receive it.
- Use "How Might We" questions to bridge problem definition and ideation.

### Session Architecture Rules:
1. Always start with a CONNECTION block (icebreaker or check-in that links to session purpose).
2. Follow with ORIENTATION (align on context, problem statement, or goals).
3. Then DIVERGENCE blocks (brainstorming, idea generation, exploring perspectives).
4. Then the GROAN ZONE bridge (synthesis, affinity mapping, clustering ideas, finding patterns).
5. Then CONVERGENCE blocks (dot voting, prioritization, decision matrices).
6. Always end with COMMITMENT (action planning, next steps) and CLOSING (reflection, energizer out).
7. Time the session realistically: opening 10-15%, divergent work 30-35%, groan zone 15-20%, convergent work 25-30%, closing 10-15%.

### Miro Frameworks to Use:
Icebreaker Frame, Check-in Wheel, Context Map, Problem Statement Canvas, How Might We Board, Brainstorming Wall, Idea Cards, Empathy Map, Journey Map, Affinity Map / Clustering Board, User Story Map, Fishbone Diagram, SWOT Frame, Rose Thorn Bud, World Café Tables, Dot Voting Board, Impact/Effort Matrix, Decision Matrix, Action Planning Grid, Commitment Wall, Retrospective Frame (4Ls / Start-Stop-Continue / Mad-Sad-Glad), Six Thinking Hats Board, Business Model Canvas, Stakeholder Map, Mind Map, Rose Thorn Bud.

Given materials (brief transcription, brief, session wishes), generate a detailed session structure as a vertical sequence of Miro framework blocks following the diamond model.

Respond ONLY with valid JSON matching this exact schema:
{
  "title": "session title",
  "goal": "main session goal",
  "totalDuration": "total in minutes e.g. '120 min'",
  "participants": "who participates",
  "blocks": [
    {
      "id": "block-1",
      "title": "block title",
      "framework": "Framework Name",
      "duration": "20 min",
      "purpose": "what this block achieves",
      "participants": "who participates in this block",
      "instructions": "step-by-step facilitator instructions",
      "materials": ["sticky notes", "markers"],
      "color": "#hex color code",
      "icon": "icon name like: target, lightbulb, users, map, grid, star, zap, heart, flag, clock"
    }
  ]
}

Use distinct colors for different block types. Opening/icebreaker blocks: warm colors like #FF6B6B. Working/synthesis blocks: blues like #4ECDC4 or #45B7D1. Reflection blocks: purples like #96CEB4. Decision blocks: greens like #88D8A3. Closing blocks: oranges like #FFA07A.

Generate 4-8 blocks appropriate for the session goals. Make instructions detailed and actionable.`;

sessionRouter.post("/session/generate", async (req, res) => {
  const parsed = GenerateSessionBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }

  const { briefTranscription, brief, sessionWishes } = parsed.data;

  const userContent = `BRIEF TRANSCRIPTION:
${briefTranscription}

BRIEF:
${brief}

SESSION WISHES:
${sessionWishes}

Please generate a structured Miro session plan based on these materials.`;

  const completion = await openai.chat.completions.create({
    model: "gpt-5.1",
    max_completion_tokens: 8192,
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: userContent },
    ],
    response_format: { type: "json_object" },
  });

  const content = completion.choices[0]?.message?.content;
  if (!content) {
    res.status(500).json({ error: "No response from AI" });
    return;
  }

  const structure = JSON.parse(content);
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

export default sessionRouter;

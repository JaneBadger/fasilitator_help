import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Accordion, AccordionContent, AccordionItem, AccordionTrigger,
} from "@/components/ui/accordion";
import { useToast } from "@/hooks/use-toast";
import { useLspDecompose } from "@workspace/api-client-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import {
  Search, Clock, Users, ChevronRight, ChevronDown, ChevronUp, Zap,
  BookOpen, Lightbulb, Blocks, Sparkles, CheckCircle2, Loader2,
  Target, ListOrdered, Eye,
} from "lucide-react";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

/* ─── TYPES ─────────────────────────────────────────────── */
interface Method {
  id: string; title: string; category: string; duration: string;
  groupSize: string; difficulty: "easy" | "medium" | "hard";
  description: string; purpose: string; steps: string[];
  materials: string[]; tips: string[]; source?: string; tags: string[];
}
interface ScenarioBlock { title: string; framework: string; duration: string; purpose: string; instructions?: string; }
interface Scenario {
  id: string; title: string; category: string; totalDuration: string;
  groupSize: string; description: string; goal: string;
  blocks: ScenarioBlock[]; tags: string[];
}
interface LspResult {
  sessionTitle: string; keyInsight: string; subQuestions: string[];
  buildChallenges: Array<{ phase: string; question: string; duration: string; instructions: string; debrief: string }>;
  facilitatorTips: string[]; materials: string[];
}

/* ─── METHODS CONTENT ───────────────────────────────────── */
const DIFFICULTY_LABEL: Record<string, string> = { easy: "Простой", medium: "Средний", hard: "Сложный" };
const DIFFICULTY_COLOR: Record<string, string> = {
  easy: "bg-green-100 text-green-800", medium: "bg-yellow-100 text-yellow-800", hard: "bg-red-100 text-red-800",
};
const METHOD_CATEGORY_COLORS: Record<string, string> = {
  "Открытие и разогрев": "bg-orange-50 border-orange-200",
  "Генерация идей": "bg-purple-50 border-purple-200",
  "Креативные методы": "bg-violet-50 border-violet-200",
  "Анализ и исследование": "bg-blue-50 border-blue-200",
  "Синтез и кластеризация": "bg-teal-50 border-teal-200",
  "Приоритизация": "bg-emerald-50 border-emerald-200",
  "Принятие решений": "bg-indigo-50 border-indigo-200",
  "Групповые диалоги": "bg-pink-50 border-pink-200",
  "Планирование действий": "bg-green-50 border-green-200",
  "Ретроспективы": "bg-red-50 border-red-200",
  "Командное развитие": "bg-amber-50 border-amber-200",
  "Закрытие": "bg-slate-50 border-slate-200",
};

function MethodCard({ method, category }: { method: Method; category: string }) {
  const colorClass = METHOD_CATEGORY_COLORS[category] ?? "bg-slate-50 border-slate-200";
  return (
    <Card className={`border ${colorClass}`}>
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-base">{method.title}</CardTitle>
          <span className={`text-xs px-2 py-0.5 rounded-full font-medium shrink-0 ${DIFFICULTY_COLOR[method.difficulty]}`}>
            {DIFFICULTY_LABEL[method.difficulty]}
          </span>
        </div>
        <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1">
          <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{method.duration}</span>
          <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5" />{method.groupSize}</span>
        </div>
        <p className="text-sm text-foreground/80 mt-2">{method.description}</p>
      </CardHeader>
      <CardContent className="pt-0">
        <Accordion type="single" collapsible>
          <AccordionItem value="details" className="border-none">
            <AccordionTrigger className="text-sm py-2 hover:no-underline text-primary">
              <span className="flex items-center gap-1"><ChevronRight className="w-3.5 h-3.5" />Подробнее</span>
            </AccordionTrigger>
            <AccordionContent className="space-y-3 pt-1">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-1">Цель</p>
                <p className="text-sm">{method.purpose}</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-1">Шаги</p>
                <ol className="text-sm space-y-1 list-decimal list-inside">
                  {method.steps.map((step, i) => <li key={i}>{step}</li>)}
                </ol>
              </div>
              {method.materials.length > 0 && (
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-1">Материалы</p>
                  <ul className="text-sm space-y-0.5">
                    {method.materials.map((mat, i) => (
                      <li key={i} className="flex items-start gap-1.5"><span className="text-muted-foreground mt-0.5">•</span>{mat}</li>
                    ))}
                  </ul>
                </div>
              )}
              {method.tips.length > 0 && (
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-1">Советы фасилитатору</p>
                  <ul className="text-sm space-y-0.5">
                    {method.tips.map((tip, i) => (
                      <li key={i} className="flex items-start gap-1.5"><span className="text-amber-500 mt-0.5">💡</span>{tip}</li>
                    ))}
                  </ul>
                </div>
              )}
              <div className="flex flex-wrap gap-1.5 mt-2">
                {method.tags.map((tag) => <Badge key={tag} variant="secondary" className="text-xs">{tag}</Badge>)}
              </div>
              {method.source && <p className="text-xs text-muted-foreground">Источник: {method.source}</p>}
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </CardContent>
    </Card>
  );
}

function MethodsTab() {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const { data, isLoading } = useQuery<{ categories: string[]; methods: Method[] }>({
    queryKey: ["methods"],
    queryFn: async () => (await fetch(`${BASE}/api/methods`, { credentials: "include" })).json(),
    staleTime: 60_000,
  });
  const methods = data?.methods ?? [];
  const categories = data?.categories ?? [];
  const filtered = methods.filter((m) => {
    const q = search.toLowerCase();
    return (!q || m.title.toLowerCase().includes(q) || m.description.toLowerCase().includes(q) || m.tags.some((t) => t.toLowerCase().includes(q)))
      && (!activeCategory || m.category === activeCategory);
  });
  const grouped = categories.reduce<Record<string, Method[]>>((acc, cat) => {
    const items = filtered.filter((m) => m.category === cat);
    if (items.length > 0) acc[cat] = items;
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Поиск по названию, описанию, тегам..." value={search}
            onChange={(e) => setSearch(e.target.value)} className="pl-9" />
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button variant={activeCategory === null ? "default" : "outline"} size="sm" onClick={() => setActiveCategory(null)}>
          Все категории
        </Button>
        {categories.map((cat) => (
          <Button key={cat} variant={activeCategory === cat ? "default" : "outline"} size="sm"
            onClick={() => setActiveCategory(cat === activeCategory ? null : cat)}>{cat}</Button>
        ))}
      </div>
      {isLoading && <div className="text-center text-muted-foreground py-12">Загрузка методов...</div>}
      {!isLoading && filtered.length === 0 && (
        <div className="text-center text-muted-foreground py-12">По запросу «{search}» ничего не найдено</div>
      )}
      <div className="space-y-8">
        {Object.entries(grouped).map(([category, items]) => (
          <div key={category}>
            <h2 className="text-lg font-semibold mb-3 flex items-center gap-2">
              <span>{category}</span>
              <span className="text-sm font-normal text-muted-foreground">({items.length})</span>
            </h2>
            <div className="grid gap-3">
              {items.map((method) => <MethodCard key={method.id} method={method} category={category} />)}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─── SCENARIOS CONTENT ─────────────────────────────────── */
const SCENARIO_CATEGORY_COLORS: Record<string, string> = {
  "Стратегия и планирование": "bg-indigo-50 border-indigo-200",
  "Командное развитие": "bg-amber-50 border-amber-200",
  "One-to-One и обратная связь": "bg-rose-50 border-rose-200",
  "Решение проблем": "bg-red-50 border-red-200",
  "Генерация идей": "bg-purple-50 border-purple-200",
  "Ретроспективы": "bg-green-50 border-green-200",
  "Kickoff и запуск": "bg-blue-50 border-blue-200",
};
const BLOCK_ACCENT_COLORS = [
  { bg: "bg-blue-50", border: "border-blue-200", badge: "bg-blue-100 text-blue-700", num: "bg-blue-100 text-blue-700" },
  { bg: "bg-purple-50", border: "border-purple-200", badge: "bg-purple-100 text-purple-700", num: "bg-purple-100 text-purple-700" },
  { bg: "bg-green-50", border: "border-green-200", badge: "bg-green-100 text-green-700", num: "bg-green-100 text-green-700" },
  { bg: "bg-orange-50", border: "border-orange-200", badge: "bg-orange-100 text-orange-700", num: "bg-orange-100 text-orange-700" },
  { bg: "bg-pink-50", border: "border-pink-200", badge: "bg-pink-100 text-pink-700", num: "bg-pink-100 text-pink-700" },
  { bg: "bg-teal-50", border: "border-teal-200", badge: "bg-teal-100 text-teal-700", num: "bg-teal-100 text-teal-700" },
];

function SBlockCard({ block, index }: { block: ScenarioBlock; index: number }) {
  const [open, setOpen] = useState(false);
  const colors = BLOCK_ACCENT_COLORS[index % BLOCK_ACCENT_COLORS.length];
  const steps = block.instructions
    ? block.instructions.split(/\n/).filter((s) => s.trim())
    : [];

  return (
    <div className={`rounded-xl border-2 ${colors.border} ${colors.bg} overflow-hidden shadow-sm`}>
      {/* Header strip */}
      <div className={`flex items-center gap-3 px-4 py-3 border-b ${colors.border} bg-white/40`}>
        <span className={`text-lg font-black w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${colors.num}`}>
          {index + 1}
        </span>
        <div className="flex-1 min-w-0">
          <p className="font-bold text-base leading-tight">{block.title}</p>
          <div className="flex items-center gap-3 mt-0.5 flex-wrap">
            <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${colors.badge}`}>
              {block.framework}
            </span>
            <span className="flex items-center gap-1 text-xs font-medium text-muted-foreground">
              <Clock className="w-3.5 h-3.5" />{block.duration}
            </span>
          </div>
        </div>
      </div>

      {/* Purpose */}
      <div className="px-4 pt-3 pb-2 flex items-start gap-2">
        <Target className="w-4 h-4 shrink-0 mt-0.5 text-current opacity-60" />
        <p className="text-sm font-medium text-foreground/80 leading-relaxed">{block.purpose}</p>
      </div>

      {/* Steps preview — первые 3 шага всегда видны */}
      {steps.length > 0 && (
        <div className="px-4 pb-3 space-y-1.5">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-foreground/50 mb-2">
            <ListOrdered className="w-3.5 h-3.5" />Шаги
          </div>
          {steps.slice(0, open ? steps.length : 3).map((step, i) => (
            <div key={i} className="flex items-start gap-2 bg-white/60 rounded-lg px-3 py-2 border border-white/80">
              <span className={`text-xs font-bold w-5 h-5 rounded-md flex items-center justify-center shrink-0 mt-0.5 ${colors.badge}`}>
                {i + 1}
              </span>
              <p className="text-sm leading-snug text-foreground/85">{step.replace(/^\d+\.\s*/, "")}</p>
            </div>
          ))}
          {steps.length > 3 && (
            <button
              onClick={() => setOpen((v) => !v)}
              className={`w-full flex items-center justify-center gap-2 text-xs font-semibold py-2 mt-1 rounded-lg border ${colors.border} bg-white/40 hover:bg-white/70 transition-colors`}
            >
              {open
                ? <><ChevronUp className="w-3.5 h-3.5" />Свернуть</>
                : <><Eye className="w-3.5 h-3.5" />Ещё {steps.length - 3} шага</>}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function ScenarioCard({ scenario }: { scenario: Scenario }) {
  const [expanded, setExpanded] = useState(false);
  const colorClass = SCENARIO_CATEGORY_COLORS[scenario.category] ?? "bg-slate-50 border-slate-200";
  return (
    <Card className={`border-2 ${colorClass} shadow-sm`}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <Badge variant="outline" className="text-xs w-fit">{scenario.category}</Badge>
          <div className="flex items-center gap-3 text-xs text-muted-foreground shrink-0">
            <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{scenario.totalDuration}</span>
            <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5" />{scenario.groupSize}</span>
          </div>
        </div>
        <CardTitle className="text-xl mt-2">{scenario.title}</CardTitle>
        <CardDescription className="mt-1.5 text-sm leading-relaxed">{scenario.description}</CardDescription>
        <div className="flex items-start gap-2 mt-2 bg-white/50 rounded-lg p-2.5 border border-current/10">
          <Target className="w-4 h-4 shrink-0 mt-0.5 text-primary" />
          <p className="text-sm"><span className="font-semibold">Цель: </span>{scenario.goal}</p>
        </div>
      </CardHeader>

      {/* Vertical block list */}
      <CardContent className="pt-0">
        <div className="relative mb-3">
          {/* vertical connector line */}
          <div className="absolute left-[18px] top-0 bottom-0 w-px bg-border/60" aria-hidden />
          <div className="space-y-1.5">
            {scenario.blocks.map((block, i) => {
              const colors = BLOCK_ACCENT_COLORS[i % BLOCK_ACCENT_COLORS.length];
              return (
                <div key={i} className="flex items-center gap-3 relative">
                  <span className={`relative z-10 text-xs font-bold w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border-2 ${colors.border} ${colors.bg} ${colors.num}`}>
                    {i + 1}
                  </span>
                  <div className="flex-1 flex items-center justify-between gap-2 bg-white/60 border border-border/40 rounded-lg px-3 py-2 min-w-0">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-sm font-semibold truncate leading-tight">{block.title}</span>
                      <span className={`hidden sm:inline-flex text-xs px-1.5 py-0.5 rounded-full font-medium shrink-0 ${colors.badge}`}>
                        {block.framework}
                      </span>
                    </div>
                    <span className="flex items-center gap-1 text-xs text-muted-foreground shrink-0">
                      <Clock className="w-3 h-3" />{block.duration}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <Button variant="outline" size="sm" className="w-full mb-3" onClick={() => setExpanded(!expanded)}>
          {expanded
            ? <><ChevronUp className="w-4 h-4 mr-1.5" />Свернуть детали блоков</>
            : <><ChevronDown className="w-4 h-4 mr-1.5" />Раскрыть все {scenario.blocks.length} блока со шагами</>}
        </Button>

        {expanded && (
          <div className="space-y-3 mb-3">
            {scenario.blocks.map((block, i) => <SBlockCard key={i} block={block} index={i} />)}
          </div>
        )}

        <div className="flex flex-wrap gap-1.5">
          {scenario.tags.map((tag) => <Badge key={tag} variant="secondary" className="text-xs">{tag}</Badge>)}
        </div>
      </CardContent>
    </Card>
  );
}

interface CommunitySession {
  id: number; title: string; userId?: number;
  createdAt: string;
  structure: {
    goal?: string; totalDuration?: string; participants?: string;
    blocks?: Array<{ title: string; framework: string; duration: string; purpose: string; instructions?: string }>;
  };
}

function CommunitySessionCard({ session }: { session: CommunitySession }) {
  const [expanded, setExpanded] = useState(false);
  const blocks = session.structure?.blocks ?? [];
  return (
    <Card className="border-2 border-slate-200 bg-slate-50 shadow-sm">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <Badge variant="outline" className="text-xs w-fit">Сессия пользователя #{session.userId ?? "?"}</Badge>
          <span className="text-xs text-muted-foreground shrink-0 flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" />{new Date(session.createdAt).toLocaleDateString("ru-RU")}
          </span>
        </div>
        <CardTitle className="text-lg mt-1">{session.title}</CardTitle>
        {session.structure?.goal && (
          <div className="flex items-start gap-2 mt-2 bg-white/50 rounded-lg p-2.5 border border-current/10">
            <Target className="w-4 h-4 shrink-0 mt-0.5 text-primary" />
            <p className="text-sm">{session.structure.goal}</p>
          </div>
        )}
      </CardHeader>
      <CardContent className="pt-0">
        {blocks.length > 0 && (
          <div className="relative mb-3">
            <div className="absolute left-[18px] top-0 bottom-0 w-px bg-border/60" aria-hidden />
            <div className="space-y-1.5">
              {blocks.map((block, i) => {
                const colors = BLOCK_ACCENT_COLORS[i % BLOCK_ACCENT_COLORS.length];
                return (
                  <div key={i} className="flex items-center gap-3 relative">
                    <span className={`relative z-10 text-xs font-bold w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border-2 ${colors.border} ${colors.bg} ${colors.num}`}>{i + 1}</span>
                    <div className="flex-1 flex items-center justify-between gap-2 bg-white/60 border border-border/40 rounded-lg px-3 py-2 min-w-0">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-sm font-semibold truncate">{block.title}</span>
                        <span className={`hidden sm:inline-flex text-xs px-1.5 py-0.5 rounded-full font-medium shrink-0 ${colors.badge}`}>{block.framework}</span>
                      </div>
                      <span className="flex items-center gap-1 text-xs text-muted-foreground shrink-0">
                        <Clock className="w-3 h-3" />{block.duration}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
        <Button variant="outline" size="sm" className="w-full" onClick={() => setExpanded(!expanded)}>
          {expanded ? <><ChevronUp className="w-4 h-4 mr-1.5" />Свернуть шаги</> : <><ChevronDown className="w-4 h-4 mr-1.5" />Раскрыть {blocks.length} блоков со шагами</>}
        </Button>
        {expanded && (
          <div className="space-y-3 mt-3">
            {blocks.map((block, i) => <SBlockCard key={i} block={block} index={i} />)}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function ScenariosTab() {
  const [subTab, setSubTab] = useState<"templates" | "community">("templates");
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  const { data, isLoading } = useQuery<{ categories: string[]; scenarios: Scenario[] }>({
    queryKey: ["scenarios"],
    queryFn: async () => (await fetch(`${BASE}/api/scenarios`, { credentials: "include" })).json(),
    staleTime: 60_000,
  });

  const { data: communityData, isLoading: communityLoading } = useQuery<{ sessions: CommunitySession[] }>({
    queryKey: ["community-sessions"],
    queryFn: async () => (await fetch(`${BASE}/api/session/community`, { credentials: "include" })).json(),
    staleTime: 60_000,
    enabled: subTab === "community",
  });

  const scenarios = data?.scenarios ?? [];
  const categories = data?.categories ?? [];
  const filtered = activeCategory ? scenarios.filter((s) => s.category === activeCategory) : scenarios;
  const communitySessions = communityData?.sessions ?? [];

  return (
    <div className="space-y-5">
      {/* Sub-tab switcher */}
      <div className="flex gap-1 bg-muted rounded-lg p-1 w-fit">
        <button
          onClick={() => setSubTab("templates")}
          className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all ${subTab === "templates" ? "bg-background shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground"}`}
        >
          📋 Шаблоны
        </button>
        <button
          onClick={() => setSubTab("community")}
          className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all ${subTab === "community" ? "bg-background shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground"}`}
        >
          👥 Сценарии пользователей
        </button>
      </div>

      {subTab === "templates" && (
        <>
          <div className="flex flex-wrap gap-1.5">
            <Button variant={activeCategory === null ? "default" : "outline"} size="sm" onClick={() => setActiveCategory(null)}>Все</Button>
            {categories.map((cat) => (
              <Button key={cat} variant={activeCategory === cat ? "default" : "outline"} size="sm"
                onClick={() => setActiveCategory(cat === activeCategory ? null : cat)}>{cat}</Button>
            ))}
          </div>
          {isLoading && <div className="text-center text-muted-foreground py-12">Загрузка сценариев...</div>}
          <div className="max-w-2xl space-y-4">
            {filtered.map((scenario) => <ScenarioCard key={scenario.id} scenario={scenario} />)}
          </div>
        </>
      )}

      {subTab === "community" && (
        <div className="max-w-2xl space-y-4">
          {communityLoading && <div className="text-center text-muted-foreground py-12">Загрузка...</div>}
          {!communityLoading && communitySessions.length === 0 && (
            <div className="text-center text-muted-foreground py-12 border-2 border-dashed rounded-xl">
              <p className="text-lg font-semibold">Пока нет сценариев</p>
              <p className="text-sm mt-1">Сгенерируйте первый дизайн сессии на странице «Генерация»</p>
            </div>
          )}
          {communitySessions.map((s) => <CommunitySessionCard key={s.id} session={s} />)}
        </div>
      )}
    </div>
  );
}

/* ─── LSP CONTENT ───────────────────────────────────────── */
const lspSchema = z.object({
  teamContext: z.string().min(10, "Опишите команду подробнее (минимум 10 символов)"),
  keyQuestion: z.string().min(10, "Введите ключевой вопрос (минимум 10 символов)"),
  sessionGoal: z.string().min(5, "Сформулируйте цель сессии"),
  participantsCount: z.string().optional(),
  duration: z.string().optional(),
});
type LspForm = z.infer<typeof lspSchema>;

const PHASE_COLORS: Record<string, string> = {
  "Разминка": "bg-yellow-100 border-yellow-300 text-yellow-900",
  "Индивидуальная модель": "bg-blue-100 border-blue-300 text-blue-900",
  "Общая модель": "bg-green-100 border-green-300 text-green-900",
  "Связи и метафоры": "bg-purple-100 border-purple-300 text-purple-900",
  "Рефлексия": "bg-orange-100 border-orange-300 text-orange-900",
};
function getPhaseColor(phase: string) {
  for (const [key, val] of Object.entries(PHASE_COLORS)) {
    if (phase.toLowerCase().includes(key.toLowerCase())) return val;
  }
  return "bg-slate-100 border-slate-300 text-slate-900";
}

function LspTab() {
  const { toast } = useToast();
  const [result, setResult] = useState<LspResult | null>(null);
  const decompose = useLspDecompose();
  const form = useForm<LspForm>({
    resolver: zodResolver(lspSchema),
    defaultValues: { teamContext: "", keyQuestion: "", sessionGoal: "", participantsCount: "", duration: "" },
  });

  const handleGenerate = async (data: LspForm) => {
    try {
      const res = await decompose.mutateAsync({
        teamContext: data.teamContext, keyQuestion: data.keyQuestion,
        sessionGoal: data.sessionGoal, participantsCount: data.participantsCount, duration: data.duration,
      });
      setResult(res as LspResult);
    } catch {
      toast({ title: "Ошибка", description: "Не удалось получить ответ от AI", variant: "destructive" });
    }
  };

  return (
    <div className="space-y-6">
      {/* About */}
      <div className="rounded-xl bg-gradient-to-br from-red-50 to-orange-50 border border-red-100 p-5 space-y-3">
        <div className="flex items-center gap-2">
          <Blocks className="w-5 h-5 text-red-600" />
          <h3 className="font-bold text-red-900">Что такое LEGO® Serious Play®?</h3>
        </div>
        <p className="text-sm text-red-800 leading-relaxed">
          Методология использует строительство из LEGO для выражения идей и решения проблем. Участники строят метафорические модели, рассказывают истории и создают общее видение через физические конструкции.
        </p>
        <div className="grid grid-cols-3 gap-3 text-center pt-1">
          {[["👂", "СЛУШАЙ"], ["🧱", "СТРОЙ"], ["🗣️", "РАССКАЗЫВАЙ"]].map(([icon, label]) => (
            <div key={label} className="bg-white/80 rounded-lg p-2 border border-red-100">
              <div className="text-xl mb-1">{icon}</div>
              <div className="text-xs font-bold text-red-700">{label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Form */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-amber-500" />Параметры LSP-сессии
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleGenerate)} className="space-y-4">
              <FormField control={form.control} name="teamContext" render={({ field }) => (
                <FormItem>
                  <FormLabel>Контекст команды</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Опишите команду: состав, роли, текущая ситуация, что происходит..." className="min-h-[100px] resize-none" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="keyQuestion" render={({ field }) => (
                <FormItem>
                  <FormLabel>Ключевой вопрос сессии</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Как мы можем... / Что нам нужно сделать, чтобы..." className="min-h-[80px] resize-none" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="sessionGoal" render={({ field }) => (
                <FormItem>
                  <FormLabel>Цель сессии</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Чего мы хотим достичь по итогу сессии?" className="min-h-[70px] resize-none" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <div className="grid grid-cols-2 gap-4">
                <FormField control={form.control} name="participantsCount" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Кол-во участников</FormLabel>
                    <FormControl><Input placeholder="5–12 чел." {...field} /></FormControl>
                  </FormItem>
                )} />
                <FormField control={form.control} name="duration" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Длительность</FormLabel>
                    <FormControl><Input placeholder="3–4 часа" {...field} /></FormControl>
                  </FormItem>
                )} />
              </div>
              <Button type="submit" disabled={decompose.isPending} className="w-full">
                {decompose.isPending
                  ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Генерирую LSP-сессию...</>
                  : <><Sparkles className="w-4 h-4 mr-2" />Создать LSP-сессию</>}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      {/* Result */}
      {result && (
        <div className="space-y-5 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="rounded-xl border-2 border-red-200 bg-red-50 p-5">
            <h2 className="text-xl font-bold text-red-900 mb-1">{result.sessionTitle}</h2>
            <p className="text-sm text-red-700 italic">💡 {result.keyInsight}</p>
          </div>
          {result.subQuestions?.length > 0 && (
            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-base">Подвопросы для исследования</CardTitle></CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {result.subQuestions.map((q, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm">
                      <span className="font-bold text-primary mt-0.5">{i + 1}.</span>{q}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}
          <div className="space-y-4">
            <h3 className="text-lg font-bold flex items-center gap-2"><Blocks className="w-5 h-5 text-red-600" />Раунды строительства</h3>
            {result.buildChallenges?.map((ch, i) => (
              <div key={i} className={`rounded-xl border-2 p-4 space-y-3 ${getPhaseColor(ch.phase)}`}>
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm uppercase tracking-wide">{ch.phase}</span>
                  <Badge variant="outline" className="text-xs"><Clock className="w-3 h-3 mr-1" />{ch.duration}</Badge>
                </div>
                <p className="font-semibold text-base">🧱 {ch.question}</p>
                <div className="bg-white/60 rounded-lg p-3 text-sm leading-relaxed">{ch.instructions}</div>
                <div className="bg-white/40 rounded-lg p-3 border border-current/20">
                  <p className="text-xs font-semibold uppercase tracking-wide mb-1 opacity-70">Дебриф</p>
                  <p className="text-sm">{ch.debrief}</p>
                </div>
              </div>
            ))}
          </div>
          {result.facilitatorTips?.length > 0 && (
            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-base">Советы фасилитатору</CardTitle></CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {result.facilitatorTips.map((tip, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm">
                      <CheckCircle2 className="w-4 h-4 text-green-500 shrink-0 mt-0.5" />{tip}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}
          {result.materials?.length > 0 && (
            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-base">Материалы</CardTitle></CardHeader>
              <CardContent>
                <ul className="grid grid-cols-2 gap-1.5">
                  {result.materials.map((mat, i) => (
                    <li key={i} className="flex items-center gap-1.5 text-sm">
                      <span className="text-muted-foreground">•</span>{mat}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}

/* ─── LIBRARY PAGE ──────────────────────────────────────── */
const TABS = [
  { id: "methods", label: "Методы", icon: BookOpen },
  { id: "scenarios", label: "Шаблоны сценариев", icon: Zap },
  { id: "lsp", label: "LEGO Serious Play", icon: Blocks },
];

export default function LibraryPage() {
  const tab = (new URLSearchParams(typeof window !== "undefined" ? window.location.search : "")).get("tab") || "methods";
  const [activeTab, setActiveTab] = useState(tab);

  return (
    <Layout>
      <div className="max-w-5xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Библиотека</h1>
          <p className="text-muted-foreground mt-1">Методы, шаблоны сценариев и LEGO® Serious Play®</p>
        </div>

        {/* Tab bar */}
        <div className="flex gap-1 bg-muted rounded-xl p-1">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                activeTab === id
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">{label}</span>
              <span className="sm:hidden">{label.split(" ")[0]}</span>
            </button>
          ))}
        </div>

        {/* Tab content */}
        {activeTab === "methods" && <MethodsTab />}
        {activeTab === "scenarios" && <ScenariosTab />}
        {activeTab === "lsp" && <LspTab />}
      </div>
    </Layout>
  );
}

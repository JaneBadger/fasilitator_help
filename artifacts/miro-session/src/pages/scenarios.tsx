import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Layout } from "@/components/layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Clock, Users, ChevronDown, ChevronUp, Zap } from "lucide-react";

interface ScenarioBlock {
  title: string;
  framework: string;
  duration: string;
  purpose: string;
  instructions?: string;
}

interface Scenario {
  id: string;
  title: string;
  category: string;
  totalDuration: string;
  groupSize: string;
  description: string;
  goal: string;
  blocks: ScenarioBlock[];
  tags: string[];
}

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

const CATEGORY_COLORS: Record<string, string> = {
  "Стратегия и планирование": "bg-indigo-50 border-indigo-200",
  "Командное развитие": "bg-amber-50 border-amber-200",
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
  { bg: "bg-yellow-50", border: "border-yellow-200", badge: "bg-yellow-100 text-yellow-700", num: "bg-yellow-100 text-yellow-700" },
  { bg: "bg-red-50", border: "border-red-200", badge: "bg-red-100 text-red-700", num: "bg-red-100 text-red-700" },
];

function BlockCard({ block, index }: { block: ScenarioBlock; index: number }) {
  const [open, setOpen] = useState(false);
  const colors = BLOCK_ACCENT_COLORS[index % BLOCK_ACCENT_COLORS.length];

  return (
    <div className={`rounded-lg border ${colors.border} ${colors.bg} overflow-hidden transition-all`}>
      {/* Block header — always visible */}
      <div className="flex items-start gap-3 p-3">
        <span className={`text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${colors.num}`}>
          {index + 1}
        </span>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-sm leading-tight">{block.title}</p>
          <div className="flex items-center gap-2 mt-1 flex-wrap">
            <span className={`text-xs px-1.5 py-0.5 rounded font-medium ${colors.badge}`}>
              {block.framework}
            </span>
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              <Clock className="w-3 h-3" />
              {block.duration}
            </span>
          </div>
          <p className="text-xs text-foreground/70 mt-1.5 leading-relaxed">{block.purpose}</p>
        </div>

        {block.instructions && (
          <button
            onClick={() => setOpen((v) => !v)}
            className="shrink-0 flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors mt-0.5 px-1.5 py-1 rounded hover:bg-black/5"
          >
            <Zap className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{open ? "Скрыть" : "Инструкция"}</span>
            {open ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
          </button>
        )}
      </div>

      {/* Expandable instructions */}
      {open && block.instructions && (
        <div className="px-3 pb-3 pt-1 border-t border-current/10">
          <div className="flex items-center gap-1.5 mb-2">
            <Zap className="w-3.5 h-3.5 text-muted-foreground" />
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Инструкция фасилитатору
            </span>
          </div>
          <div className="text-sm text-foreground/80 leading-relaxed whitespace-pre-line bg-white/60 rounded-lg p-3 border border-current/10">
            {block.instructions}
          </div>
        </div>
      )}
    </div>
  );
}

function ScenarioCard({ scenario }: { scenario: Scenario }) {
  const [expanded, setExpanded] = useState(false);
  const colorClass = CATEGORY_COLORS[scenario.category] ?? "bg-slate-50 border-slate-200";

  return (
    <Card className={`border ${colorClass}`}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1">
            <Badge variant="outline" className="mb-2 text-xs">
              {scenario.category}
            </Badge>
            <CardTitle className="text-lg">{scenario.title}</CardTitle>
          </div>
        </div>
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <span className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" />
            {scenario.totalDuration}
          </span>
          <span className="flex items-center gap-1">
            <Users className="w-3.5 h-3.5" />
            {scenario.groupSize}
          </span>
        </div>
        <CardDescription className="mt-2">{scenario.description}</CardDescription>
        <p className="text-sm mt-2">
          <span className="font-medium">Цель: </span>
          {scenario.goal}
        </p>
      </CardHeader>
      <CardContent className="pt-0">
        <Button
          variant="ghost"
          size="sm"
          className="w-full"
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? (
            <>
              <ChevronUp className="w-4 h-4 mr-1.5" /> Скрыть программу
            </>
          ) : (
            <>
              <ChevronDown className="w-4 h-4 mr-1.5" /> Показать программу ({scenario.blocks.length} блоков)
            </>
          )}
        </Button>

        {expanded && (
          <div className="mt-3 space-y-2">
            {scenario.blocks.map((block, i) => (
              <BlockCard key={i} block={block} index={i} />
            ))}
          </div>
        )}

        <div className="flex flex-wrap gap-1.5 mt-3">
          {scenario.tags.map((tag) => (
            <Badge key={tag} variant="secondary" className="text-xs">
              {tag}
            </Badge>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

export default function Scenarios() {
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  const { data, isLoading } = useQuery<{ categories: string[]; scenarios: Scenario[] }>({
    queryKey: ["scenarios"],
    queryFn: async () => {
      const res = await fetch(`${BASE}/api/scenarios`, { credentials: "include" });
      return res.json();
    },
    staleTime: Infinity,
  });

  const scenarios = data?.scenarios ?? [];
  const categories = data?.categories ?? [];

  const filtered = activeCategory
    ? scenarios.filter((s) => s.category === activeCategory)
    : scenarios;

  return (
    <Layout>
      <div className="max-w-5xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Сценарии сессий</h1>
          <p className="text-muted-foreground mt-1">
            Готовые сценарии для разных типов фасилитационных встреч. В каждом блоке — подробная инструкция фасилитатору.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            variant={activeCategory === null ? "default" : "outline"}
            size="sm"
            onClick={() => setActiveCategory(null)}
          >
            Все
          </Button>
          {categories.map((cat) => (
            <Button
              key={cat}
              variant={activeCategory === cat ? "default" : "outline"}
              size="sm"
              onClick={() => setActiveCategory(cat === activeCategory ? null : cat)}
            >
              {cat}
            </Button>
          ))}
        </div>

        {isLoading && (
          <div className="text-center text-muted-foreground py-12">Загрузка сценариев...</div>
        )}

        <div className="grid gap-5">
          {filtered.map((scenario) => (
            <ScenarioCard key={scenario.id} scenario={scenario} />
          ))}
        </div>
      </div>
    </Layout>
  );
}

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Layout } from "@/components/layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Clock, Users, ChevronDown, ChevronUp } from "lucide-react";

interface ScenarioBlock {
  title: string;
  framework: string;
  duration: string;
  purpose: string;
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

const BLOCK_COLORS = [
  "bg-blue-100",
  "bg-purple-100",
  "bg-green-100",
  "bg-orange-100",
  "bg-pink-100",
  "bg-teal-100",
  "bg-yellow-100",
  "bg-red-100",
];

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
            Готовые сценарии для разных типов фасилитационных встреч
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
              <div
                key={i}
                className={`rounded-lg p-3 ${BLOCK_COLORS[i % BLOCK_COLORS.length]}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-medium text-sm">{block.title}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {block.framework} · {block.duration}
                    </p>
                  </div>
                  <span className="text-xs text-muted-foreground shrink-0">{block.duration}</span>
                </div>
                <p className="text-xs text-foreground/70 mt-1.5">{block.purpose}</p>
              </div>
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

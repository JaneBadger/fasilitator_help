import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Layout } from "@/components/layout";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Search, Clock, Users, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Method {
  id: string;
  title: string;
  category: string;
  duration: string;
  groupSize: string;
  difficulty: "easy" | "medium" | "hard";
  description: string;
  purpose: string;
  steps: string[];
  materials: string[];
  tips: string[];
  source?: string;
  tags: string[];
}

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

const DIFFICULTY_LABEL: Record<string, string> = {
  easy: "Простой",
  medium: "Средний",
  hard: "Сложный",
};
const DIFFICULTY_COLOR: Record<string, string> = {
  easy: "bg-green-100 text-green-800",
  medium: "bg-yellow-100 text-yellow-800",
  hard: "bg-red-100 text-red-800",
};

const CATEGORY_COLORS: Record<string, string> = {
  "Открытие и разогрев": "bg-orange-50 border-orange-200",
  "Генерация идей": "bg-purple-50 border-purple-200",
  "Анализ и исследование": "bg-blue-50 border-blue-200",
  "Синтез и кластеризация": "bg-teal-50 border-teal-200",
  "Принятие решений": "bg-indigo-50 border-indigo-200",
  "Групповые диалоги": "bg-pink-50 border-pink-200",
  "Планирование действий": "bg-green-50 border-green-200",
  "Ретроспективы": "bg-red-50 border-red-200",
  "Командное развитие": "bg-amber-50 border-amber-200",
  "Закрытие": "bg-slate-50 border-slate-200",
};

export default function Methods() {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  const { data, isLoading } = useQuery<{ categories: string[]; methods: Method[] }>({
    queryKey: ["methods"],
    queryFn: async () => {
      const res = await fetch(`${BASE}/api/methods`, { credentials: "include" });
      return res.json();
    },
    staleTime: Infinity,
  });

  const methods = data?.methods ?? [];
  const categories = data?.categories ?? [];

  const filtered = methods.filter((m) => {
    const q = search.toLowerCase();
    const matchesSearch =
      !q ||
      m.title.toLowerCase().includes(q) ||
      m.description.toLowerCase().includes(q) ||
      m.tags.some((t) => t.toLowerCase().includes(q));
    const matchesCategory = !activeCategory || m.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  const grouped = categories.reduce<Record<string, Method[]>>((acc, cat) => {
    const items = filtered.filter((m) => m.category === cat);
    if (items.length > 0) acc[cat] = items;
    return acc;
  }, {});

  return (
    <Layout>
      <div className="max-w-5xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Библиотека методов</h1>
          <p className="text-muted-foreground mt-1">
            {methods.length} методов фасилитации с описанием, шагами и советами
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Поиск по названию, описанию, тегам..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            variant={activeCategory === null ? "default" : "outline"}
            size="sm"
            onClick={() => setActiveCategory(null)}
          >
            Все категории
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
          <div className="text-center text-muted-foreground py-12">Загрузка методов...</div>
        )}

        {!isLoading && filtered.length === 0 && (
          <div className="text-center text-muted-foreground py-12">
            По запросу «{search}» ничего не найдено
          </div>
        )}

        <div className="space-y-8">
          {Object.entries(grouped).map(([category, items]) => (
            <div key={category}>
              <h2 className="text-lg font-semibold mb-3 flex items-center gap-2">
                <span>{category}</span>
                <span className="text-sm font-normal text-muted-foreground">({items.length})</span>
              </h2>
              <div className="grid gap-3">
                {items.map((method) => (
                  <MethodCard key={method.id} method={method} category={category} />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </Layout>
  );
}

function MethodCard({ method, category }: { method: Method; category: string }) {
  const colorClass = CATEGORY_COLORS[category] ?? "bg-slate-50 border-slate-200";

  return (
    <Card className={`border ${colorClass}`}>
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-base">{method.title}</CardTitle>
          <span
            className={`text-xs px-2 py-0.5 rounded-full font-medium shrink-0 ${DIFFICULTY_COLOR[method.difficulty]}`}
          >
            {DIFFICULTY_LABEL[method.difficulty]}
          </span>
        </div>
        <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1">
          <span className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" />
            {method.duration}
          </span>
          <span className="flex items-center gap-1">
            <Users className="w-3.5 h-3.5" />
            {method.groupSize}
          </span>
        </div>
        <p className="text-sm text-foreground/80 mt-2">{method.description}</p>
      </CardHeader>
      <CardContent className="pt-0">
        <Accordion type="single" collapsible>
          <AccordionItem value="details" className="border-none">
            <AccordionTrigger className="text-sm py-2 hover:no-underline text-primary">
              <span className="flex items-center gap-1">
                <ChevronRight className="w-3.5 h-3.5" />
                Подробнее
              </span>
            </AccordionTrigger>
            <AccordionContent className="space-y-3 pt-1">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-1">
                  Цель
                </p>
                <p className="text-sm">{method.purpose}</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-1">
                  Шаги
                </p>
                <ol className="text-sm space-y-1 list-decimal list-inside">
                  {method.steps.map((step, i) => (
                    <li key={i} className="text-sm leading-relaxed">{step}</li>
                  ))}
                </ol>
              </div>
              {method.materials.length > 0 && (
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-1">
                    Материалы
                  </p>
                  <ul className="text-sm space-y-0.5">
                    {method.materials.map((mat, i) => (
                      <li key={i} className="flex items-start gap-1.5">
                        <span className="text-muted-foreground mt-0.5">•</span>
                        {mat}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {method.tips.length > 0 && (
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-1">
                    Советы фасилитатору
                  </p>
                  <ul className="text-sm space-y-0.5">
                    {method.tips.map((tip, i) => (
                      <li key={i} className="flex items-start gap-1.5">
                        <span className="text-amber-500 mt-0.5">💡</span>
                        {tip}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <div className="flex flex-wrap gap-1.5 mt-2">
                {method.tags.map((tag) => (
                  <Badge key={tag} variant="secondary" className="text-xs">
                    {tag}
                  </Badge>
                ))}
              </div>
              {method.source && (
                <p className="text-xs text-muted-foreground">Источник: {method.source}</p>
              )}
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </CardContent>
    </Card>
  );
}

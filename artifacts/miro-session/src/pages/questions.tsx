import { useState } from "react";
import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Sparkles, HelpCircle, ChevronDown, ChevronRight } from "lucide-react";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

const SESSION_TYPES = [
  { value: "командная сессия", label: "Командная сессия" },
  { value: "стратегическая", label: "Стратегическая" },
  { value: "ретроспектива", label: "Ретроспектива" },
  { value: "генерация идей", label: "Генерация идей" },
  { value: "принятие решений", label: "Принятие решений" },
  { value: "командообразование", label: "Командообразование" },
  { value: "обратная связь команде", label: "Обратная связь команде" },
  { value: "one to one", label: "One to One" },
  { value: "kickoff", label: "Kickoff / Запуск" },
  { value: "решение проблем", label: "Решение проблем" },
  { value: "другое", label: "Другое" },
];

const QUESTION_TYPE_COLORS: Record<string, string> = {
  "Открывающие": "bg-amber-50 border-amber-200 text-amber-800",
  "Направляющие": "bg-blue-50 border-blue-200 text-blue-800",
  "Для изучения": "bg-violet-50 border-violet-200 text-violet-800",
  "Эксперимент": "bg-emerald-50 border-emerald-200 text-emerald-800",
  "Закрывающие": "bg-rose-50 border-rose-200 text-rose-800",
};

const QUESTION_TYPE_ICONS: Record<string, string> = {
  "Открывающие": "🌱",
  "Направляющие": "🧭",
  "Для изучения": "🔍",
  "Эксперимент": "🧪",
  "Закрывающие": "🎯",
};

interface QuestionGroup {
  type: string;
  description: string;
  questions: string[];
}

interface QuestionsResult {
  keyQuestion: string;
  questionsByType: QuestionGroup[];
}

function QuestionGroupCard({ group }: { group: QuestionGroup }) {
  const [open, setOpen] = useState(true);
  const colors = QUESTION_TYPE_COLORS[group.type] ?? "bg-muted border-border text-foreground";
  const icon = QUESTION_TYPE_ICONS[group.type] ?? "💬";

  return (
    <div className="rounded-xl border bg-card overflow-hidden shadow-sm">
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-muted/30 transition-colors"
      >
        <span className="text-xl">{icon}</span>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-sm">{group.type}</span>
            <Badge variant="outline" className="text-xs px-1.5 py-0 h-4">
              {group.questions.length}
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground">{group.description}</p>
        </div>
        {open ? <ChevronDown className="w-4 h-4 text-muted-foreground" /> : <ChevronRight className="w-4 h-4 text-muted-foreground" />}
      </button>
      {open && (
        <div className={`border-t px-4 py-3 space-y-2 ${colors}`}>
          {group.questions.map((q, i) => (
            <div key={i} className="flex items-start gap-2.5">
              <span className="font-bold text-sm shrink-0 mt-0.5">{i + 1}.</span>
              <p className="text-sm leading-snug">{q}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function QuestionsPage() {
  const { toast } = useToast();
  const [briefTranscription, setBriefTranscription] = useState("");
  const [brief, setBrief] = useState("");
  const [sessionType, setSessionType] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<QuestionsResult | null>(null);

  const generate = async () => {
    if (!briefTranscription.trim() && !brief.trim()) {
      toast({
        title: "Заполните поля",
        description: "Введите расшифровку брифа или бриф для генерации вопросов.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch(`${BASE}/api/questions/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          briefTranscription: briefTranscription || " ",
          brief: brief || " ",
          sessionType: sessionType || undefined,
        }),
      });

      if (!res.ok) {
        throw new Error("Ошибка генерации вопросов");
      }

      const data = await res.json();
      setResult(data);
      toast({ title: "Вопросы сгенерированы!" });
    } catch (e) {
      toast({
        title: "Ошибка",
        description: "Не удалось сгенерировать вопросы. Попробуйте ещё раз.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Layout>
      <div className="max-w-4xl mx-auto space-y-8 pb-16">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-foreground">
            Генерация вопросов для сессии
          </h1>
          <p className="text-muted-foreground mt-1 max-w-2xl">
            ИИ поможет сформулировать ключевой вопрос сессии и вопросы по пяти типам технологии фасилитации — открывающие, направляющие, для изучения, экспериментальные и закрывающие.
          </p>
        </div>

        {/* Input form */}
        <Card>
          <CardHeader className="pb-4">
            <CardTitle className="text-lg">Материалы сессии</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <div>
              <label className="block text-sm font-medium mb-1.5">
                Тип встречи
              </label>
              <Select value={sessionType} onValueChange={setSessionType}>
                <SelectTrigger className="w-64">
                  <SelectValue placeholder="Выберите тип..." />
                </SelectTrigger>
                <SelectContent>
                  {SESSION_TYPES.map((t) => (
                    <SelectItem key={t.value} value={t.value}>
                      {t.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1.5">
                Расшифровка брифа
              </label>
              <Textarea
                placeholder="Вставьте расшифровку брифа или интервью с заказчиком..."
                className="min-h-[120px] text-sm resize-none"
                value={briefTranscription}
                onChange={(e) => setBriefTranscription(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1.5">
                Бриф
              </label>
              <Textarea
                placeholder="Опишите контекст, цели и ожидания от встречи..."
                className="min-h-[100px] text-sm resize-none"
                value={brief}
                onChange={(e) => setBrief(e.target.value)}
              />
            </div>

            <Button
              onClick={generate}
              disabled={isLoading}
              className="w-full sm:w-auto"
              size="lg"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Генерирую вопросы...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 mr-2" />
                  Сгенерировать вопросы
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Results */}
        {result && (
          <div className="space-y-6">
            {/* Key question */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <HelpCircle className="w-5 h-5 text-primary" />
                <h2 className="text-xl font-bold">Ключевой вопрос сессии</h2>
              </div>
              <div className="rounded-xl border-2 border-primary/30 bg-primary/5 px-6 py-5">
                <p className="text-xl font-semibold text-foreground leading-relaxed">
                  {result.keyQuestion}
                </p>
                <p className="text-xs text-muted-foreground mt-2">
                  Это центральный вопрос, на который вся встреча ищет ответ. Запишите его видимо для всех участников.
                </p>
              </div>
            </div>

            {/* 5 question types */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Sparkles className="w-5 h-5 text-primary" />
                <h2 className="text-xl font-bold">Вопросы по пяти типам</h2>
              </div>
              <p className="text-sm text-muted-foreground mb-4">
                Технология пяти типов вопросов помогает управлять глубиной и направлением обсуждения на каждом этапе сессии.
              </p>
              <div className="space-y-3">
                {result.questionsByType.map((group, i) => (
                  <QuestionGroupCard key={i} group={group} />
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}

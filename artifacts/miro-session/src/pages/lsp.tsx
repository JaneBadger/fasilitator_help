import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useLspDecompose } from "@workspace/api-client-react";
import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  ChevronRight,
  ChevronLeft,
  Loader2,
  Blocks,
  Lightbulb,
  Users,
  Clock,
  CheckCircle2,
  Sparkles,
  BookOpen,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const lspSchema = z.object({
  teamContext: z.string().min(10, "Опишите команду подробнее (минимум 10 символов)"),
  keyQuestion: z.string().min(10, "Введите ключевой вопрос (минимум 10 символов)"),
  sessionGoal: z.string().min(5, "Сформулируйте цель сессии"),
  participantsCount: z.string().optional(),
  duration: z.string().optional(),
});

type LspForm = z.infer<typeof lspSchema>;

interface BuildChallenge {
  phase: string;
  question: string;
  duration: string;
  instructions: string;
  debrief: string;
}

interface LspResult {
  sessionTitle: string;
  keyInsight: string;
  subQuestions: string[];
  buildChallenges: BuildChallenge[];
  facilitatorTips: string[];
  materials: string[];
}

const PHASE_COLORS: Record<string, string> = {
  "Разминка": "bg-yellow-100 border-yellow-300 text-yellow-900",
  "Индивидуальная модель": "bg-blue-100 border-blue-300 text-blue-900",
  "Общая модель": "bg-green-100 border-green-300 text-green-900",
  "Связи и метафоры": "bg-purple-100 border-purple-300 text-purple-900",
  "Рефлексия": "bg-orange-100 border-orange-300 text-orange-900",
};

function getPhaseColor(phase: string): string {
  for (const [key, val] of Object.entries(PHASE_COLORS)) {
    if (phase.toLowerCase().includes(key.toLowerCase())) return val;
  }
  return "bg-slate-100 border-slate-300 text-slate-900";
}

const STEPS = [
  { id: 0, label: "О методе", icon: BookOpen },
  { id: 1, label: "Контекст", icon: Users },
  { id: 2, label: "Ключевой вопрос", icon: Lightbulb },
  { id: 3, label: "Результат", icon: Blocks },
];

export default function LspPage() {
  const [step, setStep] = useState(0);
  const [result, setResult] = useState<LspResult | null>(null);
  const { toast } = useToast();

  const decompose = useLspDecompose();

  const form = useForm<LspForm>({
    resolver: zodResolver(lspSchema),
    defaultValues: {
      teamContext: "",
      keyQuestion: "",
      sessionGoal: "",
      participantsCount: "",
      duration: "",
    },
  });

  const handleGenerate = async (data: LspForm) => {
    try {
      const res = await decompose.mutateAsync({
        teamContext: data.teamContext,
        keyQuestion: data.keyQuestion,
        sessionGoal: data.sessionGoal,
        participantsCount: data.participantsCount,
        duration: data.duration,
      });
      setResult(res as LspResult);
      setStep(3);
    } catch {
      toast({ title: "Ошибка", description: "Не удалось получить ответ от AI", variant: "destructive" });
    }
  };

  return (
    <Layout>
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-red-100">
            <Blocks className="w-6 h-6 text-red-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">LEGO® Serious Play®</h1>
            <p className="text-muted-foreground text-sm">Проектирование LSP-сессии с AI-поддержкой</p>
          </div>
        </div>

        {/* Step indicator */}
        <div className="flex items-center gap-0">
          {STEPS.map((s, i) => {
            const Icon = s.icon;
            const isActive = step === s.id;
            const isDone = step > s.id;
            return (
              <div key={s.id} className="flex items-center">
                <button
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
                    isActive
                      ? "bg-primary text-primary-foreground"
                      : isDone
                      ? "bg-primary/20 text-primary cursor-pointer hover:bg-primary/30"
                      : "bg-muted text-muted-foreground"
                  }`}
                  onClick={() => isDone && setStep(s.id)}
                  disabled={!isDone && !isActive}
                >
                  {isDone ? (
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  ) : (
                    <Icon className="w-3.5 h-3.5" />
                  )}
                  <span className="hidden sm:inline">{s.label}</span>
                </button>
                {i < STEPS.length - 1 && (
                  <ChevronRight className="w-4 h-4 text-muted-foreground mx-1" />
                )}
              </div>
            );
          })}
        </div>

        {/* Step 0: About LSP */}
        {step === 0 && (
          <div className="space-y-4">
            <Card className="border-red-200 bg-red-50">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Что такое LEGO® Serious Play®?</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <p>
                  <strong>LEGO Serious Play (LSP)</strong> — сертифицированная методология фасилитации,
                  в которой участники строят трёхмерные метафорические модели из LEGO и рассказывают
                  их истории. Руки «думают» вместе с головой — это активирует более глубокий и
                  честный диалог, чем обычные совещания.
                </p>
                <p>
                  Метод разработан в 1990-х годах совместно LEGO Group и профессором IMD
                  Йоханом Роосом. Сегодня его используют в командах по всему миру для стратегии,
                  инноваций, командного доверия и изменений.
                </p>
              </CardContent>
            </Card>

            <div className="grid sm:grid-cols-2 gap-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base flex items-center gap-2">
                    <span className="text-2xl">🔨</span> Четыре шага LSP
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-sm">
                  {[
                    ["1. Вопрос-вызов", "Фасилитатор задаёт вопрос для построения модели"],
                    ["2. Построй", "Каждый строит свою 3D-метафору из LEGO (молча, 3–10 мин)"],
                    ["3. Расскажи историю", "Каждый объясняет свою модель — что она значит"],
                    ["4. Вопросы и рефлексия", "Группа задаёт вопросы, углубляет смыслы"],
                  ].map(([title, desc]) => (
                    <div key={title} className="flex gap-2">
                      <span className="font-semibold shrink-0">{title}:</span>
                      <span className="text-muted-foreground">{desc}</span>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base flex items-center gap-2">
                    <span className="text-2xl">✅</span> Когда применять?
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-1.5 text-sm">
                  {[
                    "Стратегические сессии и формирование видения",
                    "Построение доверия в новой команде",
                    "Работа с ценностями и культурой организации",
                    "Решение сложных и «неудобных» проблем",
                    "Изменения и трансформация",
                    "Создание инноваций и новых продуктов",
                  ].map((item) => (
                    <p key={item} className="flex items-start gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-green-600 mt-0.5 shrink-0" />
                      {item}
                    </p>
                  ))}
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base flex items-center gap-2">
                    <span className="text-2xl">📋</span> Структура сессии
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-1.5 text-sm">
                  {[
                    ["Введение", "Что такое LSP, правила, цель (15 мин)"],
                    ["Разминка", "3 упражнения на освоение языка LEGO (30–45 мин)"],
                    ["Индивидуальные модели", "Каждый строит ответ на ключевой вопрос (45–60 мин)"],
                    ["Общая модель", "Группа создаёт единую коллективную модель (30–45 мин)"],
                    ["Связи и ландшафт", "Метафоры системы и взаимосвязей (20–30 мин)"],
                    ["Рефлексия и выводы", "Что открыл процесс? Следующие шаги (20 мин)"],
                  ].map(([phase, desc]) => (
                    <p key={phase} className="flex gap-1.5">
                      <span className="font-medium shrink-0">{phase}:</span>
                      <span className="text-muted-foreground">{desc}</span>
                    </p>
                  ))}
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base flex items-center gap-2">
                    <span className="text-2xl">⚠️</span> Важные принципы
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-1.5 text-sm">
                  {[
                    "Нет правильных и неправильных моделей",
                    "Только автор модели знает её истинный смысл",
                    "Вопросы задаются к модели, а не к человеку",
                    "Все строят — нет наблюдателей",
                    "100% участие — каждый голос важен",
                    "Метафора открывает то, что слова скрывают",
                  ].map((item) => (
                    <p key={item} className="flex items-start gap-1.5">
                      <span className="text-amber-500">•</span>
                      {item}
                    </p>
                  ))}
                </CardContent>
              </Card>
            </div>

            <div className="flex justify-end">
              <Button onClick={() => setStep(1)}>
                Начать проектирование <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            </div>
          </div>
        )}

        {/* Step 1: Context */}
        {step === 1 && (
          <Form {...form}>
            <form className="space-y-5">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Контекст команды и сессии</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <FormField
                    control={form.control}
                    name="teamContext"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Опишите команду и контекст</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Например: Команда из 12 руководителей среднего звена производственной компании. Работают вместе 2 года, есть напряжение из-за разных приоритетов отделов. Переходят на новую организационную структуру..."
                            className="min-h-28"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid sm:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="participantsCount"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Количество участников</FormLabel>
                          <FormControl>
                            <Input placeholder="Например: 10–15 человек" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="duration"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Продолжительность сессии</FormLabel>
                          <FormControl>
                            <Input placeholder="Например: 4 часа или полный день" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="sessionGoal"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Цель LSP-сессии</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Например: Сформировать общее видение стратегии на 2 года и договориться о приоритетах развития"
                            className="min-h-16"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>

              <div className="flex justify-between">
                <Button variant="outline" onClick={() => setStep(0)}>
                  <ChevronLeft className="w-4 h-4 mr-1" /> Назад
                </Button>
                <Button
                  onClick={() => {
                    form.trigger(["teamContext", "sessionGoal"]).then((ok) => {
                      if (ok) setStep(2);
                    });
                  }}
                >
                  Далее <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              </div>
            </form>
          </Form>
        )}

        {/* Step 2: Key Question + AI */}
        {step === 2 && (
          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleGenerate)} className="space-y-5">
              <Card className="border-amber-200 bg-amber-50">
                <CardHeader className="pb-2">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Lightbulb className="w-5 h-5 text-amber-600" />
                    Ключевой вопрос LSP
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-sm text-amber-800 space-y-1.5">
                  <p>Ключевой вопрос — сердце LSP-сессии. Он должен быть:</p>
                  <ul className="space-y-1 ml-3">
                    <li>• <strong>Открытым</strong> — не предполагать готового ответа</li>
                    <li>• <strong>Значимым</strong> — затрагивать всех участников</li>
                    <li>• <strong>Метафоричным</strong> — «Постройте модель, которая...»</li>
                    <li>• <strong>Не слишком узким и не слишком широким</strong></li>
                  </ul>
                  <p className="mt-2">
                    <strong>Примеры хороших вопросов:</strong>
                    {" "}«Постройте модель вашей команды через год» · «Что мешает нам двигаться вперёд?» ·
                    «Как выглядит идеальная версия нашего продукта?»
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-5">
                  <FormField
                    control={form.control}
                    name="keyQuestion"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-base">
                          Ключевой вопрос для построения моделей
                        </FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Например: Постройте модель того, как выглядит ваша команда сегодня и чего ей не хватает для достижения целей..."
                            className="min-h-24"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>

              <div className="flex justify-between">
                <Button variant="outline" type="button" onClick={() => setStep(1)}>
                  <ChevronLeft className="w-4 h-4 mr-1" /> Назад
                </Button>
                <Button type="submit" disabled={decompose.isPending} className="min-w-40">
                  {decompose.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin mr-2" />
                      AI анализирует...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 mr-2" />
                      Сгенерировать план
                    </>
                  )}
                </Button>
              </div>
            </form>
          </Form>
        )}

        {/* Step 3: Result */}
        {step === 3 && result && (
          <div className="space-y-5">
            <Card className="border-primary/30 bg-primary/5">
              <CardHeader className="pb-2">
                <CardTitle className="text-xl">{result.sessionTitle}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-foreground/80">{result.keyInsight}</p>
              </CardContent>
            </Card>

            {/* Sub-questions */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2">
                  <Lightbulb className="w-4 h-4 text-amber-500" />
                  Декомпозиция ключевого вопроса
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-muted-foreground mb-3">
                  AI разбил ключевой вопрос на подвопросы — они могут стать дополнительными
                  вопросами для построения или дебрифа:
                </p>
                <div className="space-y-2">
                  {result.subQuestions.map((q, i) => (
                    <div key={i} className="flex items-start gap-2 bg-amber-50 rounded-lg p-2.5">
                      <span className="text-amber-600 font-bold text-sm shrink-0">{i + 1}.</span>
                      <p className="text-sm">{q}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Build challenges */}
            <div>
              <h3 className="font-semibold text-base mb-3 flex items-center gap-2">
                <Blocks className="w-4 h-4 text-red-600" />
                Программа сессии — вопросы-вызовы для построения
              </h3>
              <div className="space-y-3">
                {result.buildChallenges.map((challenge, i) => {
                  const colorClass = getPhaseColor(challenge.phase);
                  return (
                    <Card key={i} className={`border ${colorClass}`}>
                      <CardHeader className="pb-2">
                        <div className="flex items-center justify-between">
                          <Badge variant="outline" className="text-xs">
                            {challenge.phase}
                          </Badge>
                          <span className="text-xs text-muted-foreground flex items-center gap-1">
                            <Clock className="w-3 h-3" /> {challenge.duration}
                          </span>
                        </div>
                        <CardTitle className="text-base mt-2 leading-snug">
                          «{challenge.question}»
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-2 pt-0">
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-1">
                            Инструкция участникам
                          </p>
                          <p className="text-sm">{challenge.instructions}</p>
                        </div>
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-1">
                            Вопросы для дебрифа
                          </p>
                          <p className="text-sm italic text-foreground/80">{challenge.debrief}</p>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              {/* Facilitator tips */}
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm flex items-center gap-1.5">
                    <span className="text-lg">💡</span> Советы фасилитатору
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-1.5">
                  {result.facilitatorTips.map((tip, i) => (
                    <p key={i} className="text-sm flex items-start gap-1.5">
                      <span className="text-amber-500 shrink-0 mt-0.5">•</span>
                      {tip}
                    </p>
                  ))}
                </CardContent>
              </Card>

              {/* Materials */}
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm flex items-center gap-1.5">
                    <span className="text-lg">📦</span> Необходимые материалы
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-1.5">
                  {result.materials.map((mat, i) => (
                    <p key={i} className="text-sm flex items-start gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-green-600 shrink-0 mt-0.5" />
                      {mat}
                    </p>
                  ))}
                </CardContent>
              </Card>
            </div>

            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setStep(2)}>
                <ChevronLeft className="w-4 h-4 mr-1" /> Изменить вопрос
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setResult(null);
                  setStep(0);
                  form.reset();
                }}
              >
                Новая сессия
              </Button>
              <Button onClick={() => window.print()}>Распечатать план</Button>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}

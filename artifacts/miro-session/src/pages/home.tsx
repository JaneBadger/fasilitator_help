import { useState, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useGenerateSession, useSaveSession, getListSessionsQueryKey, type SessionStructure } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";

import { Layout } from "@/components/layout";
import { SessionBlock } from "@/components/session-block";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Loader2, Wand2, Save, ArrowRight, BookOpen, Clock, Users } from "lucide-react";

const SESSION_TYPES = [
  { value: "командообразование", label: "Командообразование", emoji: "🤝" },
  { value: "стратегическая", label: "Стратегическая", emoji: "🎯" },
  { value: "решение болей", label: "Решение болей", emoji: "🔍" },
  { value: "генерация идей", label: "Генерация идей", emoji: "💡" },
  { value: "ретроспектива", label: "Ретроспектива", emoji: "🔄" },
  { value: "принятие решений", label: "Принятие решений", emoji: "⚖️" },
  { value: "планирование", label: "Планирование", emoji: "📋" },
  { value: "kickoff", label: "Kickoff / Запуск", emoji: "🚀" },
];

const generateSchema = z.object({
  briefTranscription: z.string().min(1, "Введите расшифровку брифа"),
  brief: z.string().min(1, "Введите бриф"),
  sessionWishes: z.string().min(1, "Введите пожелания по сессии"),
  sessionType: z.string().optional(),
});

const saveSchema = z.object({
  title: z.string().min(1, "Введите название сессии"),
});

export default function Home() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const resultsRef = useRef<HTMLDivElement>(null);

  const [structure, setStructure] = useState<SessionStructure | null>(null);
  const [saveDialogOpen, setSaveDialogOpen] = useState(false);

  const form = useForm<z.infer<typeof generateSchema>>({
    resolver: zodResolver(generateSchema),
    defaultValues: {
      briefTranscription: "",
      brief: "",
      sessionWishes: "",
      sessionType: "",
    },
  });

  const saveForm = useForm<z.infer<typeof saveSchema>>({
    resolver: zodResolver(saveSchema),
    defaultValues: {
      title: "",
    },
  });

  const generateMutation = useGenerateSession();
  const saveMutation = useSaveSession();

  const onSubmit = (data: z.infer<typeof generateSchema>) => {
    generateMutation.mutate(
      {
        data: {
          briefTranscription: data.briefTranscription,
          brief: data.brief,
          sessionWishes: data.sessionWishes,
          sessionType: data.sessionType || undefined,
        },
      },
      {
        onSuccess: (result) => {
          setStructure(result);
          toast({
            title: "Структура сессии сгенерирована",
            description: "Визуальная карта сессии готова.",
          });
          setTimeout(() => {
            resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
          }, 100);
        },
        onError: (error) => {
          toast({
            title: "Ошибка генерации",
            description: error.message || "Произошла непредвиденная ошибка.",
            variant: "destructive",
          });
        },
      }
    );
  };

  const onSave = (data: z.infer<typeof saveSchema>) => {
    if (!structure) return;

    const formData = form.getValues();

    saveMutation.mutate(
      {
        data: {
          title: data.title,
          briefTranscription: formData.briefTranscription,
          brief: formData.brief,
          sessionWishes: formData.sessionWishes,
          structure: structure,
        },
      },
      {
        onSuccess: (saved) => {
          setSaveDialogOpen(false);
          toast({
            title: "Сессия сохранена",
            description: "Вы можете найти её в истории.",
          });
          queryClient.invalidateQueries({ queryKey: getListSessionsQueryKey() });
          setLocation(`/history/${saved.id}`);
        },
        onError: (error) => {
          toast({
            title: "Ошибка сохранения",
            description: error.message || "Произошла непредвиденная ошибка.",
            variant: "destructive",
          });
        },
      }
    );
  };

  return (
    <Layout>
      <div className="max-w-5xl mx-auto space-y-12 pb-24">

        {/* Header */}
        <section className="text-center space-y-4 pt-12 pb-8">
          <div className="inline-flex items-center justify-center p-3 bg-primary/10 text-primary rounded-2xl mb-4">
            <Wand2 className="w-8 h-8" />
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-foreground">
            Планировщик сессий
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Загрузите материалы брифа и пожелания — получите готовую структуру сессии в стиле Miro-фреймворков.
          </p>
        </section>

        {/* Форма */}
        <Card className="border-2 shadow-lg relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-primary to-accent"></div>
          <CardHeader className="pb-4">
            <CardTitle className="text-2xl">Материалы сессии</CardTitle>
            <CardDescription className="text-base">
              Вставьте расшифровку, бриф и пожелания — ИИ разберёт контекст и выстроит структуру по методам фасилитации.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">

                {/* Session Type Selector */}
                <FormField
                  control={form.control}
                  name="sessionType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-base font-semibold">Тип сессии</FormLabel>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-1">
                        {SESSION_TYPES.map((type) => (
                          <button
                            key={type.value}
                            type="button"
                            onClick={() =>
                              field.onChange(
                                field.value === type.value ? "" : type.value
                              )
                            }
                            className={`flex items-center gap-2 px-3 py-2.5 rounded-lg border text-sm font-medium transition-all text-left ${
                              field.value === type.value
                                ? "bg-primary text-primary-foreground border-primary shadow-sm"
                                : "bg-muted/30 border-border hover:bg-muted hover:border-primary/40"
                            }`}
                          >
                            <span className="text-base leading-none">{type.emoji}</span>
                            <span className="leading-tight">{type.label}</span>
                          </button>
                        ))}
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="briefTranscription"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-base font-semibold">Расшифровка брифа</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Вставьте сюда сырую расшифровку встречи с клиентом..."
                            className="min-h-[200px] resize-y bg-muted/30 focus:bg-background transition-colors"
                            data-testid="input-transcription"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="brief"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-base font-semibold">Сам бриф</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Вставьте сюда структурированный документ брифа..."
                            className="min-h-[200px] resize-y bg-muted/30 focus:bg-background transition-colors"
                            data-testid="input-brief"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="sessionWishes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-base font-semibold">Пожелания по сессии</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Чего должна достичь сессия? Какие фреймворки использовать? Есть ли ограничения?"
                          className="min-h-[120px] resize-y bg-muted/30 focus:bg-background transition-colors"
                          data-testid="input-wishes"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex justify-end pt-4">
                  <Button
                    type="submit"
                    size="lg"
                    className="w-full md:w-auto text-lg px-8 py-6 shadow-xl hover:shadow-2xl transition-all"
                    disabled={generateMutation.isPending}
                    data-testid="button-generate"
                  >
                    {generateMutation.isPending ? (
                      <>
                        <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                        Выстраиваю структуру...
                      </>
                    ) : (
                      <>
                        <Wand2 className="w-5 h-5 mr-2" />
                        Сгенерировать структуру сессии
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>

        {/* Результаты */}
        {structure && (
          <div ref={resultsRef} className="space-y-8 pt-12 animate-in fade-in slide-in-from-bottom-8 duration-700">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b-2">
              <div className="space-y-3">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary text-secondary-foreground text-sm font-bold tracking-wide uppercase">
                  <Save className="w-4 h-4" />
                  Готовая структура
                </div>
                <h2 className="text-3xl md:text-4xl font-black text-foreground">{structure.title}</h2>
              </div>

              <Dialog open={saveDialogOpen} onOpenChange={setSaveDialogOpen}>
                <DialogTrigger asChild>
                  <Button size="lg" className="shadow-md" data-testid="button-save-dialog">
                    <Save className="w-5 h-5 mr-2" />
                    Сохранить в историю
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-md">
                  <DialogHeader>
                    <DialogTitle>Сохранить структуру сессии</DialogTitle>
                    <DialogDescription>
                      Дайте сессии название, чтобы легко найти её позже.
                    </DialogDescription>
                  </DialogHeader>
                  <Form {...saveForm}>
                    <form onSubmit={saveForm.handleSubmit(onSave)} className="space-y-4">
                      <FormField
                        control={saveForm.control}
                        name="title"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Название сессии</FormLabel>
                            <FormControl>
                              <Input placeholder="например: Стратегическая сессия Q3" data-testid="input-save-title" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <DialogFooter>
                        <Button
                          type="submit"
                          disabled={saveMutation.isPending}
                          data-testid="button-save-submit"
                        >
                          {saveMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                          Сохранить
                        </Button>
                      </DialogFooter>
                    </form>
                  </Form>
                </DialogContent>
              </Dialog>
            </div>

            {/* Обзорная карточка */}
            <Card className="bg-card shadow-sm border-border">
              <CardContent className="p-6 md:p-8">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  <div className="col-span-2 space-y-4">
                    <h3 className="text-lg font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                      <BookOpen className="w-5 h-5" />
                      Цель сессии
                    </h3>
                    <p className="text-xl text-foreground font-medium leading-relaxed">
                      {structure.goal}
                    </p>
                  </div>

                  <div className="space-y-6 border-l pl-8">
                    <div className="space-y-2">
                      <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                        <Clock className="w-4 h-4" />
                        Общая длительность
                      </h3>
                      <div className="text-2xl font-black text-foreground">
                        {structure.totalDuration}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                        <Users className="w-4 h-4" />
                        Участники
                      </h3>
                      <div className="text-lg font-medium text-foreground">
                        {structure.participants}
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Таймлайн */}
            <div className="pt-8">
              <h3 className="text-2xl font-bold mb-8 flex items-center gap-3">
                <ArrowRight className="w-6 h-6 text-primary" />
                Структура сессии
              </h3>

              <div className="relative pl-4 md:pl-8 space-y-8 before:absolute before:inset-0 before:ml-10 md:before:ml-14 before:-translate-x-px md:before:translate-x-0 before:h-full before:w-1 before:bg-gradient-to-b before:from-border before:via-border/50 before:to-transparent">
                {structure.blocks.map((block, index) => (
                  <SessionBlock key={block.id || index} block={block} index={index} />
                ))}
              </div>
            </div>

          </div>
        )}
      </div>
    </Layout>
  );
}

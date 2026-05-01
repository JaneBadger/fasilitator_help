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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Wand2, Save, Monitor, Users2, BookOpen, Clock, Users, ArrowRight, FileDown, HelpCircle, Blocks } from "lucide-react";
import { Link } from "wouter";
import type { SessionBlock as SessionBlockType } from "@workspace/api-client-react";

const SESSION_TYPES = [
  { value: "командная сессия", label: "Командная сессия", emoji: "👥" },
  { value: "стратегическая", label: "Стратегическая", emoji: "🎯" },
  { value: "ретроспектива", label: "Ретроспектива", emoji: "🔄" },
  { value: "командное ретро", label: "Командное ретро", emoji: "♻️" },
  { value: "планирование квартала", label: "Планирование квартала", emoji: "📆" },
  { value: "груминг задач", label: "Груминг задач", emoji: "🗂️" },
  { value: "генерация идей", label: "Генерация идей", emoji: "💡" },
  { value: "командообразование", label: "Командообразование", emoji: "🤝" },
  { value: "обратная связь команде", label: "Обратная связь команде", emoji: "💬" },
  { value: "one to one", label: "One to One", emoji: "🧑‍🤝‍🧑" },
  { value: "информационная встреча", label: "Информационная встреча", emoji: "📢" },
  { value: "принятие решений", label: "Принятие решений", emoji: "⚖️" },
  { value: "kickoff", label: "Kickoff / Запуск", emoji: "🚀" },
  { value: "решение проблем", label: "Решение проблем", emoji: "🔍" },
  { value: "другое", label: "Другое", emoji: "✨" },
];

const generateSchema = z.object({
  briefTranscription: z.string().min(1, "Введите расшифровку брифа"),
  brief: z.string().min(1, "Введите бриф"),
  sessionWishes: z.string().min(1, "Введите пожелания по сессии"),
  sessionType: z.string().optional(),
  format: z.enum(["online", "offline"]).default("online"),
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
  const [generatedFormat, setGeneratedFormat] = useState<"online" | "offline">("online");

  const form = useForm<z.infer<typeof generateSchema>>({
    resolver: zodResolver(generateSchema),
    defaultValues: {
      briefTranscription: "",
      brief: "",
      sessionWishes: "",
      sessionType: "",
      format: "online",
    },
  });

  const saveForm = useForm<z.infer<typeof saveSchema>>({
    resolver: zodResolver(saveSchema),
    defaultValues: {
      title: "",
    },
  });

  const updateBlock = (index: number, updated: SessionBlockType) => {
    if (!structure) return;
    const newBlocks = structure.blocks.map((b, i) => (i === index ? updated : b));
    setStructure({ ...structure, blocks: newBlocks });
  };

  const exportPDF = async () => {
    if (!structure) return;
    const { jsPDF } = await import("jspdf");
    const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
    const W = 210;
    const margin = 16;
    const cw = W - 2 * margin;
    let y = margin;

    const nl = (extra = 5) => {
      y += extra;
    };

    const addLine = (
      text: string,
      opts: { size?: number; bold?: boolean; color?: [number, number, number]; maxW?: number } = {}
    ) => {
      const { size = 10, bold = false, color = [30, 30, 30], maxW = cw } = opts;
      doc.setFontSize(size);
      doc.setFont("helvetica", bold ? "bold" : "normal");
      doc.setTextColor(...color);
      const lines = doc.splitTextToSize(text, maxW) as string[];
      lines.forEach((line) => {
        if (y > 280) {
          doc.addPage();
          y = margin;
        }
        doc.text(line, margin, y);
        y += size * 0.4 + 1.5;
      });
    };

    doc.setFillColor(59, 91, 219);
    doc.rect(0, 0, W, 36, "F");
    doc.setFontSize(18);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(255, 255, 255);
    const titleLines = doc.splitTextToSize(structure.title, cw) as string[];
    titleLines.forEach((l, i) => {
      doc.text(l, margin, 14 + i * 8);
    });
    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(180, 200, 255);
    doc.text(
      `${generatedFormat === "online" ? "Онлайн" : "Офлайн"} · ${structure.totalDuration} · ${structure.participants}`,
      margin,
      32
    );
    y = 46;

    addLine("Цель сессии", { size: 11, bold: true, color: [59, 91, 219] });
    nl(1);
    addLine(structure.goal, { size: 10 });
    nl(8);

    structure.blocks.forEach((block, idx) => {
      if (y > 240) {
        doc.addPage();
        y = margin;
      }
      doc.setFillColor(245, 247, 255);
      const blockH = 8;
      doc.roundedRect(margin - 4, y - 5, cw + 8, blockH, 2, 2, "F");
      doc.setFillColor(59, 91, 219);
      doc.rect(margin - 4, y - 5, 3, blockH, "F");

      doc.setFontSize(11);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(30, 30, 30);
      doc.text(`${idx + 1}. ${block.title}`, margin + 2, y);
      doc.setFontSize(8);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(100, 100, 120);
      const meta = [block.framework, block.duration].filter(Boolean).join(" · ");
      doc.text(meta, margin + 2, y + 4);
      y += blockH + 3;

      if (block.purpose) {
        addLine("Цель блока:", { size: 9, bold: true, color: [80, 80, 100] });
        addLine(block.purpose, { size: 9 });
        nl(2);
      }
      if (block.instructions) {
        addLine("Инструкции фасилитатору:", { size: 9, bold: true, color: [80, 80, 100] });
        addLine(block.instructions, { size: 9 });
        nl(2);
      }
      nl(4);
    });

    const safe = structure.title.replace(/[^a-zA-Zа-яА-Я0-9\s]/g, "").trim().replace(/\s+/g, "_");
    doc.save(`${safe || "session"}.pdf`);
    toast({ title: "PDF сохранён", description: `${safe || "session"}.pdf` });
  };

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
          format: data.format,
        },
      },
      {
        onSuccess: (result) => {
          setStructure(result);
          setGeneratedFormat(data.format);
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
      <div className="max-w-5xl mx-auto space-y-6 pb-24">

        {/* Header */}
        <section className="text-center space-y-3 pt-6 pb-4">
          <div className="inline-flex items-center justify-center p-2.5 bg-primary/10 text-primary rounded-2xl mb-2">
            <Wand2 className="w-7 h-7" />
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-foreground">
            Планировщик сессий
          </h1>
          <p className="text-base text-muted-foreground max-w-2xl mx-auto">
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

                {/* Online / Offline toggle */}
                <FormField
                  control={form.control}
                  name="format"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-base font-semibold">Формат сессии</FormLabel>
                      <div className="flex gap-3 mt-1">
                        <button
                          type="button"
                          onClick={() => field.onChange("online")}
                          className={`flex-1 flex flex-col items-center gap-2 py-4 px-4 rounded-xl border-2 transition-all ${
                            field.value === "online"
                              ? "bg-blue-50 border-blue-500 shadow-sm"
                              : "bg-muted/30 border-border hover:border-blue-300"
                          }`}
                        >
                          <Monitor className={`w-7 h-7 ${field.value === "online" ? "text-blue-500" : "text-muted-foreground"}`} />
                          <div className="text-center">
                            <p className={`font-semibold text-sm ${field.value === "online" ? "text-blue-700" : "text-foreground"}`}>
                              Онлайн
                            </p>
                            <p className="text-xs text-muted-foreground mt-0.5">Miro-визуал, цифровые инструменты</p>
                          </div>
                          {field.value === "online" && (
                            <span className="text-xs bg-blue-500 text-white px-2 py-0.5 rounded-full font-medium">Выбрано</span>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => field.onChange("offline")}
                          className={`flex-1 flex flex-col items-center gap-2 py-4 px-4 rounded-xl border-2 transition-all ${
                            field.value === "offline"
                              ? "bg-amber-50 border-amber-500 shadow-sm"
                              : "bg-muted/30 border-border hover:border-amber-300"
                          }`}
                        >
                          <Users2 className={`w-7 h-7 ${field.value === "offline" ? "text-amber-500" : "text-muted-foreground"}`} />
                          <div className="text-center">
                            <p className={`font-semibold text-sm ${field.value === "offline" ? "text-amber-700" : "text-foreground"}`}>
                              Офлайн
                            </p>
                            <p className="text-xs text-muted-foreground mt-0.5">Физические материалы, описание методов</p>
                          </div>
                          {field.value === "offline" && (
                            <span className="text-xs bg-amber-500 text-white px-2 py-0.5 rounded-full font-medium">Выбрано</span>
                          )}
                        </button>
                      </div>
                    </FormItem>
                  )}
                />

                {/* Session Type Selector */}
                <FormField
                  control={form.control}
                  name="sessionType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-base font-semibold">Тип сессии</FormLabel>
                      <Select
                        value={field.value ?? ""}
                        onValueChange={(val) => field.onChange(val === "__clear__" ? "" : val)}
                      >
                        <FormControl>
                          <SelectTrigger className="bg-muted/30 focus:bg-background transition-colors">
                            <SelectValue placeholder="Выберите тип сессии...">
                              {field.value
                                ? (() => {
                                    const found = SESSION_TYPES.find((t) => t.value === field.value);
                                    return found ? `${found.emoji} ${found.label}` : field.value;
                                  })()
                                : undefined}
                            </SelectValue>
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="__clear__" className="text-muted-foreground italic">
                            — Не выбрано
                          </SelectItem>
                          {SESSION_TYPES.map((type) => (
                            <SelectItem key={type.value} value={type.value}>
                              <span className="flex items-center gap-2">
                                <span>{type.emoji}</span>
                                <span>{type.label}</span>
                              </span>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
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

                <div className="flex justify-end pt-2">
                  <Button
                    type="submit"
                    size="lg"
                    className="w-full sm:w-auto shadow-md hover:shadow-lg transition-all"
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

        {/* Быстрый доступ к инструментам */}
        <div className="grid sm:grid-cols-2 gap-4">
          <Link href="/questions">
            <div className="group flex items-start gap-4 p-5 rounded-2xl border-2 border-border hover:border-primary/40 bg-card hover:bg-primary/5 transition-all cursor-pointer shadow-sm hover:shadow-md">
              <div className="p-2.5 rounded-xl bg-violet-100 group-hover:bg-violet-200 transition-colors shrink-0">
                <HelpCircle className="w-6 h-6 text-violet-600" />
              </div>
              <div>
                <h3 className="font-bold text-base text-foreground">Генерация вопросов</h3>
                <p className="text-sm text-muted-foreground mt-0.5">
                  ИИ создаст ключевой вопрос и набор из 5 типов вопросов по технологии фасилитации
                </p>
                <span className="inline-flex items-center gap-1 mt-2 text-xs font-medium text-primary">
                  Открыть <ArrowRight className="w-3 h-3" />
                </span>
              </div>
            </div>
          </Link>
          <Link href="/lsp">
            <div className="group flex items-start gap-4 p-5 rounded-2xl border-2 border-border hover:border-red-400/60 bg-card hover:bg-red-50/50 transition-all cursor-pointer shadow-sm hover:shadow-md">
              <div className="p-2.5 rounded-xl bg-red-100 group-hover:bg-red-200 transition-colors shrink-0">
                <Blocks className="w-6 h-6 text-red-600" />
              </div>
              <div>
                <h3 className="font-bold text-base text-foreground">LEGO® Serious Play®</h3>
                <p className="text-sm text-muted-foreground mt-0.5">
                  Проектирование LSP-сессии: 4 раунда AS IS / TO BE, ключевые вопросы и план фасилитатора
                </p>
                <span className="inline-flex items-center gap-1 mt-2 text-xs font-medium text-red-600">
                  Открыть <ArrowRight className="w-3 h-3" />
                </span>
              </div>
            </div>
          </Link>
        </div>

        {/* Результаты */}
        {structure && (
          <div ref={resultsRef} className="space-y-8 pt-12 animate-in fade-in slide-in-from-bottom-8 duration-700">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b-2">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary text-secondary-foreground text-sm font-bold tracking-wide uppercase">
                    <Save className="w-4 h-4" />
                    Готовая структура
                  </div>
                  <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-semibold ${
                    generatedFormat === "online"
                      ? "bg-blue-100 text-blue-700"
                      : "bg-amber-100 text-amber-700"
                  }`}>
                    {generatedFormat === "online" ? <Monitor className="w-3.5 h-3.5" /> : <Users2 className="w-3.5 h-3.5" />}
                    {generatedFormat === "online" ? "Онлайн" : "Офлайн"}
                  </div>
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
                  <SessionBlock
                    key={block.id || index}
                    block={block}
                    index={index}
                    onUpdate={(updated) => updateBlock(index, updated)}
                  />
                ))}
              </div>
            </div>

            {/* Bottom action bar */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-10 pb-4 border-t border-border/50">
              <Button
                size="lg"
                variant="outline"
                className="w-full sm:w-auto gap-2"
                onClick={exportPDF}
              >
                <FileDown className="w-5 h-5" />
                Выгрузить в PDF
              </Button>

              <Dialog open={saveDialogOpen} onOpenChange={setSaveDialogOpen}>
                <DialogTrigger asChild>
                  <Button size="lg" className="w-full sm:w-auto gap-2 shadow-md" data-testid="button-save-dialog-bottom">
                    <Save className="w-5 h-5" />
                    Сохранить в базу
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
                              <Input placeholder="например: Стратегическая сессия Q3" data-testid="input-save-title-bottom" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <DialogFooter>
                        <Button
                          type="submit"
                          disabled={saveMutation.isPending}
                          data-testid="button-save-submit-bottom"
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

          </div>
        )}
      </div>
    </Layout>
  );
}

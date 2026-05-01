import { useState } from "react";
import { useParams, Link } from "wouter";
import { useGetSession, getGetSessionQueryKey, getListSessionsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { ru } from "date-fns/locale";
import {
  ArrowLeft, Clock, Users, BookOpen, Pencil, X, Save, Loader2,
  FileDown, Mail, Copy, Check, ChevronDown, ChevronUp,
} from "lucide-react";

import { Layout } from "@/components/layout";
import { SessionBlock } from "@/components/session-block";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import type { SessionBlock as SessionBlockType, SessionStructure } from "@workspace/api-client-react";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

interface InviteForm {
  date: string;
  timeStart: string;
  timeGather: string;
  place: string;
  workFormat: string;
  preparation: string;
}

function buildInvitation(title: string, structure: SessionStructure, form: InviteForm): string {
  const agenda = structure.blocks
    .map((b, i) => `  ${i + 1}. ${b.title}${b.duration ? ` (${b.duration})` : ""}`)
    .join("\n");

  const formatLabel =
    form.workFormat === "miro"
      ? "Онлайн — Miro"
      : form.workFormat === "zoom"
      ? "Онлайн — Zoom/Meet"
      : form.workFormat === "offline"
      ? "Офлайн"
      : form.workFormat;

  const lines: string[] = [];
  lines.push(`📋 ПРИГЛАШЕНИЕ НА СЕССИЮ`);
  lines.push(`«${title}»`);
  lines.push(``);
  lines.push(`━━━━━━━━━━━━━━━━━━━━━━`);
  if (form.date) lines.push(`📅 Дата: ${form.date}`);
  if (form.timeGather) lines.push(`🚪 Сбор: ${form.timeGather}`);
  if (form.timeStart) lines.push(`▶️ Начало: ${form.timeStart}`);
  lines.push(`⏱ Продолжительность: ${structure.totalDuration}`);
  if (form.place) lines.push(`📍 Место: ${form.place}`);
  if (form.workFormat) lines.push(`💻 Формат: ${formatLabel}`);
  lines.push(``);
  lines.push(`🎯 ЦЕЛЬ СЕССИИ`);
  lines.push(structure.goal);
  lines.push(``);
  lines.push(`📌 ПОВЕСТКА`);
  lines.push(agenda);
  lines.push(``);
  if (structure.participants) {
    lines.push(`👥 УЧАСТНИКИ`);
    lines.push(structure.participants);
    lines.push(``);
  }
  if (form.preparation) {
    lines.push(`📦 ЧТО НУЖНО ПОДГОТОВИТЬ`);
    lines.push(form.preparation);
    lines.push(``);
  }
  lines.push(`━━━━━━━━━━━━━━━━━━━━━━`);
  lines.push(`Если у вас есть вопросы — напишите организатору.`);
  lines.push(`Ждём вас! 🙌`);

  return lines.join("\n");
}

function InviteDialog({
  title,
  structure,
}: {
  title: string;
  structure: SessionStructure;
}) {
  const { toast } = useToast();
  const [form, setForm] = useState<InviteForm>({
    date: "",
    timeStart: "",
    timeGather: "",
    place: "",
    workFormat: "",
    preparation: "",
  });
  const [generated, setGenerated] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [showPreview, setShowPreview] = useState(true);

  const set = (key: keyof InviteForm) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const generate = () => {
    const text = buildInvitation(title, structure, form);
    setGenerated(text);
    setShowPreview(true);
  };

  const copyText = async () => {
    if (!generated) return;
    try {
      await navigator.clipboard.writeText(generated);
      setCopied(true);
      toast({ title: "Скопировано!", description: "Текст приглашения скопирован в буфер обмена." });
      setTimeout(() => setCopied(false), 2500);
    } catch {
      toast({ title: "Ошибка", description: "Не удалось скопировать текст.", variant: "destructive" });
    }
  };

  const FORMAT_OPTIONS = [
    { value: "miro", label: "🖥️ Онлайн — Miro" },
    { value: "zoom", label: "🎥 Онлайн — Zoom / Meet" },
    { value: "offline", label: "🏢 Офлайн" },
  ];

  return (
    <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
      <DialogHeader>
        <DialogTitle className="flex items-center gap-2 text-lg">
          <Mail className="w-5 h-5 text-primary" />
          Создать приглашение для участников
        </DialogTitle>
      </DialogHeader>

      <div className="space-y-5 mt-2">
        {/* Форма */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-sm font-medium">📅 Дата</label>
            <Input type="date" value={form.date} onChange={set("date")} />
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium">🚪 Время сбора</label>
            <Input type="time" value={form.timeGather} onChange={set("timeGather")} placeholder="09:45" />
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium">▶️ Начало сессии</label>
            <Input type="time" value={form.timeStart} onChange={set("timeStart")} placeholder="10:00" />
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium">💻 Формат работы</label>
            <select
              value={form.workFormat}
              onChange={set("workFormat")}
              className="w-full h-9 rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            >
              <option value="">Выберите формат...</option>
              {FORMAT_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2 space-y-1.5">
            <label className="text-sm font-medium">📍 Место / ссылка</label>
            <Input
              value={form.place}
              onChange={set("place")}
              placeholder="Конференц-зал А, ссылка Zoom или Miro-доска..."
            />
          </div>
          <div className="sm:col-span-2 space-y-1.5">
            <label className="text-sm font-medium">📦 Что нужно подготовить</label>
            <Textarea
              value={form.preparation}
              onChange={set("preparation")}
              placeholder="Ноутбук, ноутбук с Miro, прочитать материалы X, заполнить опрос по ссылке..."
              className="min-h-[80px] resize-none"
            />
          </div>
        </div>

        <Button onClick={generate} className="w-full">
          <Mail className="w-4 h-4 mr-2" />
          Сформировать приглашение
        </Button>

        {/* Превью приглашения */}
        {generated && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <button
                className="flex items-center gap-1.5 text-sm font-semibold text-foreground"
                onClick={() => setShowPreview((v) => !v)}
              >
                {showPreview ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                Текст приглашения
                <Badge variant="secondary" className="ml-1 text-xs">готово</Badge>
              </button>
              <Button
                size="sm"
                variant={copied ? "secondary" : "default"}
                onClick={copyText}
                className="gap-1.5"
              >
                {copied ? (
                  <><Check className="w-4 h-4" /> Скопировано</>
                ) : (
                  <><Copy className="w-4 h-4" /> Копировать текст</>
                )}
              </Button>
            </div>

            {showPreview && (
              <pre className="whitespace-pre-wrap text-sm font-mono bg-muted/60 border rounded-xl p-4 leading-relaxed select-all text-foreground overflow-x-auto">
                {generated}
              </pre>
            )}
          </div>
        )}
      </div>
    </DialogContent>
  );
}

export default function ViewSession() {
  const params = useParams<{ id: string }>();
  const sessionId = params.id ? parseInt(params.id, 10) : 0;
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [editTitle, setEditTitle] = useState("");
  const [editStructure, setEditStructure] = useState<SessionStructure | null>(null);
  const [inviteOpen, setInviteOpen] = useState(false);

  const { data: session, isLoading, error } = useGetSession(sessionId, {
    query: {
      enabled: !!sessionId,
      queryKey: getGetSessionQueryKey(sessionId),
    },
  });

  const startEditing = () => {
    if (!session) return;
    setEditTitle(session.title);
    setEditStructure(session.structure as SessionStructure);
    setIsEditing(true);
  };

  const cancelEditing = () => {
    setIsEditing(false);
    setEditTitle("");
    setEditStructure(null);
  };

  const updateBlock = (index: number, updated: SessionBlockType) => {
    if (!editStructure) return;
    const newBlocks = editStructure.blocks.map((b, i) => (i === index ? updated : b));
    setEditStructure({ ...editStructure, blocks: newBlocks });
  };

  const saveChanges = async () => {
    if (!session || !editStructure) return;
    setIsSaving(true);
    try {
      const res = await fetch(`${BASE}/api/session/history/${sessionId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ title: editTitle, structure: editStructure }),
      });
      if (!res.ok) throw new Error("Ошибка сохранения");
      await queryClient.invalidateQueries({ queryKey: getGetSessionQueryKey(sessionId) });
      await queryClient.invalidateQueries({ queryKey: getListSessionsQueryKey() });
      setIsEditing(false);
      toast({ title: "Сохранено", description: "Изменения успешно сохранены." });
    } catch {
      toast({ title: "Ошибка", description: "Не удалось сохранить изменения.", variant: "destructive" });
    } finally {
      setIsSaving(false);
    }
  };

  const exportPDF = async () => {
    if (!session) return;
    const structure = isEditing && editStructure ? editStructure : session.structure as SessionStructure;
    const title = isEditing ? editTitle : session.title;
    const { jsPDF } = await import("jspdf");
    const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
    const W = 210;
    const margin = 16;
    const cw = W - 2 * margin;
    let y = margin;

    const addLine = (text: string, opts: { size?: number; bold?: boolean; color?: [number, number, number] } = {}) => {
      const { size = 10, bold = false, color = [30, 30, 30] } = opts;
      doc.setFontSize(size);
      doc.setFont("helvetica", bold ? "bold" : "normal");
      doc.setTextColor(...color);
      const lines = doc.splitTextToSize(text, cw) as string[];
      lines.forEach((line) => {
        if (y > 280) { doc.addPage(); y = margin; }
        doc.text(line, margin, y);
        y += size * 0.4 + 1.5;
      });
    };

    doc.setFillColor(59, 91, 219);
    doc.rect(0, 0, W, 36, "F");
    doc.setFontSize(18);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(255, 255, 255);
    const titleLines = doc.splitTextToSize(title, cw) as string[];
    titleLines.forEach((l, i) => doc.text(l, margin, 14 + i * 8));
    y = 46;

    addLine("Цель сессии", { size: 11, bold: true, color: [59, 91, 219] });
    y += 1;
    addLine(structure.goal, { size: 10 });
    y += 8;

    structure.blocks.forEach((block, idx) => {
      if (y > 240) { doc.addPage(); y = margin; }
      doc.setFillColor(245, 247, 255);
      doc.roundedRect(margin - 4, y - 5, cw + 8, 8, 2, 2, "F");
      doc.setFillColor(59, 91, 219);
      doc.rect(margin - 4, y - 5, 3, 8, "F");
      doc.setFontSize(11);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(30, 30, 30);
      doc.text(`${idx + 1}. ${block.title}`, margin + 2, y);
      doc.setFontSize(8);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(100, 100, 120);
      doc.text([block.framework, block.duration].filter(Boolean).join(" · "), margin + 2, y + 4);
      y += 11;
      if (block.purpose) { addLine("Цель:", { size: 9, bold: true, color: [80, 80, 100] }); addLine(block.purpose, { size: 9 }); y += 2; }
      if (block.instructions) { addLine("Инструкции:", { size: 9, bold: true, color: [80, 80, 100] }); addLine(block.instructions, { size: 9 }); y += 2; }
      y += 4;
    });

    const safe = title.replace(/[^a-zA-Zа-яА-Я0-9\s]/g, "").trim().replace(/\s+/g, "_");
    doc.save(`${safe || "session"}.pdf`);
    toast({ title: "PDF сохранён" });
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="max-w-5xl mx-auto space-y-8 animate-pulse">
          <Skeleton className="h-12 w-1/2" />
          <Skeleton className="h-48 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
      </Layout>
    );
  }

  if (error || !session) {
    return (
      <Layout>
        <div className="max-w-5xl mx-auto text-center space-y-6 py-12">
          <h2 className="text-2xl font-bold text-destructive">Сессия не найдена</h2>
          <p className="text-muted-foreground">Эта сессия не существует или была удалена.</p>
          <Link href="/history"><Button>Вернуться к сценариям</Button></Link>
        </div>
      </Layout>
    );
  }

  const displayStructure = isEditing && editStructure ? editStructure : session.structure as SessionStructure;
  const displayTitle = isEditing ? editTitle : session.title;

  return (
    <Layout>
      <div className="max-w-5xl mx-auto space-y-8 pb-24">

        {/* Шапка */}
        <div className="flex flex-col gap-4 pb-6 border-b-2">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-2 flex-1 min-w-0">
              <Link href="/history">
                <Button variant="ghost" size="sm" className="-ml-2 text-muted-foreground">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Мои сценарии
                </Button>
              </Link>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary text-secondary-foreground text-sm font-bold tracking-wide uppercase">
                {format(new Date(session.createdAt), "d MMMM yyyy", { locale: ru })}
              </div>
              {isEditing ? (
                <Input
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="text-2xl font-black h-auto py-2 px-3 border-2 border-primary/40 mt-1"
                />
              ) : (
                <h1 className="text-3xl md:text-4xl font-black text-foreground">{displayTitle}</h1>
              )}
            </div>

            {/* Кнопки */}
            <div className="flex flex-wrap items-center gap-2 shrink-0 pt-8">
              {isEditing ? (
                <>
                  <Button variant="outline" size="sm" onClick={cancelEditing} disabled={isSaving}>
                    <X className="w-4 h-4 mr-1" /> Отменить
                  </Button>
                  <Button size="sm" onClick={saveChanges} disabled={isSaving}>
                    {isSaving ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : <Save className="w-4 h-4 mr-1" />}
                    Сохранить
                  </Button>
                </>
              ) : (
                <>
                  <Button variant="outline" size="sm" onClick={exportPDF}>
                    <FileDown className="w-4 h-4 mr-1" /> PDF
                  </Button>
                  <Button variant="outline" size="sm" onClick={startEditing}>
                    <Pencil className="w-4 h-4 mr-1" /> Редактировать
                  </Button>
                  <Dialog open={inviteOpen} onOpenChange={setInviteOpen}>
                    <DialogTrigger asChild>
                      <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700 text-white">
                        <Mail className="w-4 h-4 mr-1" /> Создать приглашение
                      </Button>
                    </DialogTrigger>
                    <InviteDialog title={displayTitle} structure={displayStructure} />
                  </Dialog>
                </>
              )}
            </div>
          </div>

          {isEditing && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 flex items-center gap-2">
              <Pencil className="w-4 h-4 shrink-0" />
              Режим редактирования — измените название и содержимое блоков. Нажмите «Сохранить» когда закончите.
            </div>
          )}
        </div>

        {/* Обзорная карточка */}
        <Card className="bg-card shadow-sm">
          <CardContent className="p-6 md:p-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="col-span-2 space-y-3">
                <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                  <BookOpen className="w-4 h-4" /> Цель сессии
                </h3>
                <p className="text-lg text-foreground font-medium leading-relaxed">{displayStructure.goal}</p>
              </div>
              <div className="space-y-5 md:border-l md:pl-8">
                <div className="space-y-1">
                  <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" /> Длительность
                  </h3>
                  <div className="text-2xl font-black">{displayStructure.totalDuration}</div>
                </div>
                <div className="space-y-1">
                  <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5" /> Участники
                  </h3>
                  <div className="text-sm font-medium">{displayStructure.participants}</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Блоки */}
        <div className="pt-2">
          <h3 className="text-2xl font-bold mb-6">Структура сессии</h3>
          <div className="relative pl-4 md:pl-8 space-y-8 before:absolute before:inset-0 before:ml-10 md:before:ml-14 before:-translate-x-px md:before:translate-x-0 before:h-full before:w-1 before:bg-gradient-to-b before:from-border before:via-border/50 before:to-transparent">
            {displayStructure.blocks.map((block, index) => (
              <SessionBlock
                key={block.id || index}
                block={block}
                index={index}
                onUpdate={isEditing ? (updated) => updateBlock(index, updated) : undefined}
              />
            ))}
          </div>
        </div>

        {/* Нижние кнопки при редактировании */}
        {isEditing && (
          <div className="flex items-center justify-end gap-3 pt-6 border-t">
            <Button variant="outline" onClick={cancelEditing} disabled={isSaving}>
              <X className="w-4 h-4 mr-1" /> Отменить
            </Button>
            <Button onClick={saveChanges} disabled={isSaving} className="min-w-36">
              {isSaving
                ? <><Loader2 className="w-4 h-4 mr-1 animate-spin" />Сохраняю...</>
                : <><Save className="w-4 h-4 mr-1" />Сохранить изменения</>}
            </Button>
          </div>
        )}

      </div>
    </Layout>
  );
}

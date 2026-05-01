import { useState } from "react";
import { useParams, Link } from "wouter";
import { useGetSession, getGetSessionQueryKey, getListSessionsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { ru } from "date-fns/locale";
import { ArrowLeft, Clock, Users, BookOpen, Pencil, X, Save, Loader2, FileDown } from "lucide-react";

import { Layout } from "@/components/layout";
import { SessionBlock } from "@/components/session-block";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import type { SessionBlock as SessionBlockType, SessionStructure } from "@workspace/api-client-react";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

export default function ViewSession() {
  const params = useParams<{ id: string }>();
  const sessionId = params.id ? parseInt(params.id, 10) : 0;
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [editTitle, setEditTitle] = useState("");
  const [editStructure, setEditStructure] = useState<SessionStructure | null>(null);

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
          <div className="flex items-center gap-4 mb-8">
            <Skeleton className="w-10 h-10 rounded-full" />
            <div className="space-y-2 flex-1">
              <Skeleton className="h-8 w-1/3" />
              <Skeleton className="h-4 w-1/4" />
            </div>
          </div>
          <Skeleton className="h-48 w-full" />
          <div className="space-y-6">
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-32 w-full" />
          </div>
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
          <Link href="/history">
            <Button>Вернуться к сценариям</Button>
          </Link>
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
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b-2">
          <div className="space-y-3 flex-1 min-w-0">
            <Link href="/history">
              <Button variant="ghost" size="sm" className="mb-1 -ml-2 text-muted-foreground">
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
                className="text-2xl font-black h-auto py-2 px-3 border-2 border-primary/40"
                placeholder="Название сессии"
              />
            ) : (
              <h1 className="text-3xl md:text-4xl font-black text-foreground">{displayTitle}</h1>
            )}
          </div>

          {/* Кнопки действий */}
          <div className="flex items-center gap-2 shrink-0">
            {isEditing ? (
              <>
                <Button variant="outline" size="sm" onClick={cancelEditing} disabled={isSaving}>
                  <X className="w-4 h-4 mr-1" />
                  Отменить
                </Button>
                <Button size="sm" onClick={saveChanges} disabled={isSaving}>
                  {isSaving ? (
                    <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                  ) : (
                    <Save className="w-4 h-4 mr-1" />
                  )}
                  Сохранить
                </Button>
              </>
            ) : (
              <>
                <Button variant="outline" size="sm" onClick={exportPDF}>
                  <FileDown className="w-4 h-4 mr-1" />
                  PDF
                </Button>
                <Button variant="outline" size="sm" onClick={startEditing}>
                  <Pencil className="w-4 h-4 mr-1" />
                  Редактировать
                </Button>
              </>
            )}
          </div>
        </div>

        {isEditing && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 flex items-center gap-2">
            <Pencil className="w-4 h-4 shrink-0" />
            Режим редактирования — вы можете изменить название и содержимое любого блока. Нажмите «Сохранить» когда закончите.
          </div>
        )}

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
                  {displayStructure.goal}
                </p>
              </div>

              <div className="space-y-6 border-l pl-8">
                <div className="space-y-2">
                  <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    Общая длительность
                  </h3>
                  <div className="text-2xl font-black text-foreground">
                    {displayStructure.totalDuration}
                  </div>
                </div>

                <div className="space-y-2">
                  <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                    <Users className="w-4 h-4" />
                    Участники
                  </h3>
                  <div className="text-lg font-medium text-foreground">
                    {displayStructure.participants}
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Блоки сессии */}
        <div className="pt-4">
          <h3 className="text-2xl font-bold mb-8 flex items-center gap-3">
            Структура сессии
          </h3>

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
              <X className="w-4 h-4 mr-1" />
              Отменить
            </Button>
            <Button onClick={saveChanges} disabled={isSaving} className="min-w-32">
              {isSaving ? (
                <><Loader2 className="w-4 h-4 mr-1 animate-spin" />Сохраняю...</>
              ) : (
                <><Save className="w-4 h-4 mr-1" />Сохранить изменения</>
              )}
            </Button>
          </div>
        )}

      </div>
    </Layout>
  );
}

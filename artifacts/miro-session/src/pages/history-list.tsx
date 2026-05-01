import { useListSessions, useDeleteSession, getListSessionsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";
import { format } from "date-fns";
import { ru } from "date-fns/locale";
import { Trash2, FileText, Clock, Users, ArrowRight, FileDown } from "lucide-react";

import { Layout } from "@/components/layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import type { SessionStructure } from "@workspace/api-client-react";

async function exportSessionPDF(structure: SessionStructure, toast: ReturnType<typeof useToast>["toast"]) {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const W = 210;
  const margin = 16;
  const cw = W - 2 * margin;
  let y = margin;

  const nl = (extra = 5) => { y += extra; };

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
  const titleLines = doc.splitTextToSize(structure.title || "Сессия", cw) as string[];
  titleLines.forEach((l, i) => {
    doc.text(l, margin, 14 + i * 8);
  });
  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(180, 200, 255);
  doc.text(`${structure.totalDuration} · ${structure.participants}`, margin, 32);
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

  const safe = (structure.title || "session").replace(/[^a-zA-Zа-яА-Я0-9\s]/g, "").trim().replace(/\s+/g, "_");
  doc.save(`${safe || "session"}.pdf`);
  toast({ title: "PDF сохранён", description: `${safe || "session"}.pdf` });
}

export default function HistoryList() {
  const { data: sessions, isLoading, error } = useListSessions();
  const deleteMutation = useDeleteSession();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const handleDelete = (id: number) => {
    deleteMutation.mutate(
      { id },
      {
        onSuccess: () => {
          toast({
            title: "Сессия удалена",
            description: "Сессия удалена из истории.",
          });
          queryClient.invalidateQueries({ queryKey: getListSessionsQueryKey() });
        },
        onError: () => {
          toast({
            title: "Ошибка удаления",
            description: "Не удалось удалить сессию.",
            variant: "destructive",
          });
        },
      }
    );
  };

  return (
    <Layout>
      <div className="max-w-5xl mx-auto space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-foreground">Мои сценарии</h1>
            <p className="text-muted-foreground mt-1">Просматривайте и управляйте сохранёнными структурами сессий.</p>
          </div>
          <Link href="/">
            <Button data-testid="button-new-session">
              Новая сессия
            </Button>
          </Link>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="overflow-hidden border-border shadow-sm">
                <CardHeader className="pb-3">
                  <Skeleton className="h-6 w-3/4 mb-2" />
                  <Skeleton className="h-4 w-1/2" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-4 w-full mb-2" />
                  <Skeleton className="h-4 w-full mb-2" />
                  <Skeleton className="h-4 w-2/3" />
                </CardContent>
                <CardFooter className="bg-muted/30 border-t pt-4">
                  <Skeleton className="h-9 w-full" />
                </CardFooter>
              </Card>
            ))}
          </div>
        ) : error ? (
          <Card className="border-destructive/50 bg-destructive/10">
            <CardContent className="pt-6">
              <div className="text-center text-destructive">
                <p>Не удалось загрузить историю сессий. Попробуйте позже.</p>
              </div>
            </CardContent>
          </Card>
        ) : sessions?.length === 0 ? (
          <Card className="border-dashed border-2 bg-transparent shadow-none">
            <CardContent className="pt-10 pb-10 text-center space-y-4">
              <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto text-muted-foreground">
                <FileText className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold">Сессий пока нет</h3>
              <p className="text-muted-foreground max-w-sm mx-auto">
                Сгенерируйте первую структуру сессии — она появится здесь.
              </p>
              <Link href="/">
                <Button className="mt-4" data-testid="button-empty-new-session">
                  Сгенерировать сессию
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {sessions?.map((session) => (
              <Card key={session.id} className="overflow-hidden border-border shadow-sm flex flex-col group hover:shadow-md transition-shadow" data-testid={`session-card-${session.id}`}>
                <div className="h-2 bg-primary/20 w-full group-hover:bg-primary/40 transition-colors"></div>
                <CardHeader className="pb-3">
                  <CardTitle className="text-xl line-clamp-1">{session.title}</CardTitle>
                  <CardDescription className="flex items-center gap-1.5 text-xs">
                    <Clock className="w-3.5 h-3.5" />
                    {session.createdAt
                      ? format(new Date(session.createdAt), "d MMMM yyyy, HH:mm", { locale: ru })
                      : "Дата неизвестна"}
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex-1 pb-4">
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Цель</div>
                      <p className="text-sm line-clamp-3 text-foreground/90 leading-relaxed">
                        {session.structure.goal}
                      </p>
                    </div>

                    <div className="flex gap-4 text-xs font-medium text-muted-foreground pt-2 border-t border-border/50">
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5" />
                        {session.structure.totalDuration}
                      </div>
                      <div className="flex items-center gap-1.5 line-clamp-1">
                        <Users className="w-3.5 h-3.5" />
                        {session.structure.participants}
                      </div>
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="bg-muted/20 border-t p-3 flex gap-2">
                  <Link href={`/history/${session.id}`} className="flex-1" data-testid={`link-view-session-${session.id}`}>
                    <Button variant="secondary" className="w-full font-semibold group-hover:bg-secondary/80">
                      Открыть карту
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </Link>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-muted-foreground hover:text-primary hover:bg-primary/10"
                    title="Выгрузить в PDF"
                    onClick={() => exportSessionPDF(session.structure, toast)}
                    data-testid={`button-pdf-${session.id}`}
                  >
                    <FileDown className="w-4 h-4" />
                    <span className="sr-only">Выгрузить в PDF</span>
                  </Button>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-destructive hover:bg-destructive/10" data-testid={`button-delete-${session.id}`}>
                        <Trash2 className="w-4 h-4" />
                        <span className="sr-only">Удалить</span>
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Удалить сессию?</AlertDialogTitle>
                        <AlertDialogDescription>
                          Это безвозвратно удалит «{session.title}» из истории. Действие нельзя отменить.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel data-testid="button-cancel-delete">Отмена</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => handleDelete(session.id)}
                          className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                          data-testid="button-confirm-delete"
                        >
                          {deleteMutation.isPending ? "Удаляю..." : "Удалить"}
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </CardFooter>
              </Card>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}

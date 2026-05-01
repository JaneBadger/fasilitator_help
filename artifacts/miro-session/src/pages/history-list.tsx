import { useListSessions, useDeleteSession, getListSessionsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";
import { format } from "date-fns";
import { ru } from "date-fns/locale";
import { Trash2, FileText, Clock, Users, ArrowRight } from "lucide-react";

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
            <h1 className="text-3xl font-extrabold tracking-tight text-foreground">История сессий</h1>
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
                <CardFooter className="bg-muted/20 border-t p-4 flex gap-2">
                  <Link href={`/history/${session.id}`} className="flex-1" data-testid={`link-view-session-${session.id}`}>
                    <Button variant="secondary" className="w-full font-semibold group-hover:bg-secondary/80">
                      Открыть карту
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </Link>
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

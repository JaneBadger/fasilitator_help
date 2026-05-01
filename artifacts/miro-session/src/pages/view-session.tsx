import { useParams, Link } from "wouter";
import { useGetSession, getGetSessionQueryKey } from "@workspace/api-client-react";
import { format } from "date-fns";
import { ru } from "date-fns/locale";
import { ArrowLeft, Clock, Users, BookOpen } from "lucide-react";

import { Layout } from "@/components/layout";
import { SessionBlock } from "@/components/session-block";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function ViewSession() {
  const params = useParams<{ id: string }>();
  const sessionId = params.id ? parseInt(params.id, 10) : 0;

  const { data: session, isLoading, error } = useGetSession(sessionId, {
    query: {
      enabled: !!sessionId,
      queryKey: getGetSessionQueryKey(sessionId),
    },
  });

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
            <Button>Вернуться в историю</Button>
          </Link>
        </div>
      </Layout>
    );
  }

  const structure = session.structure;

  return (
    <Layout>
      <div className="max-w-5xl mx-auto space-y-8 pb-24">

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b-2">
          <div className="space-y-3">
            <Link href="/history">
              <Button variant="ghost" size="sm" className="mb-2 -ml-2 text-muted-foreground">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Назад к истории
              </Button>
            </Link>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary text-secondary-foreground text-sm font-bold tracking-wide uppercase">
              {format(new Date(session.createdAt), "d MMMM yyyy", { locale: ru })}
            </div>
            <h1 className="text-3xl md:text-4xl font-black text-foreground">{session.title}</h1>
          </div>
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

        {/* Таймлайн блоков */}
        <div className="pt-8">
          <h3 className="text-2xl font-bold mb-8 flex items-center gap-3">
            Карта сессии Miro
          </h3>

          <div className="relative pl-4 md:pl-8 space-y-8 before:absolute before:inset-0 before:ml-10 md:before:ml-14 before:-translate-x-px md:before:translate-x-0 before:h-full before:w-1 before:bg-gradient-to-b before:from-border before:via-border/50 before:to-transparent">
            {structure.blocks.map((block, index) => (
              <SessionBlock key={block.id || index} block={block} index={index} />
            ))}
          </div>
        </div>

      </div>
    </Layout>
  );
}

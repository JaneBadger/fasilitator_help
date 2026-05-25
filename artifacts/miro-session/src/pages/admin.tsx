import { useState } from "react";
import { useAuth } from "@/contexts/auth-context";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Layout } from "@/components/layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Users, BarChart2, FileText, Eye, UserCheck, ShieldCheck,
  ChevronDown, ChevronRight, Clock, Building2, Calendar,
  TrendingUp, Activity, LogOut,
} from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

const PAGE_LABELS: Record<string, string> = {
  "/": "Генерация",
  "/library": "Библиотека",
  "/questions": "Вопросы",
  "/history": "Мои сценарии",
  "/lsp": "LEGO Serious Play",
  "/admin": "Панель администратора",
};

const PAGE_COLORS: Record<string, string> = {
  "/": "bg-violet-500",
  "/library": "bg-blue-500",
  "/questions": "bg-amber-500",
  "/history": "bg-emerald-500",
  "/lsp": "bg-red-500",
  "/admin": "bg-slate-500",
};

interface Stats {
  totalUsers: number;
  totalSessions: number;
  totalVisits: number;
  visitsByPage: { page: string; visits: number }[];
  recentVisits: { id: number; page: string; visitedAt: string; userId?: number }[];
}
interface UserRow {
  id: number; name: string; email: string;
  company?: string; department?: string; role?: string;
  isAdmin: boolean; createdAt: string;
}
interface SessionRow {
  id: number; title: string; createdAt: string; userId?: number;
  structure?: {
    goal?: string; totalDuration?: string; participants?: string;
    blocks?: Array<{ title: string; framework: string; duration: string; purpose: string }>;
  };
}

function StatCard({ icon, label, value, color, sub }: { icon: React.ReactNode; label: string; value: number; color: string; sub?: string }) {
  return (
    <Card className="overflow-hidden">
      <CardContent className="flex items-center gap-4 pt-5 pb-5">
        <div className={`p-3 rounded-xl ${color}`}>{icon}</div>
        <div className="flex-1 min-w-0">
          <p className="text-3xl font-extrabold tabular-nums">{value.toLocaleString("ru-RU")}</p>
          <p className="text-sm text-muted-foreground">{label}</p>
          {sub && <p className="text-xs text-muted-foreground/70 mt-0.5">{sub}</p>}
        </div>
      </CardContent>
    </Card>
  );
}

function SessionArchiveCard({ session, users }: { session: SessionRow; users: UserRow[] }) {
  const [expanded, setExpanded] = useState(false);
  const author = users.find((u) => u.id === session.userId);
  const blocks = session.structure?.blocks ?? [];

  return (
    <div className="border rounded-xl overflow-hidden bg-card shadow-sm">
      <button
        className="w-full flex items-center gap-3 px-4 py-3.5 text-left hover:bg-muted/30 transition-colors"
        onClick={() => setExpanded((v) => !v)}
      >
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-semibold text-sm">{session.title}</span>
            {session.structure?.totalDuration && (
              <Badge variant="outline" className="text-xs py-0 h-4 shrink-0">
                <Clock className="w-2.5 h-2.5 mr-1" />{session.structure.totalDuration}
              </Badge>
            )}
            {blocks.length > 0 && (
              <Badge variant="outline" className="text-xs py-0 h-4 shrink-0">{blocks.length} блоков</Badge>
            )}
          </div>
          <div className="flex items-center gap-3 mt-0.5">
            <span className="text-xs text-muted-foreground flex items-center gap-1">
              <UserCheck className="w-3 h-3" />
              {author ? author.name : session.userId ? `ID ${session.userId}` : "Анонимный"}
            </span>
            <span className="text-xs text-muted-foreground flex items-center gap-1">
              <Calendar className="w-3 h-3" />
              {new Date(session.createdAt).toLocaleDateString("ru-RU", { day: "2-digit", month: "short", year: "numeric" })}
            </span>
          </div>
        </div>
        {expanded
          ? <ChevronDown className="w-4 h-4 text-muted-foreground shrink-0" />
          : <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0" />}
      </button>

      {expanded && (
        <div className="border-t bg-muted/20 px-4 py-4 space-y-3">
          {session.structure?.goal && (
            <div className="bg-primary/5 border border-primary/20 rounded-lg px-3 py-2.5">
              <p className="text-xs font-semibold text-primary uppercase tracking-wide mb-1">Цель</p>
              <p className="text-sm">{session.structure.goal}</p>
            </div>
          )}
          {session.structure?.participants && (
            <p className="text-xs text-muted-foreground flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5" />Участники: <span className="font-medium text-foreground">{session.structure.participants}</span>
            </p>
          )}
          {blocks.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Блоки сессии</p>
              {blocks.map((block, i) => (
                <div key={i} className="flex items-center gap-2.5 bg-background border rounded-lg px-3 py-2">
                  <span className="text-xs font-bold text-muted-foreground w-4 shrink-0">{i + 1}</span>
                  <span className="text-sm font-medium flex-1 min-w-0 truncate">{block.title}</span>
                  <Badge variant="secondary" className="text-xs shrink-0">{block.framework}</Badge>
                  <span className="text-xs text-muted-foreground shrink-0 flex items-center gap-1">
                    <Clock className="w-3 h-3" />{block.duration}
                  </span>
                </div>
              ))}
            </div>
          )}
          {author && (
            <p className="text-xs text-muted-foreground border-t pt-2 mt-2">
              Автор: <span className="font-medium text-foreground">{author.name}</span> · {author.email}
              {author.company && <> · {author.company}</>}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

export default function AdminPage() {
  const { user, isLoading, logout } = useAuth();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<"analytics" | "sessions" | "users">("analytics");

  const { data: stats, isLoading: statsLoading } = useQuery<Stats>({
    queryKey: ["admin-stats"],
    queryFn: () => fetch(`${BASE}/api/admin/stats`, { credentials: "include" }).then((r) => r.json()),
    enabled: !!user?.isAdmin,
    refetchInterval: 30_000,
  });

  const { data: usersData, isLoading: usersLoading } = useQuery<{ users: UserRow[] }>({
    queryKey: ["admin-users"],
    queryFn: () => fetch(`${BASE}/api/admin/users`, { credentials: "include" }).then((r) => r.json()),
    enabled: !!user?.isAdmin,
  });

  const { data: sessionsData, isLoading: sessionsLoading } = useQuery<{ sessions: SessionRow[] }>({
    queryKey: ["admin-sessions"],
    queryFn: () => fetch(`${BASE}/api/admin/sessions`, { credentials: "include" }).then((r) => r.json()),
    enabled: !!user?.isAdmin,
  });

  if (isLoading) return <Layout><div className="py-20 text-center text-muted-foreground">Загрузка...</div></Layout>;

  if (!user?.isAdmin) {
    return (
      <Layout>
        <div className="py-24 text-center space-y-4">
          <ShieldCheck className="w-12 h-12 mx-auto text-muted-foreground/40" />
          <p className="text-xl font-semibold">Доступ запрещён</p>
          <p className="text-muted-foreground">Эта страница доступна только администраторам.</p>
          <Button variant="outline" onClick={() => setLocation("/admin-login")}>
            Войти с ключом администратора
          </Button>
        </div>
      </Layout>
    );
  }

  const users = usersData?.users ?? [];
  const sessions = sessionsData?.sessions ?? [];
  const avgSessionsPerUser = users.length > 0 ? (sessions.length / users.length).toFixed(1) : "0";

  const TABS = [
    { id: "analytics" as const, label: "Аналитика", icon: BarChart2 },
    { id: "sessions" as const, label: "Архив сессий", icon: FileText },
    { id: "users" as const, label: "Пользователи", icon: Users },
  ];

  return (
    <Layout>
      <div className="max-w-6xl mx-auto space-y-6 pb-16">

        {/* Header */}
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-100 border border-amber-200">
              <ShieldCheck className="w-6 h-6 text-amber-700" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight">Панель администратора</h1>
              <p className="text-muted-foreground text-sm">
                Вошли как {user.name}
                {user.role === "admin" && <Badge className="ml-2 text-xs bg-amber-100 text-amber-800 border-amber-300">Ключ доступа</Badge>}
              </p>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={async () => {
              await logout();
              queryClient.clear();
              setLocation("/");
            }}
          >
            <LogOut className="w-4 h-4 mr-1.5" />Выйти
          </Button>
        </div>

        {/* Stat cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <StatCard
            icon={<Users className="w-5 h-5 text-blue-600" />}
            label="Пользователей"
            value={stats?.totalUsers ?? 0}
            color="bg-blue-100"
          />
          <StatCard
            icon={<FileText className="w-5 h-5 text-violet-600" />}
            label="Дизайнов сессий"
            value={stats?.totalSessions ?? 0}
            color="bg-violet-100"
            sub={`~${avgSessionsPerUser} на пользователя`}
          />
          <StatCard
            icon={<Eye className="w-5 h-5 text-emerald-600" />}
            label="Посещений"
            value={stats?.totalVisits ?? 0}
            color="bg-emerald-100"
          />
          <StatCard
            icon={<TrendingUp className="w-5 h-5 text-orange-600" />}
            label="Страниц отслеживается"
            value={stats?.visitsByPage?.length ?? 0}
            color="bg-orange-100"
          />
        </div>

        {/* Tab bar */}
        <div className="flex gap-1 bg-muted rounded-xl p-1 w-fit">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                activeTab === id
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span className="hidden sm:inline">{label}</span>
            </button>
          ))}
        </div>

        {/* ─── ANALYTICS TAB ─── */}
        {activeTab === "analytics" && (
          <div className="space-y-6">
            {/* Visits by page — bar chart */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart2 className="w-5 h-5 text-primary" />
                  Популярность страниц
                </CardTitle>
              </CardHeader>
              <CardContent>
                {statsLoading && <div className="text-center text-muted-foreground py-8">Загрузка...</div>}
                {!statsLoading && (stats?.visitsByPage?.length ?? 0) === 0 && (
                  <p className="text-center text-muted-foreground py-8">Нет данных о посещениях</p>
                )}
                <div className="space-y-3">
                  {stats?.visitsByPage?.map(({ page, visits }) => {
                    const maxV = Math.max(...stats.visitsByPage.map((v) => v.visits));
                    const pct = Math.round((visits / maxV) * 100);
                    const color = PAGE_COLORS[page] ?? "bg-slate-400";
                    return (
                      <div key={page} className="flex items-center gap-3">
                        <span className="w-36 text-sm font-medium shrink-0 truncate">{PAGE_LABELS[page] ?? page}</span>
                        <div className="flex-1 bg-muted rounded-full h-4 overflow-hidden">
                          <div className={`${color} h-4 rounded-full transition-all`} style={{ width: `${pct}%` }} />
                        </div>
                        <span className="text-sm font-bold tabular-nums w-10 text-right">{visits}</span>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Recent activity */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="w-5 h-5 text-primary" />
                  Последние визиты
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="divide-y">
                  {(stats?.recentVisits ?? []).slice(0, 15).map((v) => {
                    const author = users.find((u) => u.id === v.userId);
                    return (
                      <div key={v.id} className="flex items-center gap-3 px-4 py-2.5">
                        <div className={`w-2 h-2 rounded-full shrink-0 ${PAGE_COLORS[v.page] ?? "bg-slate-400"}`} />
                        <span className="text-sm font-medium w-36 shrink-0">{PAGE_LABELS[v.page] ?? v.page}</span>
                        <span className="text-sm text-muted-foreground flex-1 min-w-0 truncate">
                          {author ? author.name : v.userId ? `User #${v.userId}` : "Анонимный"}
                        </span>
                        <span className="text-xs text-muted-foreground shrink-0 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {new Date(v.visitedAt).toLocaleString("ru-RU", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}
                        </span>
                      </div>
                    );
                  })}
                  {(stats?.recentVisits ?? []).length === 0 && (
                    <div className="px-4 py-8 text-center text-muted-foreground">Нет активности</div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Company breakdown */}
            {users.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Building2 className="w-5 h-5 text-primary" />
                    Компании участников
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {(() => {
                      const counts: Record<string, number> = {};
                      users.forEach((u) => { const key = u.company ?? "Не указана"; counts[key] = (counts[key] ?? 0) + 1; });
                      const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
                      const maxC = sorted[0]?.[1] ?? 1;
                      return sorted.map(([company, count]) => (
                        <div key={company} className="flex items-center gap-3">
                          <span className="w-40 text-sm font-medium shrink-0 truncate" title={company}>{company}</span>
                          <div className="flex-1 bg-muted rounded-full h-3 overflow-hidden">
                            <div className="bg-blue-500 h-3 rounded-full" style={{ width: `${Math.round((count / maxC) * 100)}%` }} />
                          </div>
                          <span className="text-sm font-bold w-6 text-right">{count}</span>
                        </div>
                      ));
                    })()}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        )}

        {/* ─── SESSIONS ARCHIVE TAB ─── */}
        {activeTab === "sessions" && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">{sessions.length} дизайнов сессий, отсортированы по дате</p>
            </div>
            {sessionsLoading && <div className="text-center py-12 text-muted-foreground">Загрузка архива...</div>}
            {!sessionsLoading && sessions.length === 0 && (
              <div className="text-center py-16 border-2 border-dashed rounded-xl text-muted-foreground">
                <FileText className="w-10 h-10 mx-auto mb-3 opacity-40" />
                <p className="font-semibold">Нет сохранённых сессий</p>
              </div>
            )}
            {sessions.map((s) => (
              <SessionArchiveCard key={s.id} session={s} users={users} />
            ))}
          </div>
        )}

        {/* ─── USERS TAB ─── */}
        {activeTab === "users" && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <UserCheck className="w-5 h-5" />
                Пользователи
                <Badge variant="outline" className="ml-auto">{users.length}</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {usersLoading && <div className="text-center py-12 text-muted-foreground">Загрузка...</div>}
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-muted/50 border-b">
                    <tr>
                      <th className="text-left px-4 py-2.5 font-semibold text-muted-foreground">ФИО</th>
                      <th className="text-left px-4 py-2.5 font-semibold text-muted-foreground">Email</th>
                      <th className="text-left px-4 py-2.5 font-semibold text-muted-foreground hidden md:table-cell">Компания</th>
                      <th className="text-left px-4 py-2.5 font-semibold text-muted-foreground hidden lg:table-cell">Отдел / Роль</th>
                      <th className="text-left px-4 py-2.5 font-semibold text-muted-foreground">Дата регистрации</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {users.map((u) => (
                      <tr key={u.id} className="hover:bg-muted/30 transition-colors">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary shrink-0">
                              {u.name.charAt(0).toUpperCase()}
                            </div>
                            <span className="font-medium">{u.name}</span>
                            {u.isAdmin && <Badge className="text-xs py-0 px-1.5 h-4 bg-amber-100 text-amber-800 border-amber-300">admin</Badge>}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-muted-foreground">{u.email}</td>
                        <td className="px-4 py-3 hidden md:table-cell">{u.company ?? <span className="text-muted-foreground/50">—</span>}</td>
                        <td className="px-4 py-3 hidden lg:table-cell">
                          <div className="flex flex-col gap-0.5">
                            {u.department && <span className="text-xs">{u.department}</span>}
                            {u.role && <Badge variant="secondary" className="text-xs w-fit py-0 h-4">{u.role}</Badge>}
                            {!u.department && !u.role && <span className="text-muted-foreground/50">—</span>}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-muted-foreground text-xs">
                          {new Date(u.createdAt).toLocaleDateString("ru-RU", { day: "2-digit", month: "short", year: "numeric" })}
                        </td>
                      </tr>
                    ))}
                    {!usersLoading && users.length === 0 && (
                      <tr><td colSpan={5} className="px-4 py-10 text-center text-muted-foreground">Нет пользователей</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </Layout>
  );
}

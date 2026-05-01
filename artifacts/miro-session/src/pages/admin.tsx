import { useAuth } from "@/contexts/auth-context";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Layout } from "@/components/layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, BarChart2, FileText, Eye, Building2, UserCheck } from "lucide-react";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

interface Stats {
  totalUsers: number;
  totalSessions: number;
  totalVisits: number;
  visitsByPage: { page: string; visits: number }[];
}
interface UserRow {
  id: number; name: string; email: string;
  company?: string; department?: string; role?: string;
  isAdmin: boolean; createdAt: string;
}
interface SessionRow { id: number; title: string; createdAt: string; userId?: number; }

function StatCard({ icon, label, value, color }: { icon: React.ReactNode; label: string; value: number; color: string }) {
  return (
    <Card>
      <CardContent className="flex items-center gap-4 pt-5 pb-5">
        <div className={`p-3 rounded-xl ${color}`}>{icon}</div>
        <div>
          <p className="text-3xl font-extrabold">{value}</p>
          <p className="text-sm text-muted-foreground">{label}</p>
        </div>
      </CardContent>
    </Card>
  );
}

export default function AdminPage() {
  const { user, isLoading } = useAuth();
  const [, setLocation] = useLocation();

  const { data: stats } = useQuery<Stats>({
    queryKey: ["admin-stats"],
    queryFn: () => fetch(`${BASE}/api/admin/stats`, { credentials: "include" }).then((r) => r.json()),
    enabled: !!user?.isAdmin,
  });

  const { data: usersData } = useQuery<{ users: UserRow[] }>({
    queryKey: ["admin-users"],
    queryFn: () => fetch(`${BASE}/api/admin/users`, { credentials: "include" }).then((r) => r.json()),
    enabled: !!user?.isAdmin,
  });

  const { data: sessionsData } = useQuery<{ sessions: SessionRow[] }>({
    queryKey: ["admin-sessions"],
    queryFn: () => fetch(`${BASE}/api/admin/sessions`, { credentials: "include" }).then((r) => r.json()),
    enabled: !!user?.isAdmin,
  });

  if (isLoading) return <Layout><div className="py-20 text-center text-muted-foreground">Загрузка...</div></Layout>;
  if (!user?.isAdmin) {
    return (
      <Layout>
        <div className="py-20 text-center">
          <p className="text-xl font-semibold text-destructive">Доступ запрещён</p>
          <p className="text-muted-foreground mt-2">Эта страница доступна только администраторам.</p>
        </div>
      </Layout>
    );
  }

  const PAGE_LABELS: Record<string, string> = {
    "/": "Генерация", "/library": "Библиотека",
    "/questions": "Вопросы", "/history": "Мои сценарии",
  };

  return (
    <Layout>
      <div className="max-w-6xl mx-auto space-y-8 pb-16">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Панель администратора</h1>
          <p className="text-muted-foreground mt-1">Статистика использования и данные пользователей</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
          <StatCard icon={<Users className="w-5 h-5 text-blue-600" />} label="Пользователей" value={stats?.totalUsers ?? 0} color="bg-blue-100" />
          <StatCard icon={<FileText className="w-5 h-5 text-violet-600" />} label="Дизайнов сессий" value={stats?.totalSessions ?? 0} color="bg-violet-100" />
          <StatCard icon={<Eye className="w-5 h-5 text-emerald-600" />} label="Посещений страниц" value={stats?.totalVisits ?? 0} color="bg-emerald-100" />
        </div>

        {/* Visits by page */}
        {stats?.visitsByPage && stats.visitsByPage.length > 0 && (
          <Card>
            <CardHeader><CardTitle className="flex items-center gap-2"><BarChart2 className="w-5 h-5" />Посещения по страницам</CardTitle></CardHeader>
            <CardContent>
              <div className="space-y-2">
                {stats.visitsByPage.map(({ page, visits }) => {
                  const maxV = Math.max(...stats.visitsByPage.map((v) => v.visits));
                  const pct = Math.round((visits / maxV) * 100);
                  return (
                    <div key={page} className="flex items-center gap-3">
                      <span className="w-36 text-sm font-medium shrink-0">{PAGE_LABELS[page] ?? page}</span>
                      <div className="flex-1 bg-muted rounded-full h-3 overflow-hidden">
                        <div className="bg-primary h-3 rounded-full transition-all" style={{ width: `${pct}%` }} />
                      </div>
                      <span className="text-sm font-semibold w-10 text-right">{visits}</span>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Users table */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <UserCheck className="w-5 h-5" />Пользователи
              <Badge variant="outline" className="ml-auto">{usersData?.users.length ?? 0}</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/50 border-b">
                  <tr>
                    <th className="text-left px-4 py-2.5 font-semibold text-muted-foreground">ФИО</th>
                    <th className="text-left px-4 py-2.5 font-semibold text-muted-foreground">Email</th>
                    <th className="text-left px-4 py-2.5 font-semibold text-muted-foreground hidden md:table-cell">Компания</th>
                    <th className="text-left px-4 py-2.5 font-semibold text-muted-foreground hidden lg:table-cell">Отдел</th>
                    <th className="text-left px-4 py-2.5 font-semibold text-muted-foreground hidden lg:table-cell">Роль</th>
                    <th className="text-left px-4 py-2.5 font-semibold text-muted-foreground">Зарегистрирован</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {usersData?.users.map((u) => (
                    <tr key={u.id} className="hover:bg-muted/30 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          {u.name}
                          {u.isAdmin && <Badge className="text-xs py-0 px-1.5 bg-amber-100 text-amber-800 border-amber-300">admin</Badge>}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">{u.email}</td>
                      <td className="px-4 py-3 hidden md:table-cell">{u.company ?? "—"}</td>
                      <td className="px-4 py-3 hidden lg:table-cell">{u.department ?? "—"}</td>
                      <td className="px-4 py-3 hidden lg:table-cell">{u.role ?? "—"}</td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {new Date(u.createdAt).toLocaleDateString("ru-RU")}
                      </td>
                    </tr>
                  ))}
                  {!usersData?.users.length && (
                    <tr><td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">Нет пользователей</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Sessions table */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="w-5 h-5" />Дизайны сессий
              <Badge variant="outline" className="ml-auto">{sessionsData?.sessions.length ?? 0}</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/50 border-b">
                  <tr>
                    <th className="text-left px-4 py-2.5 font-semibold text-muted-foreground">Название</th>
                    <th className="text-left px-4 py-2.5 font-semibold text-muted-foreground">Пользователь ID</th>
                    <th className="text-left px-4 py-2.5 font-semibold text-muted-foreground">Дата</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {sessionsData?.sessions.map((s) => (
                    <tr key={s.id} className="hover:bg-muted/30 transition-colors">
                      <td className="px-4 py-3 font-medium">{s.title}</td>
                      <td className="px-4 py-3 text-muted-foreground">{s.userId ?? "Анонимный"}</td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {new Date(s.createdAt).toLocaleDateString("ru-RU")}
                      </td>
                    </tr>
                  ))}
                  {!sessionsData?.sessions.length && (
                    <tr><td colSpan={3} className="px-4 py-8 text-center text-muted-foreground">Нет сессий</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}

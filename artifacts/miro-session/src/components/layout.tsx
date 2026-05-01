import { useState } from "react";
import { Link, useLocation } from "wouter";
import { LayoutDashboard, LogIn, LogOut, UserPlus, User, Menu, X } from "lucide-react";
import { useAuth } from "@/contexts/auth-context";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const NAV = [
  { href: "/", label: "Генерация", exact: true },
  { href: "/questions", label: "Вопросы" },
  { href: "/methods", label: "Методы" },
  { href: "/scenarios", label: "Сценарии" },
  { href: "/lsp", label: "LEGO SP" },
  { href: "/history", label: "Мои сценарии" },
];

function NavLink({
  href,
  label,
  exact,
  onClick,
}: {
  href: string;
  label: string;
  exact?: boolean;
  onClick?: () => void;
}) {
  const [location] = useLocation();
  const isActive = exact ? location === href : location.startsWith(href);
  return (
    <Link
      href={href}
      onClick={onClick}
      className={`px-2.5 py-1.5 rounded-md text-sm font-medium transition-colors whitespace-nowrap ${
        isActive
          ? "bg-secondary text-secondary-foreground"
          : "text-muted-foreground hover:bg-secondary/50 hover:text-foreground"
      }`}
    >
      {label}
    </Link>
  );
}

export function Layout({ children }: { children: React.ReactNode }) {
  const { user, isLoading, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="border-b bg-card sticky top-0 z-10">
        <div className="container mx-auto px-3 h-14 flex items-center gap-2">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-1.5 shrink-0 mr-1">
            <div className="bg-primary text-primary-foreground p-1.5 rounded-md">
              <LayoutDashboard className="w-4 h-4" />
            </div>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden xl:flex items-center gap-0.5 flex-1">
            {NAV.map((n) => (
              <NavLink key={n.href} {...n} />
            ))}
          </nav>

          {/* Spacer for non-xl */}
          <div className="flex-1 xl:hidden" />

          {/* Auth buttons — desktop */}
          <div className="hidden xl:flex items-center gap-1">
            {!isLoading &&
              (user ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="sm" className="flex items-center gap-1.5">
                      <User className="w-4 h-4" />
                      <span className="max-w-24 truncate text-sm">{user.name}</span>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <div className="px-2 py-1.5">
                      <p className="text-sm font-medium">{user.name}</p>
                      <p className="text-xs text-muted-foreground">{user.email}</p>
                    </div>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      className="text-destructive cursor-pointer"
                      onClick={() => logout()}
                    >
                      <LogOut className="w-4 h-4 mr-2" /> Выйти
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <div className="flex items-center gap-1">
                  <Link href="/login">
                    <Button variant="ghost" size="sm">
                      <LogIn className="w-4 h-4 mr-1" />
                      Войти
                    </Button>
                  </Link>
                  <Link href="/register">
                    <Button size="sm">
                      <UserPlus className="w-4 h-4 mr-1" />
                      Регистрация
                    </Button>
                  </Link>
                </div>
              ))}
          </div>

          {/* Hamburger — all screens < xl */}
          <button
            className="xl:hidden flex items-center justify-center w-9 h-9 rounded-md hover:bg-muted transition-colors"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Меню"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile dropdown menu */}
        {mobileOpen && (
          <div className="xl:hidden border-t bg-card px-3 py-3 space-y-1">
            {NAV.map((n) => (
              <NavLink key={n.href} {...n} onClick={() => setMobileOpen(false)} />
            ))}
            <div className="pt-2 border-t mt-2">
              {!isLoading &&
                (user ? (
                  <div className="space-y-1">
                    <p className="px-2.5 text-xs text-muted-foreground">{user.email}</p>
                    <button
                      className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md text-sm font-medium text-destructive hover:bg-destructive/10 transition-colors"
                      onClick={() => { logout(); setMobileOpen(false); }}
                    >
                      <LogOut className="w-4 h-4" /> Выйти
                    </button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <Link href="/login" onClick={() => setMobileOpen(false)} className="flex-1">
                      <Button variant="outline" size="sm" className="w-full">
                        <LogIn className="w-4 h-4 mr-1" /> Войти
                      </Button>
                    </Link>
                    <Link href="/register" onClick={() => setMobileOpen(false)} className="flex-1">
                      <Button size="sm" className="w-full">
                        <UserPlus className="w-4 h-4 mr-1" /> Регистрация
                      </Button>
                    </Link>
                  </div>
                ))}
            </div>
          </div>
        )}
      </header>
      <main className="flex-1 container mx-auto px-4 py-6">{children}</main>
    </div>
  );
}

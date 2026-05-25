import { useState } from "react";
import { useLocation } from "wouter";
import { ShieldCheck, Eye, EyeOff, Loader2, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useQueryClient } from "@tanstack/react-query";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

export default function AdminLoginPage() {
  const [key, setKey] = useState("");
  const [show, setShow] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!key.trim()) { setError("Введите ключ доступа"); return; }
    setIsLoading(true);
    setError("");
    try {
      const res = await fetch(`${BASE}/api/auth/admin-login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ key: key.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Неверный ключ");
        return;
      }
      await queryClient.invalidateQueries({ queryKey: ["auth-me"] });
      setLocation("/admin");
    } catch {
      setError("Ошибка соединения. Попробуйте ещё раз.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center mb-8 gap-3">
          <div className="w-16 h-16 rounded-2xl bg-amber-500/20 border-2 border-amber-500/40 flex items-center justify-center">
            <ShieldCheck className="w-8 h-8 text-amber-400" />
          </div>
          <div className="text-center">
            <h1 className="text-2xl font-extrabold text-white tracking-tight">Панель администратора</h1>
            <p className="text-slate-400 text-sm mt-1">Введите ключ доступа для входа</p>
          </div>
        </div>

        <form onSubmit={submit} className="bg-slate-800/60 border border-slate-700 rounded-2xl p-6 shadow-2xl space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5 flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5" /> Ключ доступа
            </label>
            <div className="relative">
              <Input
                type={show ? "text" : "password"}
                value={key}
                onChange={(e) => { setKey(e.target.value); setError(""); }}
                placeholder="Введите ключ..."
                className="bg-slate-700 border-slate-600 text-white placeholder:text-slate-500 pr-10 focus-visible:ring-amber-500/50"
                autoFocus
              />
              <button
                type="button"
                onClick={() => setShow((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
              >
                {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {error && (
              <p className="text-red-400 text-sm mt-1.5 flex items-center gap-1">
                <span>⚠</span> {error}
              </p>
            )}
          </div>

          <Button
            type="submit"
            disabled={isLoading}
            className="w-full bg-amber-500 hover:bg-amber-400 text-slate-900 font-semibold"
          >
            {isLoading ? (
              <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Проверка...</>
            ) : (
              <><ShieldCheck className="w-4 h-4 mr-2" />Войти в панель</>
            )}
          </Button>
        </form>

        <p className="text-center text-slate-600 text-xs mt-6">
          Планировщик сессий · Административный доступ
        </p>
      </div>
    </div>
  );
}

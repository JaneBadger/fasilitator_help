import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Clock,
  Users,
  Wrench,
  Zap,
  BookOpen,
  ChevronDown,
  ChevronRight,
  Pencil,
  Check,
  X,
  Search,
  Shuffle,
  HelpCircle,
} from "lucide-react";
import type { SessionBlock as SessionBlockType } from "@workspace/api-client-react";
import { getFrameIllustration } from "./frame-illustrations";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

interface Method {
  id: string;
  name: string;
  category: string;
  description: string;
  duration?: string;
  groupSize?: string;
}

function MethodPickerDialog({
  open,
  onClose,
  onSelect,
}: {
  open: boolean;
  onClose: () => void;
  onSelect: (name: string, description: string) => void;
}) {
  const [search, setSearch] = useState("");

  const { data } = useQuery<{ methods: Method[]; categories: string[] }>({
    queryKey: ["methods"],
    queryFn: async () => {
      const res = await fetch(`${BASE}/api/methods`, { credentials: "include" });
      return res.json();
    },
    staleTime: Infinity,
  });

  const methods = data?.methods ?? [];
  const filtered = methods.filter(
    (m) =>
      search === "" ||
      m.name.toLowerCase().includes(search.toLowerCase()) ||
      m.category?.toLowerCase().includes(search.toLowerCase()) ||
      m.description?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg max-h-[80vh] flex flex-col gap-3">
        <DialogHeader>
          <DialogTitle>Выбрать другой метод</DialogTitle>
        </DialogHeader>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            className="pl-9"
            placeholder="Поиск по названию, категории..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            autoFocus
          />
        </div>
        <div className="overflow-y-auto flex-1 space-y-1.5">
          {filtered.map((m) => (
            <button
              key={m.id}
              className="w-full text-left p-3 rounded-lg hover:bg-muted/60 border border-transparent hover:border-border/50 transition-all"
              onClick={() => {
                onSelect(m.name, m.description);
                onClose();
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-medium text-sm">{m.name}</span>
                <div className="flex items-center gap-1.5 shrink-0">
                  {m.duration && (
                    <span className="text-xs text-muted-foreground">{m.duration}</span>
                  )}
                  <Badge variant="outline" className="text-xs px-1.5 py-0">
                    {m.category}
                  </Badge>
                </div>
              </div>
              <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                {m.description}
              </p>
            </button>
          ))}
          {filtered.length === 0 && (
            <p className="text-center text-muted-foreground text-sm py-8">
              Ничего не найдено
            </p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

function AccordionSection({
  label,
  icon,
  children,
  defaultOpen = false,
}: {
  label: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-t border-border/50 first:border-t-0">
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted/40 transition-colors text-left"
      >
        <span className="text-muted-foreground/70">{icon}</span>
        <span className="flex-1">{label}</span>
        {open ? (
          <ChevronDown className="w-3.5 h-3.5 flex-shrink-0" />
        ) : (
          <ChevronRight className="w-3.5 h-3.5 flex-shrink-0" />
        )}
      </button>
      {open && (
        <div className="px-4 pb-4 text-sm text-foreground/80 leading-relaxed">
          {children}
        </div>
      )}
    </div>
  );
}

export function SessionBlock({
  block,
  index,
  onUpdate,
}: {
  block: SessionBlockType;
  index: number;
  onUpdate?: (updated: SessionBlockType) => void;
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [showMethodPicker, setShowMethodPicker] = useState(false);
  const [draft, setDraft] = useState<SessionBlockType>(block);

  const blockColor = block.color || "hsl(var(--primary))";
  const illustration = getFrameIllustration(block.framework || "", blockColor);

  const startEdit = () => {
    setDraft(block);
    setIsEditing(true);
  };

  const cancelEdit = () => {
    setDraft(block);
    setIsEditing(false);
  };

  const saveEdit = () => {
    onUpdate?.(draft);
    setIsEditing(false);
  };

  const handleMethodSelect = (name: string, description: string) => {
    if (isEditing) {
      setDraft((d) => ({ ...d, framework: name, purpose: description || d.purpose }));
    } else {
      onUpdate?.({ ...block, framework: name, purpose: description || block.purpose });
    }
  };

  const displayBlock = isEditing ? draft : block;

  return (
    <div
      className="rounded-xl border bg-card shadow-sm overflow-hidden hover:shadow-md transition-shadow"
      data-testid={`session-block-${block.id || index}`}
      style={{ borderLeft: `4px solid ${blockColor}` }}
    >
      {/* Header */}
      <div className="flex items-start gap-3 px-4 pt-3 pb-2">
        <span
          className="text-xs font-bold px-2.5 py-1 rounded-full flex-shrink-0 mt-0.5"
          style={{ backgroundColor: blockColor + "22", color: blockColor }}
        >
          {index + 1}
        </span>
        <div className="flex-1 min-w-0">
          {isEditing ? (
            <Input
              value={draft.title}
              onChange={(e) => setDraft((d) => ({ ...d, title: e.target.value }))}
              className="h-8 text-sm font-semibold mb-1.5"
            />
          ) : (
            <h3 className="text-base font-semibold text-foreground leading-tight">
              {block.title}
            </h3>
          )}
          <div className="flex items-center gap-2 mt-1 flex-wrap">
            {isEditing ? (
              <>
                <Input
                  value={draft.framework ?? ""}
                  onChange={(e) => setDraft((d) => ({ ...d, framework: e.target.value }))}
                  className="h-6 text-xs px-2 w-36"
                  placeholder="Метод / фреймворк"
                />
                <Input
                  value={draft.duration ?? ""}
                  onChange={(e) => setDraft((d) => ({ ...d, duration: e.target.value }))}
                  className="h-6 text-xs px-2 w-20"
                  placeholder="Время"
                />
              </>
            ) : (
              <>
                <Badge
                  variant="outline"
                  className="text-xs font-normal px-2 py-0 h-5 border-border/50 text-muted-foreground"
                >
                  {block.framework}
                </Badge>
                <span className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Clock className="w-3 h-3" />
                  {block.duration}
                </span>
              </>
            )}
          </div>
        </div>

        {/* Edit controls */}
        {onUpdate && (
          <div className="flex items-center gap-1 shrink-0">
            {isEditing ? (
              <>
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-7 w-7 p-0 text-green-600 hover:text-green-700 hover:bg-green-50"
                  onClick={saveEdit}
                  title="Сохранить"
                >
                  <Check className="w-4 h-4" />
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-7 w-7 p-0 text-destructive hover:bg-destructive/10"
                  onClick={cancelEdit}
                  title="Отмена"
                >
                  <X className="w-4 h-4" />
                </Button>
              </>
            ) : (
              <>
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-7 px-2 gap-1 text-xs text-muted-foreground hover:text-foreground"
                  onClick={() => setShowMethodPicker(true)}
                  title="Выбрать другой метод"
                >
                  <Shuffle className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Метод</span>
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-7 w-7 p-0 text-muted-foreground hover:text-foreground"
                  onClick={startEdit}
                  title="Редактировать блок"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </Button>
              </>
            )}
          </div>
        )}
      </div>

      {/* Frame illustration — full-width Miro board preview */}
      {illustration && (
        <div className="border-t border-b border-border/20 bg-[#f8f9fa]">
          <div className="flex items-center gap-1.5 px-4 py-1.5 border-b border-border/10 bg-white/60">
            <span className="text-[10px] font-semibold text-muted-foreground/70 uppercase tracking-widest">Схема доски Miro</span>
            <span className="text-[10px] text-muted-foreground/50">— {displayBlock.framework}</span>
          </div>
          <div style={{ height: 190 }}>
            {illustration}
          </div>
        </div>
      )}

      {/* Collapsible sections */}
      <div className="border-t border-border/40 mt-1">
        <AccordionSection
          label="Цель блока"
          icon={<BookOpen className="w-3.5 h-3.5" />}
        >
          {isEditing ? (
            <Textarea
              value={draft.purpose ?? ""}
              onChange={(e) => setDraft((d) => ({ ...d, purpose: e.target.value }))}
              className="min-h-[80px] text-sm"
            />
          ) : (
            <p>{displayBlock.purpose}</p>
          )}
        </AccordionSection>

        <AccordionSection
          label="Инструкции фасилитатору"
          icon={<Zap className="w-3.5 h-3.5" />}
        >
          {isEditing ? (
            <Textarea
              value={draft.instructions ?? ""}
              onChange={(e) => setDraft((d) => ({ ...d, instructions: e.target.value }))}
              className="min-h-[180px] text-sm font-mono leading-relaxed"
            />
          ) : (
            <div className="bg-muted/50 rounded-md p-3 border border-border/40 whitespace-pre-line">
              {displayBlock.instructions}
            </div>
          )}
        </AccordionSection>

        {(block.keyQuestion || (block.focusingQuestions && block.focusingQuestions.length > 0)) && (
          <AccordionSection
            label="Вопросы блока"
            icon={<HelpCircle className="w-3.5 h-3.5" />}
            defaultOpen={false}
          >
            <div className="space-y-3">
              {block.keyQuestion && (
                <div>
                  <p className="text-xs font-semibold text-primary uppercase tracking-wider mb-1.5">
                    Ключевой вопрос
                  </p>
                  <div className="bg-primary/5 border border-primary/20 rounded-lg px-3 py-2.5 text-sm font-medium text-foreground leading-snug">
                    {block.keyQuestion}
                  </div>
                </div>
              )}
              {block.focusingQuestions && block.focusingQuestions.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">
                    Фокусирующие вопросы
                  </p>
                  <ul className="space-y-1.5">
                    {block.focusingQuestions.map((q, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm">
                        <span className="text-primary font-bold mt-0.5 shrink-0">{i + 1}.</span>
                        <span className="text-foreground/80 leading-snug">{q}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </AccordionSection>
        )}

        {(block.participants || (block.materials && block.materials.length > 0)) && (
          <AccordionSection
            label="Участники и материалы"
            icon={<Users className="w-3.5 h-3.5" />}
          >
            <div className="space-y-3">
              {block.participants && (
                <div>
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">
                    <Users className="w-3 h-3" /> Участники
                  </p>
                  {isEditing ? (
                    <Input
                      value={draft.participants ?? ""}
                      onChange={(e) =>
                        setDraft((d) => ({ ...d, participants: e.target.value }))
                      }
                      className="text-sm"
                    />
                  ) : (
                    <p>{displayBlock.participants}</p>
                  )}
                </div>
              )}
              {block.materials && block.materials.length > 0 && (
                <div>
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">
                    <Wrench className="w-3 h-3" /> Материалы
                  </p>
                  <ul className="space-y-0.5">
                    {displayBlock.materials?.map((m, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="text-muted-foreground mt-0.5">•</span>
                        <span>{m}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </AccordionSection>
        )}
      </div>

      <MethodPickerDialog
        open={showMethodPicker}
        onClose={() => setShowMethodPicker(false)}
        onSelect={handleMethodSelect}
      />
    </div>
  );
}

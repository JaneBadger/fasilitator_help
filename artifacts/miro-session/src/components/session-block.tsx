import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import {
  Clock,
  Users,
  Wrench,
  BookOpen,
  ChevronDown,
  ChevronRight,
  Target,
  Lightbulb,
  Map,
  Grid3X3,
  Star,
  Zap,
  Heart,
  Flag,
  Activity,
  MessageCircle,
  Layers,
  Shuffle,
  Award,
  Compass,
  Coffee,
  Book,
  Link,
  CheckCircle,
  Hash,
} from "lucide-react";
import type { SessionBlock as SessionBlockType } from "@workspace/api-client-react";

const ICON_MAP: Record<string, React.ReactNode> = {
  target: <Target className="w-5 h-5" />,
  lightbulb: <Lightbulb className="w-5 h-5" />,
  users: <Users className="w-5 h-5" />,
  map: <Map className="w-5 h-5" />,
  grid: <Grid3X3 className="w-5 h-5" />,
  star: <Star className="w-5 h-5" />,
  zap: <Zap className="w-5 h-5" />,
  heart: <Heart className="w-5 h-5" />,
  flag: <Flag className="w-5 h-5" />,
  clock: <Clock className="w-5 h-5" />,
  "check-circle": <CheckCircle className="w-5 h-5" />,
  "message-circle": <MessageCircle className="w-5 h-5" />,
  layers: <Layers className="w-5 h-5" />,
  shuffle: <Shuffle className="w-5 h-5" />,
  award: <Award className="w-5 h-5" />,
  compass: <Compass className="w-5 h-5" />,
  activity: <Activity className="w-5 h-5" />,
  coffee: <Coffee className="w-5 h-5" />,
  book: <Book className="w-5 h-5" />,
  link: <Link className="w-5 h-5" />,
};

function FrameVisual({ icon, color }: { icon?: string; color?: string }) {
  const iconNode = icon ? ICON_MAP[icon] ?? <Hash className="w-5 h-5" /> : <Hash className="w-5 h-5" />;
  return (
    <div
      className="flex-shrink-0 w-12 h-12 rounded-xl flex items-center justify-center shadow-sm"
      style={{ backgroundColor: color ? color + "22" : "#f0f0f0", border: `2px solid ${color || "#ccc"}33` }}
    >
      <span style={{ color: color || "#888" }}>{iconNode}</span>
    </div>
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
        <div className="px-4 pb-3 text-sm text-foreground/80 leading-relaxed">
          {children}
        </div>
      )}
    </div>
  );
}

export function SessionBlock({ block, index }: { block: SessionBlockType; index: number }) {
  const blockColor = block.color || "hsl(var(--primary))";

  return (
    <div
      className="rounded-xl border bg-card shadow-sm overflow-hidden hover:shadow-md transition-shadow"
      data-testid={`session-block-${block.id || index}`}
      style={{ borderLeft: `4px solid ${blockColor}` }}
    >
      {/* Header row */}
      <div className="flex items-center gap-3 px-4 py-3">
        <FrameVisual icon={block.icon} color={blockColor} />

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className="text-xs font-semibold px-2 py-0.5 rounded-full"
              style={{ backgroundColor: blockColor + "22", color: blockColor }}
            >
              {index + 1}
            </span>
            <h3 className="text-base font-semibold text-foreground truncate">{block.title}</h3>
          </div>
          <div className="flex items-center gap-3 mt-0.5">
            <Badge
              variant="outline"
              className="text-xs font-normal px-2 py-0 h-5 border-border/50 text-muted-foreground"
            >
              {block.framework}
            </Badge>
            <span className="flex items-center gap-1 text-xs text-muted-foreground whitespace-nowrap">
              <Clock className="w-3 h-3" />
              {block.duration}
            </span>
          </div>
        </div>
      </div>

      {/* Collapsible sections */}
      <div className="border-t border-border/50">
        <AccordionSection label="Цель блока" icon={<BookOpen className="w-3.5 h-3.5" />} defaultOpen={false}>
          <p>{block.purpose}</p>
        </AccordionSection>

        <AccordionSection label="Инструкции фасилитатору" icon={<Zap className="w-3.5 h-3.5" />} defaultOpen={false}>
          <div className="bg-muted/50 rounded-md p-3 border border-border/40 whitespace-pre-line">
            {block.instructions}
          </div>
        </AccordionSection>

        {(block.participants || (block.materials && block.materials.length > 0)) && (
          <AccordionSection label="Участники и материалы" icon={<Users className="w-3.5 h-3.5" />} defaultOpen={false}>
            <div className="space-y-3">
              {block.participants && (
                <div>
                  <span className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">
                    <Users className="w-3 h-3" /> Участники
                  </span>
                  <p>{block.participants}</p>
                </div>
              )}
              {block.materials && block.materials.length > 0 && (
                <div>
                  <span className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">
                    <Wrench className="w-3 h-3" /> Материалы
                  </span>
                  <ul className="space-y-0.5">
                    {block.materials.map((m, i) => (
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
    </div>
  );
}

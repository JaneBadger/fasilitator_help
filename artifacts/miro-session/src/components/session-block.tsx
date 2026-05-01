import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import {
  Clock,
  Users,
  Wrench,
  Zap,
  BookOpen,
  ChevronDown,
  ChevronRight,
} from "lucide-react";
import type { SessionBlock as SessionBlockType } from "@workspace/api-client-react";
import { getFrameIllustration } from "./frame-illustrations";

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

export function SessionBlock({ block, index }: { block: SessionBlockType; index: number }) {
  const blockColor = block.color || "hsl(var(--primary))";
  const illustration = getFrameIllustration(block.framework || "", blockColor);

  return (
    <div
      className="rounded-xl border bg-card shadow-sm overflow-hidden hover:shadow-md transition-shadow"
      data-testid={`session-block-${block.id || index}`}
      style={{ borderLeft: `4px solid ${blockColor}` }}
    >
      {/* Header */}
      <div className="flex items-center gap-3 px-4 pt-3 pb-2">
        <span
          className="text-xs font-bold px-2.5 py-1 rounded-full flex-shrink-0"
          style={{ backgroundColor: blockColor + "22", color: blockColor }}
        >
          {index + 1}
        </span>
        <div className="flex-1 min-w-0">
          <h3 className="text-base font-semibold text-foreground leading-tight">{block.title}</h3>
          <div className="flex items-center gap-2 mt-0.5">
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
          </div>
        </div>
      </div>

      {/* Frame illustration */}
      <div className="mx-4 mb-1 rounded-lg overflow-hidden border border-border/30" style={{ height: 110 }}>
        {illustration}
      </div>

      {/* Collapsible sections */}
      <div className="border-t border-border/40 mt-1">
        <AccordionSection
          label="Цель блока"
          icon={<BookOpen className="w-3.5 h-3.5" />}
        >
          <p>{block.purpose}</p>
        </AccordionSection>

        <AccordionSection
          label="Инструкции фасилитатору"
          icon={<Zap className="w-3.5 h-3.5" />}
        >
          <div className="bg-muted/50 rounded-md p-3 border border-border/40 whitespace-pre-line">
            {block.instructions}
          </div>
        </AccordionSection>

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
                  <p>{block.participants}</p>
                </div>
              )}
              {block.materials && block.materials.length > 0 && (
                <div>
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">
                    <Wrench className="w-3 h-3" /> Материалы
                  </p>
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

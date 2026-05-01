import { CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock, Users, Wrench, Settings, BookOpen, Hash } from "lucide-react";
import type { SessionBlock as SessionBlockType } from "@workspace/api-client-react";

export function SessionBlock({ block, index }: { block: SessionBlockType; index: number }) {
  const headerStyle = {
    backgroundColor: block.color || "hsl(var(--primary))",
    color: "#fff",
  };

  return (
    <div className="overflow-hidden border shadow-sm transition-all hover:shadow-md relative pl-12 rounded-lg bg-card" data-testid={`session-block-${block.id || index}`}>
      {/* Timeline connector */}
      <div className="absolute left-[23px] top-0 bottom-0 w-[2px] bg-border z-0"></div>

      {/* Timeline dot */}
      <div
        className="absolute left-[16px] top-6 w-4 h-4 rounded-full z-10 border-2 border-background shadow-sm"
        style={{ backgroundColor: block.color || "hsl(var(--primary))" }}
      ></div>

      <div className="ml-2">
        <div className="px-6 py-3 border-b flex justify-between items-center" style={headerStyle}>
          <div className="flex items-center gap-3">
            <Badge variant="secondary" className="bg-white/20 hover:bg-white/30 text-white border-none font-medium rounded-sm">
              <Hash className="w-3 h-3 mr-1" />
              {block.framework}
            </Badge>
            <h3 className="text-lg font-semibold tracking-tight">{block.title}</h3>
          </div>
          <div className="flex items-center gap-2 text-sm font-medium bg-black/20 px-2 py-1 rounded-md whitespace-nowrap">
            <Clock className="w-4 h-4" />
            {block.duration}
          </div>
        </div>

        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="col-span-2 space-y-4">
              <div>
                <h4 className="text-sm font-bold text-muted-foreground uppercase tracking-wider mb-2 flex items-center gap-2">
                  <BookOpen className="w-4 h-4" />
                  Цель блока
                </h4>
                <p className="text-foreground/90 leading-relaxed">{block.purpose}</p>
              </div>

              <div>
                <h4 className="text-sm font-bold text-muted-foreground uppercase tracking-wider mb-2 flex items-center gap-2">
                  <Settings className="w-4 h-4" />
                  Инструкции фасилитатору
                </h4>
                <div className="bg-secondary/50 p-4 rounded-md border border-border/50 text-sm leading-relaxed">
                  {block.instructions}
                </div>
              </div>
            </div>

            <div className="space-y-4 bg-muted/30 p-4 rounded-lg border border-border/30">
              {block.participants && (
                <div>
                  <h4 className="text-sm font-bold text-muted-foreground uppercase tracking-wider mb-2 flex items-center gap-2">
                    <Users className="w-4 h-4" />
                    Участники
                  </h4>
                  <p className="text-sm">{block.participants}</p>
                </div>
              )}

              {block.materials && block.materials.length > 0 && (
                <div>
                  <h4 className="text-sm font-bold text-muted-foreground uppercase tracking-wider mb-2 flex items-center gap-2">
                    <Wrench className="w-4 h-4" />
                    Материалы
                  </h4>
                  <ul className="space-y-1">
                    {block.materials.map((m, i) => (
                      <li key={i} className="text-sm flex items-start gap-2">
                        <span className="text-muted-foreground mt-0.5">•</span>
                        <span>{m}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </div>
    </div>
  );
}

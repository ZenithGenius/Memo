import type { ReactNode } from "react";
import { Card } from "./card";
import { cn } from "./cn";
import { InfoTip } from "./info-tip";

/** En-tête de page ; `help` ajoute un bouton ⓘ à côté du titre. */
export function PageHeader({ title, description, actions, help }: { title: string; description?: string; actions?: ReactNode; help?: ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
      <div>
        <div className="flex items-center gap-1.5">
          <h1 className="ui-title">{title}</h1>
          {help && <InfoTip label={`Aide : ${title}`} align="left">{help}</InfoTip>}
        </div>
        {description && <p className="ui-subtitle mt-1 max-w-3xl">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

type Color = "accent" | "green" | "amber" | "red";
const iconColors: Record<Color, string> = {
  accent: "bg-accent-muted text-accent-strong",
  green: "bg-success-muted text-success",
  amber: "bg-warning-muted text-warning",
  red: "bg-danger-muted text-danger",
};

/** Carte d'indicateur ; `formula` explique le calcul derrière un bouton ⓘ. */
export function StatCard({ label, value, hint, icon, color = "accent", formula }: { label: string; value: ReactNode; hint?: ReactNode; icon: ReactNode; color?: Color; formula?: string }) {
  return (
    <Card className="grid gap-3 p-4">
      <div className="flex items-center justify-between gap-2">
        <span className="ui-label flex items-center gap-0.5">
          {label}
          {formula && <InfoTip label={`Comment est calculé : ${label}`} align="left">{formula}</InfoTip>}
        </span>
        <span className={cn("grid size-9 shrink-0 place-items-center rounded-xl", iconColors[color])}>{icon}</span>
      </div>
      <div className="font-heading text-[1.65rem] leading-none font-semibold tracking-tight text-fg">{value}</div>
      {hint && <div className="ui-meta">{hint}</div>}
    </Card>
  );
}

import { MoreVertical } from "lucide-react";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { cn } from "./cn";

export interface RowAction {
  key: string;
  label: string;
  icon?: ReactNode;
  danger?: boolean;
  onSelect: () => void;
}

const WIDTH = 200;
const ITEM = 36;

/** Position du menu : sous le bouton, ou au-dessus s'il manque de place ; toujours dans la fenêtre. */
export function menuPosition(trigger: DOMRect, items: number, viewport: { w: number; h: number }) {
  const height = items * ITEM + 12;
  const up = viewport.h - trigger.bottom < height && trigger.top > height;
  const top = up ? trigger.top - height - 4 : trigger.bottom + 4;
  const left = Math.min(Math.max(8, trigger.right - WIDTH), viewport.w - WIDTH - 8);
  return { top, left };
}

/**
 * Menu ⋮ des actions d'une ligne de tableau. Rendu hors du tableau (portail)
 * pour ne pas être coupé par son défilement ; clavier : Échap ferme, flèches
 * pour se déplacer, le focus revient au bouton.
 */
export function RowMenu({ items, label }: { items: RowAction[]; label: string }) {
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const id = useId();

  const close = () => { setPos(null); trigger.current?.focus(); };
  const open = () => {
    const r = trigger.current?.getBoundingClientRect();
    if (r) setPos(menuPosition(r, items.length, { w: window.innerWidth, h: window.innerHeight }));
  };

  useEffect(() => {
    if (!pos) return;
    menu.current?.querySelector<HTMLButtonElement>("[role=menuitem]")?.focus();
    const outside = (e: MouseEvent) => {
      const t = e.target as Node;
      if (!menu.current?.contains(t) && !trigger.current?.contains(t)) setPos(null);
    };
    const dismiss = () => { setPos(null); };
    document.addEventListener("mousedown", outside);
    window.addEventListener("scroll", dismiss, true);
    window.addEventListener("resize", dismiss);
    return () => {
      document.removeEventListener("mousedown", outside);
      window.removeEventListener("scroll", dismiss, true);
      window.removeEventListener("resize", dismiss);
    };
  }, [pos]);

  // Les événements d'un portail remontent aux parents React (la ligne du
  // tableau) : ils s'arrêtent ici pour ne pas ouvrir la ligne en même temps.
  const onKey = (e: React.KeyboardEvent) => {
    e.stopPropagation();
    const entries = [...(menu.current?.querySelectorAll<HTMLButtonElement>("[role=menuitem]") ?? [])];
    const i = entries.indexOf(document.activeElement as HTMLButtonElement);
    if (e.key === "Escape") { e.preventDefault(); close(); }
    if (e.key === "ArrowDown") { e.preventDefault(); entries[(i + 1) % entries.length]?.focus(); }
    if (e.key === "ArrowUp") { e.preventDefault(); entries[(i - 1 + entries.length) % entries.length]?.focus(); }
  };

  return (
    <>
      <button
        ref={trigger}
        type="button"
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={pos !== null}
        aria-controls={pos ? id : undefined}
        onKeyDown={(e) => { e.stopPropagation(); }}
        onClick={(e) => { e.stopPropagation(); if (pos) close(); else open(); }}
        className="grid size-8 place-items-center rounded-md text-fg-muted hover:bg-subtle hover:text-fg"
      >
        <MoreVertical className="size-4" aria-hidden />
      </button>
      {pos && createPortal(
        <div
          ref={menu}
          id={id}
          role="menu"
          aria-label={label}
          onKeyDown={onKey}
          style={{ top: pos.top, left: pos.left, width: WIDTH }}
          className="animate-fade-in fixed z-50 grid rounded-lg border border-line bg-raised p-1.5 shadow-lg"
        >
          {items.map((a) => (
            <button
              key={a.key}
              type="button"
              role="menuitem"
              onClick={(e) => { e.stopPropagation(); close(); a.onSelect(); }}
              className={cn(
                "flex h-9 items-center gap-2.5 rounded-md px-2.5 text-left text-sm focus:outline-none",
                a.danger ? "text-danger hover:bg-danger-muted focus:bg-danger-muted" : "text-fg hover:bg-subtle focus:bg-subtle",
              )}
            >
              {a.icon}
              {a.label}
            </button>
          ))}
        </div>,
        document.body,
      )}
    </>
  );
}

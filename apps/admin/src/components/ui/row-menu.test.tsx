import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { RowMenu, menuPosition } from "./row-menu";

const rect = (top: number, bottom: number, right: number) => ({ top, bottom, right }) as DOMRect;

describe("menu des actions d'une ligne", () => {
  it("s'ouvre sous le bouton, ou au-dessus en bas de fenêtre, sans sortir de l'écran", () => {
    expect(menuPosition(rect(100, 132, 900), 3, { w: 1280, h: 800 })).toEqual({ top: 136, left: 700 });
    const low = menuPosition(rect(760, 792, 900), 3, { w: 1280, h: 800 });
    expect(low.top).toBeLessThan(760);
    expect(menuPosition(rect(100, 132, 50), 2, { w: 1280, h: 800 }).left).toBe(8);
  });

  it("exécute l'action choisie, et Échap referme en rendant le focus", async () => {
    const user = userEvent.setup();
    const edit = vi.fn();
    render(<RowMenu label="Actions pour Encore" items={[{ key: "e", label: "Modifier", onSelect: edit }, { key: "r", label: "Retirer", danger: true, onSelect: vi.fn() }]} />);
    const trigger = screen.getByRole("button", { name: "Actions pour Encore" });
    await user.click(trigger);
    expect(screen.getByRole("menuitem", { name: "Modifier" })).toHaveFocus();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("menu")).toBeNull();
    expect(trigger).toHaveFocus();
    await user.click(trigger);
    await user.click(screen.getByRole("menuitem", { name: "Modifier" }));
    expect(edit).toHaveBeenCalledOnce();
  });

  it("dans une ligne cliquable, le menu n'ouvre pas la ligne", async () => {
    const user = userEvent.setup();
    const openRow = vi.fn();
    render(
      <table><tbody><tr onClick={openRow} onKeyDown={openRow}><td>
        <RowMenu label="Actions" items={[{ key: "e", label: "Modifier", onSelect: vi.fn() }]} />
      </td></tr></tbody></table>,
    );
    await user.click(screen.getByRole("button", { name: "Actions" }));
    await user.keyboard("{ArrowDown}{Enter}");
    expect(openRow).not.toHaveBeenCalled();
  });
});

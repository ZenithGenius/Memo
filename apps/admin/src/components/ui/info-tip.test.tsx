import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { InfoTip } from "./info-tip";

describe("aide ⓘ", () => {
  it("s'ouvre au clic et se referme avec Échap", async () => {
    const user = userEvent.setup();
    render(<InfoTip label="Comment est calculé : Abonnés actifs">Comptes avec un abonnement en cours.</InfoTip>);
    const button = screen.getByRole("button", { name: "Comment est calculé : Abonnés actifs" });
    expect(screen.queryByRole("note")).toBeNull();
    await user.click(button);
    expect(screen.getByRole("note")).toHaveTextContent("Comptes avec un abonnement en cours.");
    expect(button).toHaveAttribute("aria-expanded", "true");
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("note")).toBeNull();
  });
});

import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi, beforeEach } from "vitest";

import App from "./App";

const getSessionTokenMock = vi.fn();

vi.mock("@/lib/api", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/api")>();
  return {
    ...actual,
    getSessionToken: (...args: unknown[]) => getSessionTokenMock(...args),
  };
});

describe("App", () => {
  beforeEach(() => {
    getSessionTokenMock.mockReset();
  });

  it("opens on Sign in / Create account, with no menu around it", () => {
    getSessionTokenMock.mockReturnValue(null);
    const { container } = render(
      <MemoryRouter>
        <App />
      </MemoryRouter>,
    );
    expect(container.firstChild).not.toBeNull();
    // The menu belongs to the screens behind sign-in, so none of its links is here.
    expect(screen.queryByRole("link", { name: "My library" })).toBeNull();
  });

  it("[AC-007] treats an ended session as a signed-out visitor and shows only the sign-in page", () => {
    getSessionTokenMock.mockReturnValue(null);
    render(
      <MemoryRouter initialEntries={["/library"]}>
        <App />
      </MemoryRouter>,
    );

    expect(screen.queryByRole("link", { name: "My library" })).toBeNull();
    expect(screen.getAllByRole("button", { name: "Sign in" }).length).toBeGreaterThan(0);
  });

  it("[AC-008] treats an expired session as signed out and requires signing in again", () => {
    // No configured-expiry timer in the frontend: an expired session simply has no
    // valid token to send, exactly like a session that was never there.
    getSessionTokenMock.mockReturnValue(null);
    render(
      <MemoryRouter initialEntries={["/shelf-detail"]}>
        <App />
      </MemoryRouter>,
    );

    expect(screen.queryByRole("link", { name: "Shelf" })).toBeNull();
    expect(screen.getAllByRole("button", { name: "Sign in" }).length).toBeGreaterThan(0);
  });

  it("opens the library for a session that is still valid", () => {
    getSessionTokenMock.mockReturnValue(crypto.randomUUID());
    render(
      <MemoryRouter initialEntries={["/library"]}>
        <App />
      </MemoryRouter>,
    );

    expect(screen.getByRole("link", { name: "My library" })).toBeInTheDocument();
  });
});

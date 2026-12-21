import { render, screen as rtlScreen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi, beforeEach } from "vitest";

import Screen from "./Library";

const postMock = vi.fn();
const clearSessionTokenMock = vi.fn();
const navigateMock = vi.fn();

vi.mock("@/api/client", () => ({
  api: {
    POST: (...args: unknown[]) => postMock(...args),
  },
}));

vi.mock("@/lib/api", () => ({
  clearSessionToken: (...args: unknown[]) => clearSessionTokenMock(...args),
}));

vi.mock("@/lib/navigate", () => ({
  useNavigate: () => navigateMock,
}));

function renderScreen() {
  return render(
    <MemoryRouter>
      <Screen />
    </MemoryRouter>,
  );
}

describe("Library screen - sign out", () => {
  beforeEach(() => {
    postMock.mockReset();
    clearSessionTokenMock.mockReset();
    navigateMock.mockReset();
  });

  it("[AC-006] ends the session and returns to the sign-in page", async () => {
    postMock.mockResolvedValueOnce({
      response: { status: 200 },
      data: undefined,
      error: undefined,
    });
    const user = userEvent.setup();
    renderScreen();

    await user.click(rtlScreen.getByRole("button", { name: "Sign out" }));

    await waitFor(() => {
      expect(postMock).toHaveBeenCalledWith("/auth/sign-out");
    });
    expect(clearSessionTokenMock).toHaveBeenCalled();
    expect(navigateMock).toHaveBeenCalledWith("sign-in");
  });

  it("[AC-006] still ends the local session and returns to sign-in even if the call fails", async () => {
    postMock.mockRejectedValueOnce(new Error("network error"));
    const user = userEvent.setup();
    renderScreen();

    await user.click(rtlScreen.getByRole("button", { name: "Sign out" }));

    await waitFor(() => {
      expect(clearSessionTokenMock).toHaveBeenCalled();
    });
    expect(navigateMock).toHaveBeenCalledWith("sign-in");
  });
});

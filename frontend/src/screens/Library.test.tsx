import { render, screen as rtlScreen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi, beforeEach } from "vitest";

import { apiError, apiOk } from "@/api/test-responses";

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

describe("Library screen - create shelf", () => {
  beforeEach(() => {
    postMock.mockReset();
    clearSessionTokenMock.mockReset();
    navigateMock.mockReset();
  });

  async function openCreatePanel(user: ReturnType<typeof userEvent.setup>) {
    await user.click(rtlScreen.getByRole("button", { name: "New shelf" }));
  }

  it("[AC-013] creates the shelf and shows it in the shelf list", async () => {
    postMock.mockResolvedValueOnce(apiOk({ id: "s_new", name: "Poetry" }, 201));
    const user = userEvent.setup();
    renderScreen();

    await openCreatePanel(user);
    await user.type(rtlScreen.getByLabelText(/shelf name/i), "Poetry");
    await user.click(rtlScreen.getByRole("button", { name: "Create shelf" }));

    await waitFor(() => {
      expect(postMock).toHaveBeenCalledWith("/shelves", { body: { name: "Poetry" } });
    });
    expect(await rtlScreen.findByText('Shelf "Poetry" created.')).toBeInTheDocument();
  });

  it("[AC-014] tells the user the name is taken when creation is rejected as a duplicate", async () => {
    postMock.mockResolvedValueOnce(
      apiError(
        { code: "SHELF_NAME_TAKEN", message: "You already have a shelf with this name." },
        409,
      ),
    );
    const user = userEvent.setup();
    renderScreen();

    await openCreatePanel(user);
    await user.type(rtlScreen.getByLabelText(/shelf name/i), "Read in 2026");
    await user.click(rtlScreen.getByRole("button", { name: "Create shelf" }));

    expect(
      await rtlScreen.findByText("You already have a shelf with this name."),
    ).toBeInTheDocument();
  });

  it("[AC-015] tells the user the name must be at most 100 characters when it is too long", async () => {
    postMock.mockResolvedValueOnce(
      apiError(
        { code: "SHELF_NAME_TOO_LONG", message: "A shelf name must be at most 100 characters." },
        400,
      ),
    );
    const user = userEvent.setup();
    renderScreen();

    await openCreatePanel(user);
    await user.type(rtlScreen.getByLabelText(/shelf name/i), "a".repeat(101));
    await user.click(rtlScreen.getByRole("button", { name: "Create shelf" }));

    expect(
      await rtlScreen.findByText("A shelf name must be at most 100 characters."),
    ).toBeInTheDocument();
  });

  it("[AC-015] blocks submission of an empty name without calling the API", async () => {
    const user = userEvent.setup();
    renderScreen();

    await openCreatePanel(user);
    await user.click(rtlScreen.getByRole("button", { name: "Create shelf" }));

    expect(await rtlScreen.findByRole("alert")).toBeInTheDocument();
    expect(postMock).not.toHaveBeenCalled();
  });
});

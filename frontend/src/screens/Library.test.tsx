import { render, screen as rtlScreen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi, beforeEach } from "vitest";

import { apiError, apiOk } from "@/api/test-responses";

import Screen from "./Library";

const postMock = vi.fn();
const getMock = vi.fn();
const patchMock = vi.fn();
const deleteMock = vi.fn();
const clearSessionTokenMock = vi.fn();
const navigateMock = vi.fn();

vi.mock("@/api/client", () => ({
  api: {
    GET: (...args: unknown[]) => getMock(...args),
    POST: (...args: unknown[]) => postMock(...args),
    PATCH: (...args: unknown[]) => patchMock(...args),
    DELETE: (...args: unknown[]) => deleteMock(...args),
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

function setViewportWidth(width: number) {
  Object.defineProperty(window, "innerWidth", {
    writable: true,
    configurable: true,
    value: width,
  });
  window.dispatchEvent(new Event("resize"));
}

describe("Library screen - sign out", () => {
  beforeEach(() => {
    postMock.mockReset();
    getMock.mockReset();
    getMock.mockResolvedValue(apiOk([]));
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
    getMock.mockReset();
    getMock.mockResolvedValue(apiOk([]));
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

describe("Library screen - rename shelf", () => {
  beforeEach(() => {
    postMock.mockReset();
    getMock.mockReset();
    patchMock.mockReset();
    clearSessionTokenMock.mockReset();
    navigateMock.mockReset();
  });

  async function openRenamePanel(user: ReturnType<typeof userEvent.setup>, shelfName: string) {
    await user.click(rtlScreen.getByRole("button", { name: "Rename " + shelfName }));
  }

  it("[AC-016] renames the shelf and shows the success message", async () => {
    getMock.mockResolvedValueOnce(apiOk([{ id: "shl_1", name: "Poetry" }]));
    patchMock.mockResolvedValueOnce(apiOk({ id: "shl_1", name: "Winter poetry" }));
    const user = userEvent.setup();
    renderScreen();

    expect(await rtlScreen.findByText("Poetry")).toBeInTheDocument();
    await openRenamePanel(user, "Poetry");

    const nameField = rtlScreen.getByLabelText(/shelf name/i);
    await user.clear(nameField);
    await user.type(nameField, "Winter poetry");
    await user.click(rtlScreen.getByRole("button", { name: "Save name" }));

    await waitFor(() => {
      expect(patchMock).toHaveBeenCalledWith("/shelves/{id}", {
        params: { path: { id: "shl_1" } },
        body: { name: "Winter poetry" },
      });
    });
    expect(await rtlScreen.findByText("Shelf renamed to Winter poetry.")).toBeInTheDocument();
  });

  it("[AC-017] tells the user the name is taken when the rename is rejected as a duplicate", async () => {
    getMock.mockResolvedValueOnce(
      apiOk([
        { id: "shl_1", name: "Poetry" },
        { id: "shl_2", name: "Fiction" },
      ]),
    );
    patchMock.mockResolvedValueOnce(
      apiError(
        { code: "SHELF_NAME_TAKEN", message: "You already have a shelf with this name." },
        409,
      ),
    );
    const user = userEvent.setup();
    renderScreen();

    expect(await rtlScreen.findByText("Poetry")).toBeInTheDocument();
    await openRenamePanel(user, "Poetry");

    const nameField = rtlScreen.getByLabelText(/shelf name/i);
    await user.clear(nameField);
    await user.type(nameField, "Fiction");
    await user.click(rtlScreen.getByRole("button", { name: "Save name" }));

    expect(
      await rtlScreen.findByText("You already have a shelf with this name."),
    ).toBeInTheDocument();
  });

  it("[AC-018] tells the user the name must be at most 100 characters when it is too long", async () => {
    getMock.mockResolvedValueOnce(apiOk([{ id: "shl_1", name: "Poetry" }]));
    patchMock.mockResolvedValueOnce(
      apiError(
        { code: "SHELF_NAME_TOO_LONG", message: "A shelf name must be at most 100 characters." },
        400,
      ),
    );
    const user = userEvent.setup();
    renderScreen();

    expect(await rtlScreen.findByText("Poetry")).toBeInTheDocument();
    await openRenamePanel(user, "Poetry");

    const nameField = rtlScreen.getByLabelText(/shelf name/i);
    await user.clear(nameField);
    await user.type(nameField, "a".repeat(101));
    await user.click(rtlScreen.getByRole("button", { name: "Save name" }));

    expect(
      await rtlScreen.findByText("A shelf name must be at most 100 characters."),
    ).toBeInTheDocument();
  });

  it("[AC-018] blocks submission of an empty name without calling the API", async () => {
    getMock.mockResolvedValueOnce(apiOk([{ id: "shl_1", name: "Poetry" }]));
    const user = userEvent.setup();
    renderScreen();

    expect(await rtlScreen.findByText("Poetry")).toBeInTheDocument();
    await openRenamePanel(user, "Poetry");

    const nameField = rtlScreen.getByLabelText(/shelf name/i);
    await user.clear(nameField);
    await user.click(rtlScreen.getByRole("button", { name: "Save name" }));

    expect(await rtlScreen.findByRole("alert")).toBeInTheDocument();
    expect(patchMock).not.toHaveBeenCalled();
  });
});

describe("Library screen - load shelves", () => {
  beforeEach(() => {
    postMock.mockReset();
    getMock.mockReset();
    clearSessionTokenMock.mockReset();
    navigateMock.mockReset();
  });

  it("[AC-011] shows only the signed-in user's own shelves and lets one be selected", async () => {
    getMock.mockResolvedValueOnce(
      apiOk([
        { id: "shl_1", name: "Winter nonfiction" },
        { id: "shl_2", name: "Poetry" },
      ]),
    );
    const user = userEvent.setup();
    renderScreen();

    expect(await rtlScreen.findByText("Winter nonfiction")).toBeInTheDocument();
    expect(rtlScreen.getByText("Poetry")).toBeInTheDocument();
    expect(getMock).toHaveBeenCalledWith("/shelves");

    await user.click(rtlScreen.getByText("Winter nonfiction"));

    expect(navigateMock).toHaveBeenCalledWith("shelf-detail");
  });

  it("[AC-012] invites the user to create their first shelf when they have none", async () => {
    getMock.mockResolvedValueOnce(apiOk([]));
    renderScreen();

    expect(
      await rtlScreen.findByText(
        "No shelves yet. Create your first one, then start adding books to it.",
      ),
    ).toBeInTheDocument();
  });

  it("[AC-011] shows a message with a way to retry when the shelves fail to load", async () => {
    getMock.mockResolvedValueOnce(
      apiError({ code: "SERVER_ERROR", message: "Something went wrong." }, 500),
    );
    renderScreen();

    expect(await rtlScreen.findByText("Your shelves did not load. Try again.")).toBeInTheDocument();
  });
});

describe("Library screen - delete shelf", () => {
  beforeEach(() => {
    postMock.mockReset();
    getMock.mockReset();
    deleteMock.mockReset();
    clearSessionTokenMock.mockReset();
    navigateMock.mockReset();
  });

  it("[AC-019] deletes the shelf and its books from the library", async () => {
    getMock.mockResolvedValueOnce(apiOk([{ id: "shl_1", name: "Poetry" }]));
    deleteMock.mockResolvedValueOnce(apiOk(undefined, 204));
    const user = userEvent.setup();
    renderScreen();

    expect(await rtlScreen.findByText("Poetry")).toBeInTheDocument();
    await user.click(rtlScreen.getByRole("button", { name: "Delete Poetry" }));
    await user.click(rtlScreen.getByRole("button", { name: "Delete shelf and its books" }));

    await waitFor(() => {
      expect(deleteMock).toHaveBeenCalledWith("/shelves/{id}", {
        params: { path: { id: "shl_1" } },
      });
    });
    expect(await rtlScreen.findByText('"Poetry" deleted.')).toBeInTheDocument();
    expect(rtlScreen.queryByText("Poetry")).not.toBeInTheDocument();
  });

  it("[AC-020] no longer shows the deleted shelf after the library is viewed again", async () => {
    getMock.mockResolvedValueOnce(apiOk([{ id: "shl_1", name: "Poetry" }]));
    deleteMock.mockResolvedValueOnce(apiOk(undefined, 204));
    getMock.mockResolvedValueOnce(apiOk([]));
    const user = userEvent.setup();
    renderScreen();

    expect(await rtlScreen.findByText("Poetry")).toBeInTheDocument();
    await user.click(rtlScreen.getByRole("button", { name: "Delete Poetry" }));
    await user.click(rtlScreen.getByRole("button", { name: "Delete shelf and its books" }));

    await waitFor(() => {
      expect(deleteMock).toHaveBeenCalled();
    });

    renderScreen();

    expect(
      await rtlScreen.findByText(
        "No shelves yet. Create your first one, then start adding books to it.",
      ),
    ).toBeInTheDocument();
  });

  it("[AC-019] shows an error and keeps the shelf when deletion fails", async () => {
    getMock.mockResolvedValueOnce(apiOk([{ id: "shl_1", name: "Poetry" }]));
    deleteMock.mockResolvedValueOnce(
      apiError({ code: "SERVER_ERROR", message: "Something went wrong." }, 500),
    );
    const user = userEvent.setup();
    renderScreen();

    expect(await rtlScreen.findByText("Poetry")).toBeInTheDocument();
    await user.click(rtlScreen.getByRole("button", { name: "Delete Poetry" }));
    await user.click(rtlScreen.getByRole("button", { name: "Delete shelf and its books" }));

    expect(await rtlScreen.findByText("Something went wrong. Try again.")).toBeInTheDocument();
    expect(rtlScreen.getByText("Poetry")).toBeInTheDocument();
  });
});

describe("Library screen - no sharing, admin, or account deletion", () => {
  beforeEach(() => {
    postMock.mockReset();
    getMock.mockReset();
    getMock.mockResolvedValue(apiOk([{ id: "shl_1", name: "Poetry" }]));
    clearSessionTokenMock.mockReset();
    navigateMock.mockReset();
  });

  it("[AC-032] renders no shelf-sharing, admin/role management, or account-deletion controls", async () => {
    renderScreen();

    expect(await rtlScreen.findByText("Poetry")).toBeInTheDocument();

    const forbiddenNames =
      /share|sharing|invite|collaborat|admin|role|permission|delete account|delete my account|close account|deactivate account/i;

    rtlScreen.getAllByRole("button").forEach((button) => {
      expect(button.textContent ?? "").not.toMatch(forbiddenNames);
    });
    rtlScreen.queryAllByRole("link").forEach((link) => {
      expect(link.textContent ?? "").not.toMatch(forbiddenNames);
    });
    expect(rtlScreen.queryByText(forbiddenNames)).not.toBeInTheDocument();
  });
});

describe("Library screen - responsive layout", () => {
  beforeEach(() => {
    getMock.mockReset();
    getMock.mockResolvedValue(apiOk([{ id: "shl_1", name: "Poetry" }]));
  });

  afterEach(() => {
    setViewportWidth(1024);
  });

  it("[AC-033] keeps creating, renaming and deleting shelves usable at a mobile-sized viewport", async () => {
    setViewportWidth(375);
    renderScreen();

    expect(await rtlScreen.findByText("Poetry")).toBeInTheDocument();
    expect(rtlScreen.getByRole("button", { name: "New shelf" })).toBeVisible();
    expect(rtlScreen.getByRole("button", { name: "Rename Poetry" })).toBeVisible();
    expect(rtlScreen.getByRole("button", { name: "Delete Poetry" })).toBeVisible();
  });

  it("[AC-034] keeps creating, renaming and deleting shelves usable at a desktop-sized viewport", async () => {
    setViewportWidth(1440);
    renderScreen();

    expect(await rtlScreen.findByText("Poetry")).toBeInTheDocument();
    expect(rtlScreen.getByRole("button", { name: "New shelf" })).toBeVisible();
    expect(rtlScreen.getByRole("button", { name: "Rename Poetry" })).toBeVisible();
    expect(rtlScreen.getByRole("button", { name: "Delete Poetry" })).toBeVisible();
  });
});

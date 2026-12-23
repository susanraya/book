import { render, screen as rtlScreen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi, beforeEach } from "vitest";

import { apiError, apiOk } from "@/api/test-responses";

import Screen from "./ShelfDetail";

const postMock = vi.fn();
const getMock = vi.fn();
const patchMock = vi.fn();
const deleteMock = vi.fn();
const navigateMock = vi.fn();

vi.mock("@/api/client", () => ({
  api: {
    POST: (...args: unknown[]) => postMock(...args),
    GET: (...args: unknown[]) => getMock(...args),
    PATCH: (...args: unknown[]) => patchMock(...args),
    DELETE: (...args: unknown[]) => deleteMock(...args),
  },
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

describe("ShelfDetail screen - add book", () => {
  beforeEach(() => {
    postMock.mockReset();
    navigateMock.mockReset();
    getMock.mockReset();
    getMock.mockResolvedValue(apiOk([]));
  });

  it("[AC-023] adds the book to the shelf as not-read when title and author are both given", async () => {
    postMock.mockResolvedValueOnce(
      apiOk({ id: "bk_new", title: "Dune", author: "Frank Herbert", read: false }, 201),
    );
    const user = userEvent.setup();
    renderScreen();

    await user.type(rtlScreen.getByLabelText(/title/i), "Dune");
    await user.type(rtlScreen.getByLabelText(/author/i), "Frank Herbert");
    await user.click(rtlScreen.getByRole("button", { name: "Add to shelf" }));

    await waitFor(() => {
      expect(postMock).toHaveBeenCalledWith("/shelves/{id}/books", {
        params: { path: { id: "shl_winter" } },
        body: { title: "Dune", author: "Frank Herbert" },
      });
    });

    expect(
      await rtlScreen.findByText("“Dune” is now at the top of Winter nonfiction."),
    ).toBeInTheDocument();
    expect(await rtlScreen.findByText("Dune")).toBeInTheDocument();
  });

  it("[AC-024] rejects an empty author and does not call the API", async () => {
    const user = userEvent.setup();
    renderScreen();

    await user.type(rtlScreen.getByLabelText(/title/i), "Dune");
    await user.click(rtlScreen.getByRole("button", { name: "Add to shelf" }));

    expect(await rtlScreen.findByText("Enter author.")).toBeInTheDocument();
    expect(postMock).not.toHaveBeenCalled();
  });

  it("[AC-024] rejects an empty title and does not call the API", async () => {
    const user = userEvent.setup();
    renderScreen();

    await user.type(rtlScreen.getByLabelText(/author/i), "Frank Herbert");
    await user.click(rtlScreen.getByRole("button", { name: "Add to shelf" }));

    expect(await rtlScreen.findByText("Enter title.")).toBeInTheDocument();
    expect(postMock).not.toHaveBeenCalled();
  });

  it("[AC-024] shows the server's required-fields message when the API still rejects the add", async () => {
    postMock.mockResolvedValueOnce(
      apiError(
        { code: "BOOK_FIELDS_REQUIRED", message: "Title and author are both required." },
        400,
      ),
    );
    const user = userEvent.setup();
    renderScreen();

    await user.type(rtlScreen.getByLabelText(/title/i), "Dune");
    await user.type(rtlScreen.getByLabelText(/author/i), "Frank Herbert");
    await user.click(rtlScreen.getByRole("button", { name: "Add to shelf" }));

    expect(await rtlScreen.findByText("Title and author are both required.")).toBeInTheDocument();
  });

  it("[AC-021] shows the shelf-full message when the add is blocked and does not add the book", async () => {
    postMock.mockResolvedValueOnce(
      apiError({ code: "SHELF_FULL", message: "This shelf is full." }, 409),
    );
    const user = userEvent.setup();
    renderScreen();

    await user.type(rtlScreen.getByLabelText(/title/i), "Dune");
    await user.type(rtlScreen.getByLabelText(/author/i), "Frank Herbert");
    await user.click(rtlScreen.getByRole("button", { name: "Add to shelf" }));

    expect(await rtlScreen.findByText("This shelf is full.")).toBeInTheDocument();
    expect(rtlScreen.queryByText("Dune")).not.toBeInTheDocument();
  });
});

describe("ShelfDetail screen - view the shelf's books", () => {
  beforeEach(() => {
    postMock.mockReset();
    navigateMock.mockReset();
    getMock.mockReset();
  });

  it("[AC-025] lists the shelf's books newest-first with title, author and read status", async () => {
    getMock.mockResolvedValueOnce(
      apiOk([
        { id: "bk_2", title: "Recent Book", author: "Author Two", read: true },
        { id: "bk_1", title: "Older Book", author: "Author One", read: false },
      ]),
    );
    renderScreen();

    await waitFor(() => {
      expect(getMock).toHaveBeenCalledWith("/shelves/{id}/books", {
        params: { path: { id: "shl_winter" } },
      });
    });

    const titles = await rtlScreen.findAllByText(/Recent Book|Older Book/);
    expect(titles[0]).toHaveTextContent("Recent Book");
    expect(titles[1]).toHaveTextContent("Older Book");
    expect(rtlScreen.getByText("Author Two")).toBeInTheDocument();
    expect(rtlScreen.getByText("Author One")).toBeInTheDocument();
    expect(rtlScreen.getByText("Read")).toBeInTheDocument();
    expect(rtlScreen.getByText("Not read")).toBeInTheDocument();
  });

  it("[AC-026] shows an empty state when the shelf has no books", async () => {
    getMock.mockResolvedValueOnce(apiOk([]));
    renderScreen();

    expect(
      await rtlScreen.findByText(
        "No books on this shelf yet. Add the first one with the form above.",
      ),
    ).toBeInTheDocument();
  });
});

describe("ShelfDetail screen - toggle read status", () => {
  beforeEach(() => {
    postMock.mockReset();
    navigateMock.mockReset();
    getMock.mockReset();
    patchMock.mockReset();
  });

  it("[AC-027] marks a not-read book as read and shows the change in the book list", async () => {
    getMock.mockResolvedValueOnce(
      apiOk([{ id: "bk_1", title: "Dune", author: "Frank Herbert", read: false }]),
    );
    patchMock.mockResolvedValueOnce(
      apiOk({ id: "bk_1", title: "Dune", author: "Frank Herbert", read: true }),
    );
    const user = userEvent.setup();
    renderScreen();

    expect(await rtlScreen.findByText("Not read")).toBeInTheDocument();

    await user.click(rtlScreen.getByRole("button", { name: "Toggle read Dune" }));

    await waitFor(() => {
      expect(patchMock).toHaveBeenCalledWith("/books/{id}", {
        params: { path: { id: "bk_1" } },
        body: { isRead: true },
      });
    });

    expect(await rtlScreen.findByText("Read")).toBeInTheDocument();
    expect(rtlScreen.queryByText("Not read")).not.toBeInTheDocument();
    expect(await rtlScreen.findByText("“Dune” marked read.")).toBeInTheDocument();
  });

  it("[AC-028] marks a read book as not-read and shows the change in the book list", async () => {
    getMock.mockResolvedValueOnce(
      apiOk([{ id: "bk_1", title: "Dune", author: "Frank Herbert", read: true }]),
    );
    patchMock.mockResolvedValueOnce(
      apiOk({ id: "bk_1", title: "Dune", author: "Frank Herbert", read: false }),
    );
    const user = userEvent.setup();
    renderScreen();

    expect(await rtlScreen.findByText("Read")).toBeInTheDocument();

    await user.click(rtlScreen.getByRole("button", { name: "Toggle read Dune" }));

    await waitFor(() => {
      expect(patchMock).toHaveBeenCalledWith("/books/{id}", {
        params: { path: { id: "bk_1" } },
        body: { isRead: false },
      });
    });

    expect(await rtlScreen.findByText("Not read")).toBeInTheDocument();
    expect(rtlScreen.queryByText("Read")).not.toBeInTheDocument();
    expect(await rtlScreen.findByText("“Dune” marked not read.")).toBeInTheDocument();
  });

  it("[AC-027] keeps the book not-read and shows an error when the toggle fails", async () => {
    getMock.mockResolvedValueOnce(
      apiOk([{ id: "bk_1", title: "Dune", author: "Frank Herbert", read: false }]),
    );
    patchMock.mockResolvedValueOnce(
      apiError({ code: "BOOK_NOT_FOUND", message: "This book does not exist." }, 404),
    );
    const user = userEvent.setup();
    renderScreen();

    expect(await rtlScreen.findByText("Not read")).toBeInTheDocument();

    await user.click(rtlScreen.getByRole("button", { name: "Toggle read Dune" }));

    expect(await rtlScreen.findByText("This book does not exist.")).toBeInTheDocument();
    expect(rtlScreen.getByText("Not read")).toBeInTheDocument();
  });
});

describe("ShelfDetail screen - delete a book", () => {
  beforeEach(() => {
    postMock.mockReset();
    navigateMock.mockReset();
    getMock.mockReset();
    patchMock.mockReset();
    deleteMock.mockReset();
  });

  it("[AC-029] removes the book from the shelf's list once the delete succeeds", async () => {
    getMock.mockResolvedValueOnce(
      apiOk([{ id: "bk_1", title: "Dune", author: "Frank Herbert", read: false }]),
    );
    deleteMock.mockResolvedValueOnce(apiOk(undefined, 204));
    const user = userEvent.setup();
    renderScreen();

    expect(await rtlScreen.findByText("Dune")).toBeInTheDocument();

    await user.click(rtlScreen.getByRole("button", { name: "Delete Dune" }));
    await user.click(rtlScreen.getByRole("button", { name: "Delete book" }));

    await waitFor(() => {
      expect(deleteMock).toHaveBeenCalledWith("/books/{id}", {
        params: { path: { id: "bk_1" } },
      });
    });

    expect(rtlScreen.queryByText("Dune")).not.toBeInTheDocument();
    expect(
      await rtlScreen.findByText("“Dune” was deleted from Winter nonfiction."),
    ).toBeInTheDocument();
  });

  it("[AC-029] keeps the book on the shelf and shows an error when the delete fails", async () => {
    getMock.mockResolvedValueOnce(
      apiOk([{ id: "bk_1", title: "Dune", author: "Frank Herbert", read: false }]),
    );
    deleteMock.mockResolvedValueOnce(
      apiError({ code: "BOOK_NOT_FOUND", message: "This book does not exist." }, 404),
    );
    const user = userEvent.setup();
    renderScreen();

    expect(await rtlScreen.findByText("Dune")).toBeInTheDocument();

    await user.click(rtlScreen.getByRole("button", { name: "Delete Dune" }));
    await user.click(rtlScreen.getByRole("button", { name: "Delete book" }));

    expect(await rtlScreen.findByText("Something went wrong. Try again.")).toBeInTheDocument();
    expect(rtlScreen.getByText("Dune")).toBeInTheDocument();
  });
});

describe("ShelfDetail screen - responsive layout", () => {
  beforeEach(() => {
    getMock.mockReset();
    getMock.mockResolvedValue(
      apiOk([{ id: "bk_1", title: "Dune", author: "Frank Herbert", read: false }]),
    );
  });

  afterEach(() => {
    setViewportWidth(1024);
  });

  it("[AC-033] keeps adding, toggling and deleting books usable at a mobile-sized viewport", async () => {
    setViewportWidth(375);
    renderScreen();

    expect(await rtlScreen.findByText("Dune")).toBeInTheDocument();
    expect(rtlScreen.getByLabelText(/title/i)).toBeVisible();
    expect(rtlScreen.getByLabelText(/author/i)).toBeVisible();
    expect(rtlScreen.getByRole("button", { name: "Add to shelf" })).toBeVisible();
    expect(rtlScreen.getByRole("button", { name: "Toggle read Dune" })).toBeVisible();
    expect(rtlScreen.getByRole("button", { name: "Delete Dune" })).toBeVisible();
  });

  it("[AC-034] keeps adding, toggling and deleting books usable at a desktop-sized viewport", async () => {
    setViewportWidth(1440);
    renderScreen();

    expect(await rtlScreen.findByText("Dune")).toBeInTheDocument();
    expect(rtlScreen.getByLabelText(/title/i)).toBeVisible();
    expect(rtlScreen.getByLabelText(/author/i)).toBeVisible();
    expect(rtlScreen.getByRole("button", { name: "Add to shelf" })).toBeVisible();
    expect(rtlScreen.getByRole("button", { name: "Toggle read Dune" })).toBeVisible();
    expect(rtlScreen.getByRole("button", { name: "Delete Dune" })).toBeVisible();
  });
});

import { render, screen as rtlScreen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi, beforeEach } from "vitest";

import { apiError, apiOk } from "@/api/test-responses";

import Screen from "./ShelfDetail";

const postMock = vi.fn();
const navigateMock = vi.fn();

vi.mock("@/api/client", () => ({
  api: {
    POST: (...args: unknown[]) => postMock(...args),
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

describe("ShelfDetail screen - add book", () => {
  beforeEach(() => {
    postMock.mockReset();
    navigateMock.mockReset();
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

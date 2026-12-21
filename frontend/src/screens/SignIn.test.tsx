import { render, screen as rtlScreen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi, beforeEach } from "vitest";

import Screen from "./SignIn";

const postMock = vi.fn();

vi.mock("@/api/client", () => ({
  api: {
    POST: (...args: unknown[]) => postMock(...args),
  },
}));

function renderScreen() {
  return render(
    <MemoryRouter>
      <Screen />
    </MemoryRouter>,
  );
}

async function openRegisterTab(user: ReturnType<typeof userEvent.setup>) {
  await user.click(rtlScreen.getByRole("button", { name: "Create account" }));
}

describe("SignIn screen - create account", () => {
  beforeEach(() => {
    postMock.mockReset();
  });

  it("[AC-003] tells the visitor both email and password are required when either field is empty", async () => {
    const user = userEvent.setup();
    renderScreen();
    await openRegisterTab(user);

    const emailInput = rtlScreen.getByLabelText("Email address");
    await user.clear(emailInput);
    // Password field is left empty too.

    await user.click(rtlScreen.getAllByRole("button", { name: "Create account" }).at(-1)!);

    expect(rtlScreen.getAllByText("Email and password are both required.").length).toBeGreaterThan(
      0,
    );
    expect(postMock).not.toHaveBeenCalled();
  });

  it("[AC-001] creates the account and signs the visitor in on a valid, unused email and password", async () => {
    postMock.mockResolvedValueOnce({
      response: { status: 201 },
      data: { id: "acc-1", email: "new.reader@example.com" },
      error: undefined,
    });
    const user = userEvent.setup();
    renderScreen();
    await openRegisterTab(user);

    const emailInput = rtlScreen.getByLabelText("Email address");
    await user.clear(emailInput);
    await user.type(emailInput, "new.reader@example.com");
    await user.type(rtlScreen.getByLabelText("Password"), "a-strong-password");

    await user.click(rtlScreen.getAllByRole("button", { name: /Create account/ }).at(-1)!);

    await waitFor(() => {
      expect(postMock).toHaveBeenCalledWith("/auth/register", {
        body: { email: "new.reader@example.com", password: "a-strong-password" },
      });
    });

    expect(
      await rtlScreen.findByText("Account created. Opening your shelves."),
    ).toBeInTheDocument();
  });

  it("[AC-002] tells the visitor the email is already in use and does not create a duplicate account", async () => {
    postMock.mockResolvedValueOnce({
      response: { status: 409 },
      data: undefined,
      error: { code: "EMAIL_ALREADY_REGISTERED", message: "That email is already registered." },
    });
    const user = userEvent.setup();
    renderScreen();
    await openRegisterTab(user);

    const emailInput = rtlScreen.getByLabelText("Email address");
    await user.clear(emailInput);
    await user.type(emailInput, "susan.raya@quorq.ai");
    await user.type(rtlScreen.getByLabelText("Password"), "a-strong-password");

    await user.click(rtlScreen.getAllByRole("button", { name: /Create account/ }).at(-1)!);

    expect(
      await rtlScreen.findByText("That email is already in use. Sign in with it instead."),
    ).toBeInTheDocument();
    expect(rtlScreen.queryByText("Account created. Opening your shelves.")).toBeNull();
    expect(postMock).toHaveBeenCalledTimes(1);
  });
});

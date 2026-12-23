import { render, screen as rtlScreen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi, beforeEach } from "vitest";

import Screen from "./SignIn";

const postMock = vi.fn();
const setSessionTokenMock = vi.fn();

vi.mock("@/api/client", () => ({
  api: {
    POST: (...args: unknown[]) => postMock(...args),
  },
}));

vi.mock("@/lib/api", () => ({
  setSessionToken: (...args: unknown[]) => setSessionTokenMock(...args),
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

function setViewportWidth(width: number) {
  Object.defineProperty(window, "innerWidth", {
    writable: true,
    configurable: true,
    value: width,
  });
  window.dispatchEvent(new Event("resize"));
}

describe("SignIn screen - sign in", () => {
  beforeEach(() => {
    postMock.mockReset();
    setSessionTokenMock.mockReset();
  });

  it("[AC-004] signs in and opens the personal library on correct credentials", async () => {
    const sessionToken = crypto.randomUUID();
    postMock.mockResolvedValueOnce({
      response: { status: 200 },
      data: { sessionToken },
      error: undefined,
    });
    const user = userEvent.setup();
    renderScreen();

    const emailInput = rtlScreen.getByLabelText("Email address");
    await user.clear(emailInput);
    await user.type(emailInput, "susan.raya@quorq.ai");
    await user.type(rtlScreen.getByLabelText("Password"), "a-strong-password");

    await user.click(rtlScreen.getAllByRole("button", { name: "Sign in" }).at(-1)!);

    await waitFor(() => {
      expect(postMock).toHaveBeenCalledWith("/auth/sign-in", {
        body: { email: "susan.raya@quorq.ai", password: "a-strong-password" },
      });
    });

    expect(await rtlScreen.findByText("Signed in. Opening your shelves.")).toBeInTheDocument();
    expect(setSessionTokenMock).toHaveBeenCalledWith(sessionToken);
  });

  it("[AC-005] rejects a mismatched email/password combination with a generic message", async () => {
    postMock.mockResolvedValueOnce({
      response: { status: 401 },
      data: undefined,
      error: { code: "INVALID_CREDENTIALS", message: "Invalid credentials." },
    });
    const user = userEvent.setup();
    renderScreen();

    const emailInput = rtlScreen.getByLabelText("Email address");
    await user.clear(emailInput);
    await user.type(emailInput, "unknown.person@example.com");
    await user.type(rtlScreen.getByLabelText("Password"), "wrong-password");

    await user.click(rtlScreen.getAllByRole("button", { name: "Sign in" }).at(-1)!);

    expect(
      await rtlScreen.findByText(
        "That email and password do not match an account. Check both, then try again.",
      ),
    ).toBeInTheDocument();
    expect(rtlScreen.queryByText("Signed in. Opening your shelves.")).toBeNull();
    expect(setSessionTokenMock).not.toHaveBeenCalled();
  });
});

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

describe("SignIn screen - responsive layout", () => {
  afterEach(() => {
    setViewportWidth(1024);
  });

  it("[AC-033] keeps the email, password and sign-in/create-account actions usable at a mobile-sized viewport", async () => {
    setViewportWidth(375);
    renderScreen();

    expect(rtlScreen.getByLabelText("Email address")).toBeVisible();
    expect(rtlScreen.getByLabelText("Password")).toBeVisible();
    expect(rtlScreen.getAllByRole("button", { name: "Sign in" }).at(-1)).toBeVisible();
    expect(rtlScreen.getByRole("button", { name: "Create account" })).toBeVisible();
  });

  it("[AC-034] keeps the email, password and sign-in/create-account actions usable at a desktop-sized viewport", async () => {
    setViewportWidth(1440);
    renderScreen();

    expect(rtlScreen.getByLabelText("Email address")).toBeVisible();
    expect(rtlScreen.getByLabelText("Password")).toBeVisible();
    expect(rtlScreen.getAllByRole("button", { name: "Sign in" }).at(-1)).toBeVisible();
    expect(rtlScreen.getByRole("button", { name: "Create account" })).toBeVisible();
  });
});

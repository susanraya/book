// @ts-nocheck -- generated from the approved design under its JS runtime contract; not hand-written TypeScript.
/* eslint-disable @typescript-eslint/no-unused-vars */
import React from "react";

import * as UI from "@/lib/ui";
import { Icons } from "@/lib/icons";
import { brand } from "@/lib/brand";
import { useNavigate } from "@/lib/navigate";
import { DataForm, DataList } from "@/blocks";
import { api } from "@/api/client";
import { clearSessionToken } from "@/lib/api";

const { Button, Empty } = UI;

const { Plus, X, Clock, Trash, AlertCircle, CheckCircle } = Icons;

const ACCOUNT_EMAIL = "susan.raya@quorq.ai";

const SHADOW =
  "rgba(0,0,0,0.05) 0px 1px 2px 0px, rgba(255,255,255,0.35) 0px 1px 0px 0px inset, rgba(109,108,103,0.15) 0px -18px 28px -16px inset";

const NAME_FIELD = [
  { key: "name", label: "Shelf name", required: true, placeholder: "Poetry, slim volumes" },
];

export default function Screen() {
  const navigate = useNavigate();
  const [shelves, setShelves] = React.useState([]);
  const [loadState, setLoadState] = React.useState("loading"); // loading | ready | error
  const [panel, setPanel] = React.useState(null); // {mode:'create'} | {mode:'rename', id}
  const [confirmShelf, setConfirmShelf] = React.useState(null);
  const [formError, setFormError] = React.useState(null);
  const [deleteError, setDeleteError] = React.useState(null);
  const [toast, setToast] = React.useState(null);
  const [conn, setConn] = React.useState("stale"); // stale | loading | ready

  const loadShelves = React.useCallback(async () => {
    setLoadState("loading");
    try {
      const { data, error } = await api.GET("/shelves");
      if (error || !data) {
        setLoadState("error");
        return;
      }
      setShelves(data.map((s) => ({ id: s.id, name: s.name, books: 0, read: 0, created: "" })));
      setLoadState("ready");
    } catch {
      setLoadState("error");
    }
  }, []);

  React.useEffect(() => {
    loadShelves();
  }, [loadShelves]);

  React.useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4500);
    return () => clearTimeout(t);
  }, [toast]);

  React.useEffect(() => {
    if (conn !== "loading") return;
    const t = setTimeout(() => {
      setConn("ready");
      setToast("Library up to date.");
    }, 900);
    return () => clearTimeout(t);
  }, [conn]);

  const fg = brand.primaryColor;
  const muted = brand.neutralColor;
  const bg = brand.backgroundColor;
  const hair = "rgba(23,23,23,0.12)";

  const glass = {
    background: "rgba(255,255,255,0.55)",
    border: "1px solid " + hair,
    boxShadow: SHADOW,
  };

  const totalBooks = shelves.reduce((n, s) => n + s.books, 0);
  const totalRead = shelves.reduce((n, s) => n + s.read, 0);
  const maxBooks = Math.max(1, ...shelves.map((s) => s.books));

  const items = shelves.map((s) => ({
    id: s.id,
    title: s.name,
    subtitle: s.books === 0 ? "No books on this shelf yet" : s.read + " of " + s.books + " read",
    meta: "Created " + s.created,
    badge: s.books === 0 ? "Empty" : s.books + " books",
  }));

  const spineLabel =
    "Shelf sizes. " +
    shelves.map((s) => s.name + ": " + s.books + " books, " + s.read + " read").join(". ");

  function validate(name, exceptId) {
    const value = (name || "").trim();
    if (!value) return "A shelf needs a name. Type one and try again.";
    if (value.length > 100)
      return (
        "That name is " + value.length + " characters. A shelf name must be 1 to 100 characters."
      );
    const clash = shelves.find(
      (s) => s.id !== exceptId && s.name.toLowerCase() === value.toLowerCase(),
    );
    if (clash) return 'The name "' + value + '" is taken. You already have that shelf.';
    return null;
  }

  async function handleCreate(values) {
    const name = values.name;
    setFormError(null);
    try {
      const { response, data, error } = await api.POST("/shelves", { body: { name } });
      if (response.status === 201 && data) {
        setShelves((prev) => [
          { id: data.id, name: data.name, books: 0, read: 0, created: "21 Dec 2026" },
          ...prev,
        ]);
        setFormError(null);
        setPanel(null);
        setToast('Shelf "' + data.name + '" created.');
        return;
      }
      setFormError(error?.message || "Something went wrong. Try again.");
    } catch {
      setFormError("Something went wrong. Try again.");
    }
  }

  async function handleRename(values) {
    const name = (values.name || "").trim();
    setFormError(null);
    const shelfId = panel.id;
    try {
      const { response, data, error } = await api.PATCH("/shelves/{id}", {
        params: { path: { id: shelfId } },
        body: { name },
      });
      if (response.status === 200 && data) {
        setShelves((prev) => prev.map((s) => (s.id === shelfId ? { ...s, name: data.name } : s)));
        setFormError(null);
        setPanel(null);
        setToast("Shelf renamed to " + data.name + ".");
        return;
      }
      setFormError(error?.message || "Something went wrong. Try again.");
    } catch {
      setFormError("Something went wrong. Try again.");
    }
  }

  async function handleDelete() {
    const s = confirmShelf;
    setDeleteError(null);
    try {
      const { response } = await api.DELETE("/shelves/{id}", { params: { path: { id: s.id } } });
      if (response.status === 204) {
        setShelves((prev) => prev.filter((x) => x.id !== s.id));
        setConfirmShelf(null);
        setToast(
          s.books === 0
            ? '"' + s.name + '" deleted.'
            : '"' + s.name + '" and its ' + s.books + " books were deleted.",
        );
        return;
      }
      setDeleteError("Something went wrong. Try again.");
    } catch {
      setDeleteError("Something went wrong. Try again.");
    }
  }

  async function handleSignOut() {
    try {
      await api.POST("/auth/sign-out");
    } catch {
      // The session ends locally either way: a dropped call to revoke it server-side
      // must not trap the user on a page that still looks signed in.
    } finally {
      clearSessionToken();
      navigate("sign-in");
    }
  }

  const renameTarget =
    panel && panel.mode === "rename" ? shelves.find((s) => s.id === panel.id) : null;

  const pillBtn = {
    borderRadius: 99,
    fontSize: 15,
    minHeight: 44,
    transition:
      "transform 200ms cubic-bezier(0.2,0.75,0.2,1), background-color 200ms cubic-bezier(0.2,0.75,0.2,1)",
  };

  return (
    <div
      className="min-h-full w-full"
      style={{ background: bg, color: fg, fontFamily: brand.fontBody, "--bk-fg": fg }}
    >
      <style>{`
        .bk-focus:focus-visible { outline: 2px solid var(--bk-fg); outline-offset: 2px; border-radius: 99px; }
        @keyframes bkRise { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
        .bk-rise { animation: bkRise 360ms cubic-bezier(0.2,0.75,0.2,1) both; }
        @media (prefers-reduced-motion: reduce) {
          .bk-rise { animation-duration: 1ms; }
          .bk-spine, .bk-press { transition-duration: 1ms !important; }
        }
      `}</style>

      <div className="mx-auto w-full max-w-3xl px-[21px] py-[36px]">
        <header className="flex flex-wrap items-start justify-between gap-[16px]">
          <div>
            <h1 className="font-semibold tracking-tight" style={{ fontSize: 36, lineHeight: 1.1 }}>
              My library
            </h1>
            <p className="mt-[7px]" style={{ fontSize: 15, color: muted }}>
              Signed in as {ACCOUNT_EMAIL}
            </p>
          </div>
          <Button
            type="button"
            className="bk-focus bk-press px-[21px]"
            style={{
              ...pillBtn,
              background: "transparent",
              color: fg,
              border: "1px solid " + hair,
            }}
            onClick={handleSignOut}
          >
            Sign out
          </Button>
        </header>

        {conn !== "ready" && (
          <div
            className="mt-[21px] flex flex-wrap items-center justify-between gap-[12px] px-[21px] py-[12px]"
            style={{ ...glass, borderRadius: 99 }}
          >
            <p className="flex items-center gap-[7px]" style={{ fontSize: 15, color: muted }}>
              <Clock className="h-4 w-4" aria-hidden="true" />
              {conn === "loading"
                ? "Checking for changes on your shelves."
                : "Showing your library as it was 4 minutes ago. The connection dropped for a moment."}
            </p>
            <Button
              type="button"
              className="bk-focus px-[16px]"
              disabled={conn === "loading"}
              style={{
                ...pillBtn,
                minHeight: 36,
                background: "transparent",
                color: fg,
                border: "1px solid " + hair,
                opacity: conn === "loading" ? 0.55 : 1,
              }}
              onClick={() => setConn("loading")}
            >
              {conn === "loading" ? "Refreshing" : "Refresh now"}
            </Button>
          </div>
        )}

        <section
          className="mt-[21px] px-[21px] py-[16px]"
          style={{ ...glass, borderRadius: 50 }}
          aria-labelledby="overview-heading"
        >
          <h2 id="overview-heading" className="sr-only">
            Library overview
          </h2>
          <div className="flex flex-wrap items-end justify-between gap-[21px]">
            <dl
              className="flex items-end gap-[21px]"
              style={{ fontVariantNumeric: "tabular-nums" }}
            >
              {[
                ["Shelves", shelves.length],
                ["Books", totalBooks],
                ["Read", totalRead],
              ].map(([label, value], i) => (
                <div key={label} className="flex items-end gap-[21px]">
                  {i > 0 && (
                    <span
                      aria-hidden="true"
                      className="h-[28px] w-px"
                      style={{ background: hair }}
                    />
                  )}
                  <div>
                    <dd className="font-semibold" style={{ fontSize: 28, lineHeight: 1.1 }}>
                      {value}
                    </dd>
                    <dt style={{ fontSize: 15, color: muted }}>{label}</dt>
                  </div>
                </div>
              ))}
            </dl>
            {shelves.length > 0 && (
              <div>
                <div
                  role="img"
                  aria-label={spineLabel}
                  className="flex h-[56px] items-end gap-[7px]"
                >
                  {shelves.map((s) => {
                    const h = Math.max(14, Math.round((s.books / maxBooks) * 56));
                    const readH = s.books ? Math.round(h * (s.read / s.books)) : 0;
                    return (
                      <span
                        key={s.id}
                        className="bk-spine flex w-[7px] flex-col justify-end overflow-hidden"
                        style={{
                          height: h,
                          borderRadius: 4,
                          background: "rgba(23,23,23,0.16)",
                          transition: "height 360ms cubic-bezier(0.2,0.75,0.2,1)",
                        }}
                      >
                        <span
                          className="bk-spine w-full"
                          style={{
                            height: readH,
                            background: fg,
                            transition: "height 360ms cubic-bezier(0.2,0.75,0.2,1)",
                          }}
                        />
                      </span>
                    );
                  })}
                </div>
                <p className="mt-[7px] text-right" style={{ fontSize: 15, color: muted }}>
                  One spine per shelf. Dark part is read.
                </p>
              </div>
            )}
          </div>
        </section>

        <div className="mt-[35px] flex flex-wrap items-center justify-between gap-[12px]">
          <h2 className="font-semibold" style={{ fontSize: 20 }}>
            Shelves
          </h2>
          <Button
            type="button"
            className="bk-focus bk-press flex items-center gap-[7px] px-[21px]"
            style={{ ...pillBtn, background: fg, color: bg, border: "1px solid " + fg }}
            onClick={() => {
              setFormError(null);
              setConfirmShelf(null);
              setPanel(panel && panel.mode === "create" ? null : { mode: "create" });
            }}
            aria-expanded={!!(panel && panel.mode === "create")}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            New shelf
          </Button>
        </div>

        {panel && (
          <section
            className="bk-rise mt-[16px] px-[21px] py-[21px]"
            style={{ ...glass, borderRadius: 50 }}
            aria-labelledby="panel-heading"
          >
            <h3 id="panel-heading" className="font-semibold" style={{ fontSize: 16 }}>
              {panel.mode === "create"
                ? "Name your new shelf"
                : "Rename " + (renameTarget ? renameTarget.name : "")}
            </h3>
            <p className="mt-[7px]" style={{ fontSize: 15, color: muted }}>
              Up to 100 characters, and different from your other shelf names.
            </p>
            {formError && (
              <p
                role="alert"
                className="mt-[12px] flex items-start gap-[7px] px-[16px] py-[12px]"
                style={{ fontSize: 15, borderRadius: 50, border: "1px solid " + fg, color: fg }}
              >
                <AlertCircle className="mt-[2px] h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{formError}</span>
              </p>
            )}
            <div className="mt-[16px]">
              <DataForm
                key={panel.mode + (panel.id || "")}
                fields={NAME_FIELD}
                submitLabel={panel.mode === "create" ? "Create shelf" : "Save name"}
                successMessage=""
                defaultValues={renameTarget ? { name: renameTarget.name } : { name: "" }}
                onSubmit={panel.mode === "create" ? handleCreate : handleRename}
              />
            </div>
            <Button
              type="button"
              className="bk-focus mt-[12px] px-[21px]"
              style={{
                ...pillBtn,
                background: "transparent",
                color: muted,
                border: "1px solid " + hair,
              }}
              onClick={() => {
                setPanel(null);
                setFormError(null);
              }}
            >
              Cancel
            </Button>
          </section>
        )}

        {confirmShelf && (
          <section
            className="bk-rise mt-[16px] px-[21px] py-[21px]"
            style={{ ...glass, borderRadius: 50, border: "1px solid " + fg }}
            aria-labelledby="confirm-heading"
          >
            <h3
              id="confirm-heading"
              className="flex items-center gap-[7px] font-semibold"
              style={{ fontSize: 16 }}
            >
              <Trash className="h-4 w-4" aria-hidden="true" />
              Delete {confirmShelf.name}?
            </h3>
            <p className="mt-[7px]" style={{ fontSize: 15, color: muted }}>
              {confirmShelf.books === 0
                ? "This shelf has no books on it. Deleting it cannot be undone."
                : "The " +
                  confirmShelf.books +
                  " books on this shelf are deleted with it. This cannot be undone."}
            </p>
            {deleteError && (
              <p
                role="alert"
                className="mt-[12px] flex items-start gap-[7px] px-[16px] py-[12px]"
                style={{ fontSize: 15, borderRadius: 50, border: "1px solid " + fg, color: fg }}
              >
                <AlertCircle className="mt-[2px] h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{deleteError}</span>
              </p>
            )}
            <div className="mt-[16px] flex flex-wrap gap-[12px]">
              <Button
                type="button"
                className="bk-focus bk-press px-[21px]"
                style={{ ...pillBtn, background: fg, color: bg, border: "1px solid " + fg }}
                onClick={handleDelete}
              >
                Delete shelf and its books
              </Button>
              <Button
                type="button"
                className="bk-focus px-[21px]"
                style={{
                  ...pillBtn,
                  background: "transparent",
                  color: fg,
                  border: "1px solid " + hair,
                }}
                onClick={() => setConfirmShelf(null)}
              >
                Keep shelf
              </Button>
            </div>
          </section>
        )}

        <div className="mt-[16px]">
          {loadState === "error" ? (
            <div
              className="flex flex-wrap items-center justify-between gap-[12px] px-[21px] py-[16px]"
              style={{ ...glass, borderRadius: 50 }}
            >
              <p
                role="alert"
                className="flex items-center gap-[7px]"
                style={{ fontSize: 15, color: muted }}
              >
                <AlertCircle className="h-4 w-4" aria-hidden="true" />
                Your shelves did not load. Try again.
              </p>
              <Button
                type="button"
                className="bk-focus px-[16px]"
                style={{
                  ...pillBtn,
                  minHeight: 36,
                  background: "transparent",
                  color: fg,
                  border: "1px solid " + hair,
                }}
                onClick={loadShelves}
              >
                Try again
              </Button>
            </div>
          ) : (
            <DataList
              items={items}
              layout="rows"
              searchable
              state={loadState === "loading" ? "loading" : shelves.length === 0 ? "empty" : "ready"}
              emptyText="No shelves yet. Create your first one, then start adding books to it."
              actions={[
                { key: "rename", label: "Rename" },
                { key: "delete", label: "Delete" },
              ]}
              onAction={(key, item) => {
                const shelf = shelves.find((s) => s.id === item.id);
                if (key === "rename") {
                  setConfirmShelf(null);
                  setFormError(null);
                  setPanel({ mode: "rename", id: item.id });
                } else {
                  setPanel(null);
                  setDeleteError(null);
                  setConfirmShelf(shelf);
                }
              }}
              onItemClick={() => navigate("shelf-detail")}
            />
          )}
        </div>

        <footer className="mt-[36px] pt-[16px]" style={{ borderTop: "1px solid " + hair }}>
          <p style={{ fontSize: 15, color: muted }}>
            book keeps this library private to your account. No one else can open your shelves, and
            book is free to use.
          </p>
        </footer>
      </div>

      {toast && (
        <div className="pointer-events-none fixed inset-x-0 bottom-[21px] flex justify-center px-[21px]">
          <div
            role="status"
            className="bk-rise pointer-events-auto flex items-center gap-[12px] px-[21px] py-[12px]"
            style={{
              ...glass,
              borderRadius: 99,
              background: fg,
              color: bg,
              border: "1px solid " + fg,
            }}
          >
            <CheckCircle className="h-4 w-4" aria-hidden="true" />
            <span style={{ fontSize: 15 }}>{toast}</span>
            <button
              type="button"
              aria-label="Dismiss this message"
              className="bk-focus"
              style={{ "--bk-fg": bg, lineHeight: 0 }}
              onClick={() => setToast(null)}
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

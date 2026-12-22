// @ts-nocheck -- generated from the approved design under its JS runtime contract; not hand-written TypeScript.
/* eslint-disable @typescript-eslint/no-unused-vars */
import React from "react";

import * as UI from "@/lib/ui";
import { Icons } from "@/lib/icons";
import { brand } from "@/lib/brand";
import { useNavigate } from "@/lib/navigate";
import { DataForm, DataList } from "@/blocks";
import { api } from "@/api/client";

const { Button, Label, Select, Tabs, Empty } = UI;

const { X, Clock, ArrowLeft, AlertCircle, CheckCircle } = Icons;

const MAX_BOOKS_PER_SHELF = 50;

const SHELVES = [
  {
    id: "shl_winter",
    name: "Winter nonfiction",
    hidden: 0,
    books: [
      {
        id: "bk_91",
        title: "The Wager",
        author: "David Grann",
        is_read: false,
        created_at: "2026-12-19T20:14:00Z",
      },
      {
        id: "bk_88",
        title: "Empire of Pain",
        author: "Patrick Radden Keefe",
        is_read: false,
        created_at: "2026-12-17T08:02:00Z",
      },
      {
        id: "bk_84",
        title: "Vermeer's Hat",
        author: "Timothy Brook",
        is_read: true,
        created_at: "2026-12-15T19:40:00Z",
      },
      {
        id: "bk_80",
        title: "Entangled Life",
        author: "Merlin Sheldrake",
        is_read: true,
        created_at: "2026-12-12T07:25:00Z",
      },
      {
        id: "bk_76",
        title: "A Paradise Built in Hell",
        author: "Rebecca Solnit",
        is_read: false,
        created_at: "2026-12-09T21:11:00Z",
      },
      {
        id: "bk_71",
        title: "The Sixth Extinction",
        author: "Elizabeth Kolbert",
        is_read: true,
        created_at: "2026-12-06T16:55:00Z",
      },
      {
        id: "bk_67",
        title: "Say Nothing",
        author: "Patrick Radden Keefe",
        is_read: true,
        created_at: "2026-12-02T09:30:00Z",
      },
      {
        id: "bk_60",
        title: "Index, A History of the",
        author: "Dennis Duncan",
        is_read: false,
        created_at: "2026-11-28T18:05:00Z",
      },
    ],
  },
  {
    id: "shl_reread",
    name: "Reread someday",
    hidden: 42,
    books: [
      {
        id: "bk_52",
        title: "Piranesi",
        author: "Susanna Clarke",
        is_read: true,
        created_at: "2026-11-21T10:12:00Z",
      },
      {
        id: "bk_49",
        title: "Gilead",
        author: "Marilynne Robinson",
        is_read: true,
        created_at: "2026-11-14T17:48:00Z",
      },
      {
        id: "bk_45",
        title: "Train Dreams",
        author: "Denis Johnson",
        is_read: false,
        created_at: "2026-11-08T20:33:00Z",
      },
      {
        id: "bk_41",
        title: "The Remains of the Day",
        author: "Kazuo Ishiguro",
        is_read: true,
        created_at: "2026-10-30T12:19:00Z",
      },
      {
        id: "bk_38",
        title: "Stoner",
        author: "John Williams",
        is_read: true,
        created_at: "2026-10-22T08:44:00Z",
      },
      {
        id: "bk_33",
        title: "The Left Hand of Darkness",
        author: "Ursula K. Le Guin",
        is_read: false,
        created_at: "2026-10-11T15:27:00Z",
      },
      {
        id: "bk_28",
        title: "Wolf Hall",
        author: "Hilary Mantel",
        is_read: true,
        created_at: "2026-09-29T19:02:00Z",
      },
      {
        id: "bk_21",
        title: "Lincoln in the Bardo",
        author: "George Saunders",
        is_read: false,
        created_at: "2026-09-18T07:51:00Z",
      },
    ],
  },
  { id: "shl_shorts", name: "Short stories", hidden: 0, books: [] },
];

const DAY = (iso) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short" });

const HAIR = "1px solid rgba(23, 23, 23, 0.10)";
const GLASS = {
  backgroundColor: "rgba(255, 255, 255, 0.66)",
  border: HAIR,
  borderRadius: "28px",
  boxShadow: "rgba(0, 0, 0, 0.05) 0px 1px 2px 0px, rgba(255, 255, 255, 0.35) 0px 1px 0px 0px inset",
};

export default function Screen() {
  const navigate = useNavigate();
  const [shelves, setShelves] = React.useState(SHELVES);
  const [shelfId, setShelfId] = React.useState("shl_winter");
  const [tab, setTab] = React.useState("all");
  const [listState, setListState] = React.useState("ready");
  const [synced, setSynced] = React.useState("09:12");
  const [formOpen, setFormOpen] = React.useState(true);
  const [notice, setNotice] = React.useState(null);
  const [formError, setFormError] = React.useState(null);
  const [pending, setPending] = React.useState(null);
  const confirmRef = React.useRef(null);

  const shelf = shelves.find((s) => s.id === shelfId);

  React.useEffect(() => {
    if (listState !== "loading") return;
    const t = setTimeout(() => {
      setListState("ready");
      setSynced("just now");
    }, 650);
    return () => clearTimeout(t);
  }, [listState]);

  React.useEffect(() => {
    if (!pending) return;
    if (confirmRef.current) confirmRef.current.focus();
    const onKey = (e) => {
      if (e.key === "Escape") setPending(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [pending]);

  const patchShelf = (fn) => setShelves((list) => list.map((s) => (s.id === shelfId ? fn(s) : s)));

  if (!shelf) {
    return (
      <div
        className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6"
        style={{ fontFamily: brand.fontBody, color: brand.primaryColor }}
      >
        <h1 className="text-[30px] font-semibold tracking-tight">Shelf not found</h1>
        <p
          className="mt-4 max-w-md text-[16px] leading-relaxed"
          style={{ color: brand.neutralColor }}
        >
          This shelf is not in your library. It may have been deleted, or it belongs to someone
          else. book only ever shows the shelves and books on your own account.
        </p>
        <Button className="mt-6 rounded-[99px]" onClick={() => navigate("library")}>
          Back to my library
        </Button>
      </div>
    );
  }

  const count = shelf.books.length + shelf.hidden;
  const free = Math.max(0, MAX_BOOKS_PER_SHELF - count);
  const isFull = count >= MAX_BOOKS_PER_SHELF;
  const readCount = shelf.books.filter((b) => b.is_read).length;

  const filtered = shelf.books.filter((b) =>
    tab === "all" ? true : tab === "read" ? b.is_read : !b.is_read,
  );

  const items = filtered.map((b) => ({
    id: b.id,
    title: b.title,
    subtitle: b.author,
    meta: "Added " + DAY(b.created_at),
    badge: b.is_read ? "Read" : "Not read",
  }));

  const emptyText =
    shelf.books.length === 0
      ? "No books on this shelf yet. Add the first one with the form above."
      : tab === "read"
        ? "Nothing marked read on this shelf yet."
        : "Everything on this shelf is already marked read.";

  const addBook = async (values) => {
    const title = (values.title || "").trim();
    const author = (values.author || "").trim();
    if (!title || !author || isFull) return;
    setFormError(null);
    const { data, error, response } = await api.POST("/shelves/{id}/books", {
      params: { path: { id: shelfId } },
      body: { title, author },
    });
    if (response.status === 201 && data) {
      const book = {
        id: data.id,
        title: data.title,
        author: data.author,
        is_read: data.read,
        created_at: new Date().toISOString(),
      };
      patchShelf((s) => ({ ...s, books: [book, ...s.books] }));
      setTab("all");
      setNotice({ text: "“" + data.title + "” is now at the top of " + shelf.name + "." });
      return;
    }
    setFormError(error?.message || "Something went wrong. Try again.");
  };

  const onAction = (key, item) => {
    const book = shelf.books.find((b) => b.id === item.id);
    if (!book) return;
    if (key === "toggle") {
      patchShelf((s) => ({
        ...s,
        books: s.books.map((b) => (b.id === book.id ? { ...b, is_read: !b.is_read } : b)),
      }));
      setNotice({
        text: "“" + book.title + "” marked " + (book.is_read ? "not read" : "read") + ".",
      });
    }
    if (key === "delete") setPending(book);
  };

  const confirmDelete = () => {
    patchShelf((s) => ({ ...s, books: s.books.filter((b) => b.id !== pending.id) }));
    setNotice({ text: "“" + pending.title + "” was deleted from " + shelf.name + "." });
    setPending(null);
  };

  return (
    <div
      className="mx-auto w-full max-w-3xl px-4 pb-16 pt-6 sm:px-6"
      style={{ fontFamily: brand.fontBody, color: brand.primaryColor, "--bk": brand.accentColor }}
    >
      <style>{`
        .bk-focus:focus-visible { outline: 2px solid var(--bk); outline-offset: 2px; border-radius: 99px; }
        @keyframes bkRise { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
        @keyframes bkFade { from { opacity: 0; } to { opacity: 1; } }
        .bk-rise { animation: bkRise 360ms cubic-bezier(0.2, 0.75, 0.2, 1); }
        .bk-fade { animation: bkFade 200ms cubic-bezier(0.2, 0.75, 0.2, 1); }
        @media (prefers-reduced-motion: reduce) {
          .bk-rise, .bk-fade { animation: none; }
          .bk-bar, .bk-spine { transition: none !important; }
        }
      `}</style>

      <button
        type="button"
        onClick={() => navigate("library")}
        className="bk-focus -ml-2 inline-flex min-h-[44px] items-center gap-2 px-2 text-[15px]"
        style={{ color: brand.neutralColor }}
      >
        <ArrowLeft size={16} aria-hidden="true" />
        My library
      </button>

      <header className="mt-3 flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <h1
            className="text-[30px] font-semibold leading-tight tracking-tight sm:text-[34px]"
            style={{ fontFamily: brand.fontHeading }}
          >
            {shelf.name}
          </h1>
          <p
            className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[15px]"
            style={{ color: brand.neutralColor, fontVariantNumeric: "tabular-nums" }}
          >
            <span>Newest first.</span>
            <Clock size={14} aria-hidden="true" />
            <span>{listState === "loading" ? "Checking for changes" : "Synced " + synced}</span>
          </p>
        </div>

        <div className="flex items-end gap-3">
          <div>
            <Label
              htmlFor="shelf-picker"
              className="block text-[13px]"
              style={{ color: brand.neutralColor }}
            >
              Shelf
            </Label>
            <Select
              id="shelf-picker"
              className="mt-1 w-[13rem] rounded-[99px]"
              value={shelfId}
              onChange={(e) => {
                setShelfId(e.target.value);
                setTab("all");
                setNotice(null);
              }}
              options={shelves.map((s) => ({
                value: s.id,
                label: s.name + " (" + (s.books.length + s.hidden) + ")",
              }))}
            />
          </div>
          <Button
            variant="secondary"
            className="bk-focus min-h-[44px] rounded-[99px]"
            disabled={listState === "loading"}
            onClick={() => setListState("loading")}
          >
            Refresh
          </Button>
        </div>
      </header>

      <section aria-label="Shelf capacity" className="mt-6 px-5 pb-5 pt-6" style={GLASS}>
        <div
          role="img"
          aria-label={
            shelf.books.length
              ? "Shelf strip. " +
                readCount +
                " of " +
                shelf.books.length +
                " shown books read, " +
                free +
                " free slots."
              : "Empty shelf strip with " + free + " free slots."
          }
          className="flex h-[86px] items-end gap-[3px] pb-0"
          style={{ borderBottom: "1px solid rgba(23, 23, 23, 0.22)" }}
        >
          {shelf.books.map((b) => (
            <div
              key={b.id}
              className="bk-spine"
              style={{
                height: 46 + ((b.title.length * 7) % 30) + "px",
                width: 9 + (b.author.length % 4) * 3 + "px",
                borderRadius: "4px 4px 2px 2px",
                backgroundColor: b.is_read ? brand.primaryColor : "rgba(23, 23, 23, 0.08)",
                border: b.is_read ? "none" : "1px solid rgba(23, 23, 23, 0.28)",
                transition:
                  "height 360ms cubic-bezier(0.2, 0.75, 0.2, 1), background-color 200ms cubic-bezier(0.2, 0.75, 0.2, 1)",
              }}
            />
          ))}
          {shelf.books.length === 0 ? (
            <span className="pb-3 pl-1 text-[15px]" style={{ color: brand.neutralColor }}>
              An empty plank. Nothing shelved here yet.
            </span>
          ) : null}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-[15px]" style={{ fontVariantNumeric: "tabular-nums" }}>
            <strong className="font-semibold">
              {count} of {MAX_BOOKS_PER_SHELF}
            </strong>
            <span style={{ color: brand.neutralColor }}> slots used. {free} free.</span>
          </p>
          <p className="text-[15px]" style={{ color: brand.neutralColor }}>
            {readCount} read, {shelf.books.length - readCount} still to read
          </p>
        </div>
        <div
          className="mt-3 h-[6px] w-full overflow-hidden rounded-[99px]"
          style={{ backgroundColor: "rgba(23, 23, 23, 0.10)" }}
        >
          <div
            className="bk-bar h-full rounded-[99px]"
            style={{
              width: Math.max(2, (count / MAX_BOOKS_PER_SHELF) * 100) + "%",
              backgroundColor: brand.primaryColor,
              transition: "width 360ms cubic-bezier(0.2, 0.75, 0.2, 1)",
            }}
          />
        </div>
      </section>

      {notice ? (
        <div
          role="status"
          aria-live="polite"
          className="bk-rise mt-4 flex items-center justify-between gap-3 px-5 py-3 text-[15px]"
          style={{ ...GLASS, borderRadius: "99px" }}
        >
          <span className="flex min-w-0 items-center gap-2">
            <CheckCircle size={16} aria-hidden="true" />
            <span className="truncate">{notice.text}</span>
          </span>
          <button
            type="button"
            aria-label="Dismiss this message"
            className="bk-focus flex h-[32px] w-[32px] shrink-0 items-center justify-center rounded-[99px]"
            onClick={() => setNotice(null)}
          >
            <X size={15} aria-hidden="true" />
          </button>
        </div>
      ) : null}

      <section className="mt-9 p-6 sm:p-8" style={GLASS} aria-labelledby="add-heading">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="add-heading" className="text-[16px] font-semibold">
            {isFull ? "This shelf is full" : "Add a book to " + shelf.name}
          </h2>
          {isFull ? null : (
            <button
              type="button"
              className="bk-focus min-h-[44px] px-3 text-[15px]"
              style={{ color: brand.neutralColor }}
              aria-expanded={formOpen}
              onClick={() => setFormOpen((v) => !v)}
            >
              {formOpen ? "Hide the form" : "Show the form"}
            </button>
          )}
        </div>

        {isFull ? (
          <div
            className="mt-3 flex items-start gap-3 text-[16px] leading-relaxed"
            style={{ color: brand.neutralColor }}
          >
            <AlertCircle size={18} aria-hidden="true" className="mt-[3px] shrink-0" />
            <p>
              {shelf.name} holds {MAX_BOOKS_PER_SHELF} of {MAX_BOOKS_PER_SHELF} books, the limit for
              every shelf in book. Delete a book below to free a slot, or put the next one on
              another shelf.
            </p>
          </div>
        ) : formOpen ? (
          <div className="bk-rise mt-5">
            <p className="mb-4 text-[15px]" style={{ color: brand.neutralColor }}>
              Title and author are both required. New books start as not read.
            </p>
            {formError ? (
              <p
                role="alert"
                className="mb-4 flex items-start gap-2 text-[15px]"
                style={{ color: brand.neutralColor }}
              >
                <AlertCircle size={16} aria-hidden="true" className="mt-[3px] shrink-0" />
                <span>{formError}</span>
              </p>
            ) : null}
            <DataForm
              fields={[
                { key: "title", label: "Title", required: true, placeholder: "The Wager" },
                { key: "author", label: "Author", required: true, placeholder: "David Grann" },
              ]}
              submitLabel="Add to shelf"
              successMessage=""
              onSubmit={addBook}
            />
          </div>
        ) : null}
      </section>

      <section className="mt-9" aria-labelledby="books-heading">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 id="books-heading" className="text-[16px] font-semibold">
            Books on this shelf
          </h2>
          {shelf.hidden > 0 ? (
            <p
              className="text-[15px]"
              style={{ color: brand.neutralColor, fontVariantNumeric: "tabular-nums" }}
            >
              Showing the {shelf.books.length} newest of {count}
            </p>
          ) : null}
        </div>

        <div className="mt-4">
          <Tabs
            tabs={[
              { key: "all", label: "All " + shelf.books.length },
              { key: "unread", label: "Not read " + (shelf.books.length - readCount) },
              { key: "read", label: "Read " + readCount },
            ]}
            active={tab}
            onChange={setTab}
          />
        </div>

        {listState === "error" ? (
          <div
            role="alert"
            className="mt-4 flex flex-wrap items-center justify-between gap-3 px-5 py-4 text-[15px]"
            style={GLASS}
          >
            <span className="flex items-center gap-2">
              <AlertCircle size={16} aria-hidden="true" />
              The connection dropped before this shelf finished loading. Nothing you added was lost.
            </span>
            <Button className="rounded-[99px]" onClick={() => setListState("loading")}>
              Try again
            </Button>
          </div>
        ) : null}

        <div className="mt-4">
          <DataList
            items={items}
            searchable
            state={
              listState === "loading"
                ? "loading"
                : listState === "error"
                  ? "error"
                  : items.length
                    ? "ready"
                    : "empty"
            }
            emptyText={emptyText}
            actions={[
              { key: "toggle", label: "Toggle read" },
              { key: "delete", label: "Delete" },
            ]}
            onAction={onAction}
          />
        </div>

        <p className="mt-4 text-[15px]" style={{ color: brand.neutralColor }}>
          Only you can see or change this shelf. book keeps every library private to its owner.
        </p>
      </section>

      {pending ? (
        <div
          className="bk-fade fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center"
          style={{ backgroundColor: "rgba(23, 23, 23, 0.38)" }}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setPending(null);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-title"
            className="bk-rise w-full max-w-md p-6 sm:p-7"
            style={{
              backgroundColor: brand.backgroundColor,
              border: HAIR,
              borderRadius: "28px",
              boxShadow:
                "rgba(109, 108, 103, 0.28) 0px -18px 28px 0px, rgba(0, 0, 0, 0.12) 0px 10px 30px 0px",
            }}
          >
            <h2 id="confirm-title" className="text-[16px] font-semibold">
              Delete “{pending.title}”?
            </h2>
            <p className="mt-3 text-[16px] leading-relaxed" style={{ color: brand.neutralColor }}>
              It leaves {shelf.name} and frees one slot. {pending.author}’s book is not stored
              anywhere else, so this cannot be undone.
            </p>
            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <Button
                variant="secondary"
                className="bk-focus min-h-[44px] rounded-[99px]"
                onClick={() => setPending(null)}
              >
                Keep it
              </Button>
              <button
                ref={confirmRef}
                type="button"
                className="bk-focus min-h-[44px] rounded-[99px] px-5 text-[15px] font-medium"
                style={{ backgroundColor: brand.primaryColor, color: brand.backgroundColor }}
                onClick={confirmDelete}
              >
                Delete book
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

import type { ReactElement } from "react";
import { NavLink, Navigate, Outlet, Route, Routes } from "react-router-dom";

import SignIn from "@/screens/SignIn";
import Library from "@/screens/Library";
import ShelfDetail from "@/screens/ShelfDetail";
import { getSessionToken } from "@/lib/api";

// Screens behind sign-in require a session token. With none -- because the user
// signed out, or their session expired from inactivity -- the visitor is treated
// as signed out and sent to the sign-in page instead of seeing library content.
function RequireSession({ children }: { children: ReactElement }) {
  if (!getSessionToken()) {
    return <Navigate to="/sign-in" replace />;
  }
  return children;
}

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  [
    "block rounded-[var(--brand-radius)] px-3 py-2 text-sm font-medium transition-colors",
    isActive ? "bg-[var(--brand-hover)] text-[var(--brand-fg)]" : "text-[var(--brand-fg-muted)]",
  ].join(" ");

// The screens behind sign-in render inside the side menu. Login and the other
// screens shown before sign-in render on their own, with no menu around them.
function Shell() {
  return (
    <div className="flex min-h-screen">
      <aside
        className="w-56 shrink-0 border-r p-4"
        style={{
          backgroundColor: "var(--brand-surface)",
          borderColor: "var(--brand-border)",
        }}
      >
        <p
          className="mb-4 px-3 text-sm font-semibold"
          style={{ fontFamily: "var(--brand-font-heading)" }}
        >
          {"book"}
        </p>
        <nav className="flex flex-col gap-1">
          <NavLink to="/library" className={navLinkClass}>
            {"My library"}
          </NavLink>
          <NavLink to="/shelf-detail" className={navLinkClass}>
            {"Shelf"}
          </NavLink>
        </nav>
      </aside>
      <main className="flex-1 overflow-auto">
        <Outlet />
      </main>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/sign-in" element={<SignIn />} />
      <Route
        element={
          <RequireSession>
            <Shell />
          </RequireSession>
        }
      >
        <Route path="/library" element={<Library />} />
        <Route path="/shelf-detail" element={<ShelfDetail />} />
      </Route>
      <Route path="*" element={<Navigate to="/sign-in" replace />} />
    </Routes>
  );
}

import { Suspense, useEffect, useRef, useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { CONTENT_VERSION } from "../content/version";
import { useLearner } from "../state/LearnerContext";

const GROUPS: { label: string; items: [string, string][] }[] = [
  {
    label: "Learn",
    items: [
      ["/", "Dashboard"],
      ["/path", "Learning path"],
      ["/domains", "Domains"],
      ["/studio", "Visual studio"],
    ],
  },
  {
    label: "Practice",
    items: [
      ["/practice", "Practice"],
      ["/lab", "Scenario lab"],
      ["/cards", "Flashcards"],
      ["/exam", "Mock exam"],
    ],
  },
  {
    label: "Reference",
    items: [
      ["/handbook", "Handbook"],
      ["/glossary", "Glossary"],
      ["/search", "Search"],
    ],
  },
  {
    label: "You",
    items: [
      ["/progress", "Progress"],
      ["/notes", "Notes"],
      ["/bookmarks", "Bookmarks"],
      ["/sources", "Sources"],
      ["/settings", "Settings"],
    ],
  },
];

export function Shell() {
  const [open, setOpen] = useState(false);
  const [narrow, setNarrow] = useState(false);
  const [query, setQuery] = useState("");
  const sidebarRef = useRef<HTMLElement>(null);
  const menuRef = useRef<HTMLButtonElement>(null);
  const menuTouched = useRef(false);
  const navigate = useNavigate();
  const { storageError } = useLearner();

  useEffect(() => {
    const media = window.matchMedia("(max-width: 980px)");
    const apply = () => setNarrow(media.matches);
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    if (!narrow || !menuTouched.current) return;
    if (open) sidebarRef.current?.querySelector<HTMLAnchorElement>("a")?.focus();
    else menuRef.current?.focus();
  }, [open, narrow]);

  return (
    <>
      <a className="skip" href="#content">
        Skip to content
      </a>
      <div className="shell">
        <aside ref={sidebarRef} className={open ? "sidebar open" : "sidebar"} id="sidebar" inert={narrow && !open ? true : undefined}>
          <div className="brand">
            <div className="brand-mark" aria-hidden="true">
              S
            </div>
            <div>
              <strong>SAP-C03</strong>
              <small>Command centre</small>
            </div>
          </div>
          {GROUPS.map((group) => (
            <div key={group.label}>
              <div className="nav-group">{group.label}</div>
              {group.items.map(([href, label]) => (
                <NavLink key={href} to={href} end={href === "/"} className="nav-link" onClick={() => setOpen(false)}>
                  {label}
                </NavLink>
              ))}
            </div>
          ))}
        </aside>
        <div className="main">
          <header className="topbar">
            <button ref={menuRef} className="btn menu-btn" type="button" aria-expanded={open} aria-controls="sidebar" onClick={() => { menuTouched.current = true; setOpen((value) => !value); }}>
              Menu
            </button>
            <form
              className="search-form"
              role="search"
              onSubmit={(event) => {
                event.preventDefault();
                navigate(`/search?q=${encodeURIComponent(query.trim())}`);
                setOpen(false);
              }}
            >
              <label className="sr" htmlFor="global-search">
                Search lessons, services, diagrams, and glossary
              </label>
              <input
                id="global-search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search objectives, services, RTO, DMS…"
              />
              <button className="btn" type="submit">
                Search
              </button>
            </form>
          </header>
          <main id="content" className="content" tabIndex={-1}>
            {storageError ? <p className="callout">{storageError}</p> : null}
            <Suspense fallback={<p className="muted">Loading this page…</p>}>
              <Outlet />
            </Suspense>
            <p className="footer-note">
              Content version {CONTENT_VERSION}. Practice readiness is an estimate, not a pass guarantee. Questions are original practice items, not AWS exam questions.
            </p>
          </main>
        </div>
      </div>
    </>
  );
}

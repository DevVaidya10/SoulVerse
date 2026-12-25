import {
  Component,
  lazy,
  Suspense,
  useState,
  useEffect,
  useRef,
  type ReactNode,
} from "react";
import { createRoot } from "react-dom/client";
import {
  BrowserRouter,
  Routes,
  Route,
  NavLink,
  Link,
  useLocation,
} from "react-router-dom";

import { Menu, X } from "lucide-react";
import "@fontsource/cinzel/latin-500.css";
import "@fontsource/inter/latin-400.css";
import "@fontsource/cormorant-garamond/latin-500-italic.css";
import "@fontsource/cormorant-garamond/latin-500.css";
import "@fontsource/playfair-display/latin-400.css";
import "./style.css";
import { Settings, clearSettings } from "./effects";
import Home from "./Home";

const Soul = lazy(() => import("./soul/Soul"));
const pages = (
  ["Oracle", "Wheel", "Daily", "Zodiac", "Connections", "Hidden"] as const
).map((key) => ({
  path: "/" + key.toLowerCase(),
  View: lazy(async () => ({ default: (await import("./readings"))[key] })),
}));
const nav = [
  ["/", "Home"],
  ["/soulmate", "Soulmate"],
  ["/oracle", "The Oracle"],
  ["/wheel", "Destiny Wheel"],
  ["/connections", "Connections"],
  ["/daily", "Daily Fortune"],
];
class Boundary extends Component<{ children: ReactNode }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <section className="page">
        The reading couldn’t load. Check your connection and{" "}
        <a href="/">return home</a>.
      </section>
    ) : (
      this.props.children
    );
  }
}

function App() {
  const [open, toggle] = useState(false);
  const menu = useRef<HTMLButtonElement>(null);
  const info = useRef<HTMLDialogElement>(null);
  const { pathname } = useLocation();
  useEffect(() => {
    toggle(false);
    window.scrollTo(0, 0);
    document.querySelector("main")?.focus({ preventScroll: true });
  }, [pathname]);
  return (
    <>
      <header
        className="sv-header"
        onFocus={(e) => {
          if (e.target.closest(".sv-settings")) toggle(false);
        }}
        onKeyDown={(e) => {
          if (open && e.key === "Escape") {
            toggle(false);
            menu.current?.focus();
          }
        }}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) toggle(false);
        }}
      >
        <Link to="/" className="brand">
          <img width="36" height="36" src="/moon.svg" alt="" />
          SoulVerse
        </Link>
        <button
          ref={menu}
          aria-expanded={open}
          aria-label="Menu"
          className="sv-menu"
          onClick={() => toggle(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
        <nav className={open ? "open" : ""}>
          {nav.map(([url, label]) => (
            <NavLink key={url} to={url} onClick={() => toggle(false)}>
              {label}
            </NavLink>
          ))}
        </nav>
        <Settings />
      </header>
      <main key={pathname} tabIndex={-1}>
        <Boundary>
          <Suspense
            fallback={
              <p className="page" role="status">
                Opening the chamber…
              </p>
            }
          >
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/soulmate" element={<Soul />} />
              {pages.map(({ path, View }) => (
                <Route key={path} path={path} element={<View />} />
              ))}
              <Route
                path="*"
                element={
                  <Link className="page" to="/">
                    Return home
                  </Link>
                }
              />
            </Routes>
          </Suspense>
        </Boundary>
      </main>
      <footer className="sv-footer">
        <span>✧　SoulVerse · For entertainment only</span>
        <button onClick={() => info.current?.showModal()}>
          Privacy & credits
        </button>
        <button
          onClick={() => {
            clearSettings();
            location.replace("/");
          }}
        >
          Clear My Data
        </button>
      </footer>
      <dialog ref={info}>
        <h2>Inside the chamber</h2>
        <p>
          SoulVerse is a fictional entertainment experience inspired by
          numerology, astrology and imaginative storytelling. It cannot identify
          your actual soulmate, predict the future or determine another person's
          feelings.
        </p>
        <p>
          Readings run in your browser. Only preferences persist here. Clear My
          Data resets preferences and leaves the reading. Copies and downloads
          remain yours to manage. In private circles, use Erase my circle data
          before signing out to remove server memberships.
        </p>
        <p>
          Original illustrations and SVG engravings · OpenAI ImageGen and Sound
          · Lucide icons · Cinzel, Cormorant Garamond, Playfair Display and
          Inter via Fontsource.
        </p>
        <button onClick={() => info.current?.close()}>Close</button>
      </dialog>
    </>
  );
}

createRoot(document.getElementById("root")!).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>,
);

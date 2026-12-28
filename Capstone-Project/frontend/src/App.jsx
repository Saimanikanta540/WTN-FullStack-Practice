import { useEffect, useState } from "react";
import {
  Link,
  NavLink,
  Navigate,
  Routes,
  Route,
  useLocation,
  useNavigate,
  Outlet,
} from "react-router-dom";
import {
  Bell,
  Menu,
  X,
  LogOut,
  Eye,
  EyeOff,
  LayoutDashboard,
  Building2,
  MessagesSquare,
  CalendarDays,
  UserRound,
  Users,
  Search,
  ArrowUpRight,
} from "lucide-react";
import {
  Provider,
  useApp,
  useGet,
  useAction,
  Field,
  Submit,
  values,
  api,
  label,
} from "./core";
import { Home, SearchPage, Details } from "./market";
import { Dashboard, Activity, Accounts, Profile } from "./portal";
import { Listings, Editor } from "./listings";

function Logo() {
  return (
    <Link className="brand" to="/">
      <svg
        viewBox="0 0 44 44"
        width="42"
        height="42"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      >
        <path d="M3 37V16L21 4v33H3M9 37V19l6-4v22M21 10l19 12v15H21M27 14v23m6-19v19" />
      </svg>
      ESTATE
    </Link>
  );
}
function Header() {
  const { account, logout } = useApp(),
    [open, set] = useState(false);
  const loc = useLocation();
  const inbox = useGet(
    account && account.role !== "ADMIN" ? "/notifications/unread-count" : null,
    30000,
  );
  useEffect(() => {
    set(false);
    window.scrollTo(0, 0);
  }, [loc]);
  return (
    <header>
      <div className="wrap row">
        <Logo />
        <nav className={open ? "open" : ""} onClick={() => set(false)}>
          <NavLink to="/">Home</NavLink>
          <NavLink to="/search">Explore properties</NavLink>
          <Link
            to={
              account?.role === "AGENT"
                ? "/portal/listings/new"
                : account?.role === "CUSTOMER"
                  ? "/portal/visits"
                  : account?.role === "ADMIN"
                    ? "/portal/moderation"
                    : "/register?role=AGENT"
            }
          >
            {account?.role === "CUSTOMER"
              ? "My visits"
              : account?.role === "ADMIN"
                ? "Moderation"
                : "List a property"}
          </Link>
          {!account && (
            <Link className="mobile" to="/login">
              Sign in
            </Link>
          )}
        </nav>
        <div className="flex gap-4 items-center">
          {account ? (
            <>
              {account.role !== "ADMIN" && (
                <Link
                  className="bell"
                  aria-label="Notifications"
                  to="/portal/notifications"
                >
                  <Bell />
                  {inbox.data?.count > 0 && <b>{inbox.data.count}</b>}
                </Link>
              )}
              <Link className="btn small" to="/portal">
                My portal
              </Link>
              <button
                aria-label="Sign out"
                title="Sign out"
                onClick={() => logout()}
              >
                <LogOut />
              </button>
            </>
          ) : (
            <>
              <Link className="desktop" to="/login">
                Sign in
              </Link>
              <Link className="btn small" to="/register">
                Get started <ArrowUpRight size={17} />
              </Link>
            </>
          )}
          <button
            className="mobile"
            aria-label="Menu"
            aria-expanded={open}
            onClick={() => set(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  );
}
function Auth({ register = false }) {
  const { account, login, notify } = useApp(),
    loc = useLocation(),
    go = useNavigate(),
    a = useAction(),
    [show, set] = useState(false);
  const dest = loc.state?.from || "/portal";
  if (account) return <Navigate to={dest} replace />;
  function submit(e) {
    const data = values(e);
    a.run(
      async () => {
        if (
          !data.password.trim() ||
          new TextEncoder().encode(data.password).length > 72
        )
          throw Error("Enter a nonblank password within 72 UTF-8 bytes.");
        if (register && !data.name) throw Error("Enter your name.");
        return api.post(register ? "/auth/register" : "/auth/login", data);
      },
      null,
      (res) => {
        if (register) {
          notify(
            res.status === 202
              ? "Profile pending. Sign in to finish setup."
              : "Account created. Sign in to continue.",
          );
          go("/login", { state: { from: dest, email: data.email } });
        } else {
          login(res.data);
        }
      },
    );
  }
  return (
    <main className="auth">
      <div className="inside" />
      <form className="stack" onSubmit={submit}>
        <div className="kicker">ESTATE membership</div>
        <h1>{register ? "Create an account" : "Welcome back"}</h1>
        {register && (
          <>
            <Field
              title="I am a"
              name="role"
              initial={loc.search === "?role=AGENT" ? "AGENT" : "CUSTOMER"}
              options={[
                ["CUSTOMER", "Customer — find a home"],
                ["AGENT", "Agent — list properties"],
              ]}
            />
            <Field title="Full name" name="name" maxLength={100} required />
            <Field
              title="Phone"
              type="tel"
              name="phone"
              pattern="[+]?[0-9]{10,15}"
              placeholder="10–15 digits"
              required
            />
          </>
        )}
        <Field
          title="Email"
          type="email"
          name="email"
          autoComplete="email"
          initial={loc.state?.email}
          maxLength={254}
          required
        />
        <div className="relative">
          <Field
            title="Password"
            autoComplete={register ? "new-password" : "current-password"}
            type={show ? "text" : "password"}
            name="password"
            required
            minLength={register ? 12 : 1}
            maxLength={72}
            placeholder={register ? "At least 12 characters" : ""}
          />
          <button
            className="eye"
            aria-label={show ? "Hide password" : "Show password"}
            type="button"
            onClick={() => set(!show)}
          >
            {show ? <EyeOff /> : <Eye />}
          </button>
        </div>
        <Submit action={a}>{register ? "Create account" : "Sign in"}</Submit>
        <Link
          className="link"
          to={register ? "/login" : "/register"}
          state={{ from: dest }}
        >
          {register ? "Already registered? Sign in" : "New to ESTATE? Register"}
        </Link>
      </form>
    </main>
  );
}
function Guard({ roles }) {
  const { account } = useApp(),
    loc = useLocation();
  if (!account)
    return (
      <Navigate
        to="/login"
        state={{ from: loc.pathname + loc.search }}
        replace
      />
    );
  if (roles && !roles.includes(account.role))
    return (
      <div className="empty">
        Access denied. <Link to="/portal">My portal</Link>
      </div>
    );
  return <Outlet />;
}
function Portal() {
  const {
    account: { role },
  } = useApp();
  const links = [
    ["", "Overview", LayoutDashboard],
    ...(role === "ADMIN"
      ? [
          ["accounts", "Accounts", Users],
          ["moderation", "Moderation", Building2],
        ]
      : [
          role === "AGENT"
            ? ["listings", "My listings", Building2]
            : ["/search", "Find properties", Search],
          ["enquiries", "Enquiries", MessagesSquare],
          ["visits", "Site visits", CalendarDays],
          ["notifications", "Notifications", Bell],
          ["profile", "My profile", UserRound],
        ]),
  ];
  return (
    <main className="wrap portal">
      <aside>
        <div className="kicker">{label(role)} portal</div>
        {links.map(([path, name, Icon]) => (
          <NavLink end={!path} key={name} to={path || "/portal"}>
            <Icon size={19} />
            {name}
          </NavLink>
        ))}
      </aside>
      <section>
        <Outlet />
      </section>
    </main>
  );
}
function Shell() {
  const { pathname } = useLocation();
  return (
    <>
      <Header />
      <Routes>
        <Route index element={<Home />} />
        <Route path="search" element={<SearchPage />} />
        <Route path="properties/:id" element={<Details key={pathname} />} />
        <Route path="login" element={<Auth key="login" />} />
        <Route path="register" element={<Auth key="register" register />} />
        <Route element={<Guard />}>
          <Route path="portal" element={<Portal />}>
            <Route index element={<Dashboard />} />
            <Route element={<Guard roles={["AGENT", "CUSTOMER"]} />}>
              {["enquiries", "visits", "notifications"].map((kind) => (
                <Route
                  key={kind}
                  path={kind}
                  element={<Activity key={kind} kind={kind} />}
                />
              ))}
              <Route path="profile" element={<Profile />} />
            </Route>
            <Route element={<Guard roles={["AGENT"]} />}>
              <Route path="listings" element={<Listings />} />
              <Route path="listings/new" element={<Editor key="new" />} />
              <Route path="listings/:id" element={<Editor key={pathname} />} />
            </Route>
            <Route element={<Guard roles={["ADMIN"]} />}>
              <Route path="accounts" element={<Accounts />} />
              <Route path="moderation" element={<Listings admin />} />
            </Route>
          </Route>
        </Route>
        <Route
          path="*"
          element={
            <div className="empty">
              Page not found. <Link to="/">Go home</Link>
            </div>
          }
        />
      </Routes>
      <footer>
        <div className="wrap row">
          <Logo />
          <Link to="/search">Browse properties</Link>
          <Link to="/portal">My portal</Link>
          <small>© 2026 ESTATE</small>
        </div>
      </footer>
    </>
  );
}
export default function App() {
  return (
    <Provider>
      <Shell />
    </Provider>
  );
}

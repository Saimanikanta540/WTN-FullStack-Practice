import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { X, ChevronLeft, ChevronRight } from "lucide-react";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:8540/api/v1",
  timeout: 20000,
  allowAbsoluteUrls: false,
});
const Session = createContext(null);
export const useApp = () => useContext(Session);
export function Provider({ children }) {
  const [account, setAccount] = useState(null),
    [toast, notify] = useState(""),
    [revision, tick] = useState(0);
  const navigate = useNavigate(),
    timer = useRef();
  const refresh = useCallback(() => tick((v) => v + 1), []);
  const logout = useCallback(
    (expired = false) => {
      clearTimeout(timer.current);
      delete api.defaults.headers.common.Authorization;
      setAccount(null);
      navigate(expired ? "/login" : "/", { replace: true });
      notify(expired ? "Session expired. Please sign in again." : "Signed out");
    },
    [navigate],
  );
  function login(data) {
    notify("");
    api.defaults.headers.common.Authorization = "Bearer " + data.accessToken;
    setAccount(data.account);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => logout(true), data.expiresIn * 1000);
  }
  useEffect(() => {
    const i = api.interceptors.response.use(null, (e) => {
      if (
        e.response?.status === 401 &&
        e.config?.headers?.Authorization &&
        e.config.headers.Authorization ===
          api.defaults.headers.common.Authorization
      )
        logout(true);
      return Promise.reject(e);
    });
    return () => api.interceptors.response.eject(i);
  }, [logout]);
  useEffect(
    () => () => {
      clearTimeout(timer.current);
      delete api.defaults.headers.common.Authorization;
    },
    [],
  );
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => notify(""), 4500);
    return () => clearTimeout(t);
  }, [toast]);
  return (
    <Session.Provider
      value={{ account, login, logout, notify, refresh, revision }}
    >
      {children}
      {toast && (
        <div className="toast" role="status">
          {toast}
          <button aria-label="Dismiss" onClick={() => notify("")}>
            <X />
          </button>
        </div>
      )}
    </Session.Provider>
  );
}
export function message(e) {
  if (!e.isAxiosError) return e.message;
  const s = e.response?.status;
  if (s === 409 && e.config?.url === "/profiles/me")
    return "Profile changed. Reload before saving.";
  const fields = e.response?.data?.fieldErrors?.map((f) => f.field).join(", ");
  if (fields) return "Check these fields: " + fields;
  return (
    {
      400: "Please check the details and try again.",
      401: "Check your email and password or account access.",
      403: "You do not have access to this action.",
      404: "This record is unavailable.",
      409:
        e.config?.url === "/auth/register"
          ? "This email is already registered."
          : "This conflicts with an existing record or appointment. Refresh and check the latest status.",
      412: "This listing has changed. Reload the latest version before editing.",
      413: "The upload exceeds the size limit.",
      415: "Unsupported file type.",
      503: "Service temporarily unavailable. Please retry shortly.",
    }[s] || "Unable to reach ESTATE. Please try again."
  );
}
export function useGet(url, interval = 0) {
  const { revision, account } = useApp();
  const [state, set] = useState({}),
    [attempt, retry] = useState(0);
  const key = [url, account?.id, revision, attempt].join("|");
  useEffect(() => {
    if (!url) return;
    const controller = new AbortController();
    async function load() {
      try {
        const { data } = await api.get(url, { signal: controller.signal });
        if (!controller.signal.aborted) set({ key, data });
      } catch (e) {
        if (!controller.signal.aborted) set({ key, error: message(e) });
      }
    }
    load();
    const t = interval && setInterval(load, interval);
    return () => {
      controller.abort();
      clearInterval(t);
    };
  }, [key, url, interval]);
  return {
    ...(state.key === key ? state : {}),
    retry: () => retry((x) => x + 1),
  };
}
export function Result({ query: q, children }) {
  if (q.error)
    return (
      <div className="empty" role="alert">
        {q.error}
        <button className="link" onClick={q.retry}>
          Try again
        </button>
      </div>
    );
  if (!q.data)
    return (
      <div className="loading" role="status">
        Loading…
      </div>
    );
  return children(q.data);
}
export function useAction() {
  const { notify, refresh } = useApp();
  const [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  async function run(fn, success, done) {
    setBusy(true);
    setError("");
    try {
      const res = await fn();
      if (success) {
        refresh();
        notify(success);
      }
      done?.(res);
    } catch (e) {
      setError(message(e));
    } finally {
      setBusy(false);
    }
  }
  return { run, busy, error };
}
export const label = (s) =>
  String(s)
    .toLowerCase()
    .replaceAll("_", " ")
    .replace(/^./, (c) => c.toUpperCase());
export const types = [
  "APARTMENT",
  "VILLA",
  "INDEPENDENT_HOUSE",
  "COMMERCIAL",
  "PLOT",
];
export const residential = (t) => types.slice(0, 3).includes(t);
export const money = (p) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
  }).format(p.price) + (p.purpose === "RENT" ? " / month" : "");
export const ist = (d) =>
  new Date(d).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "medium",
    timeStyle: "short",
  }) + " IST";
export function Field({ title, options, area, initial = "", ...props }) {
  const [text, set] = useState(String(initial ?? ""));
  const control = {
    value: text,
    onChange: (e) => set(e.target.value),
    ...props,
  };
  return (
    <label>
      {title}
      {options ? (
        <select {...control}>
          {options.map((o) => {
            const [value, name] = Array.isArray(o) ? o : [o, label(o)];
            return (
              <option key={value} value={value}>
                {name}
              </option>
            );
          })}
        </select>
      ) : area ? (
        <textarea rows="4" {...control} />
      ) : (
        <input {...control} />
      )}
    </label>
  );
}
export function values(e) {
  e.preventDefault();
  return Object.fromEntries(
    [...new FormData(e.currentTarget)].map(([k, v]) => [
      k,
      k === "password" ? v : v.trim(),
    ]),
  );
}
export function Submit({ action: a, children, reload }) {
  const { refresh } = useApp();
  return (
    <>
      {a.error && (
        <p role="alert" className="error">
          {a.error}{" "}
          {a.error.includes("Reload") && (
            <button
              type="button"
              className="link"
              onClick={() => {
                reload?.();
                refresh();
              }}
            >
              Reload
            </button>
          )}
        </p>
      )}
      <button className="btn" disabled={a.busy}>
        {a.busy ? "Please wait…" : children}
      </button>
    </>
  );
}
export function Dialog({ title, close, children }) {
  const ref = useRef();
  useEffect(() => {
    const d = ref.current;
    d.showModal();
    return () => d.close();
  }, []);
  return (
    <dialog aria-label={title} ref={ref} onCancel={close}>
      <div className="row">
        <h2>{title}</h2>
        <button onClick={close} aria-label="Close dialog">
          <X />
        </button>
      </div>
      {children}
    </dialog>
  );
}
export function PageNav({ data: d, change }) {
  return (
    <>
      {!d.items.length && <div className="empty">No results here yet.</div>}
      {(d.totalPages > 1 || d.page > 0) && (
        <div className="pager">
          <button
            aria-label="Previous page"
            disabled={!d.page}
            onClick={() => change(d.page - 1)}
          >
            <ChevronLeft />
          </button>
          Page {d.page + 1} of {d.totalPages}
          <button
            aria-label="Next page"
            disabled={d.page >= d.totalPages - 1}
            onClick={() => change(d.page + 1)}
          >
            <ChevronRight />
          </button>
        </div>
      )}
    </>
  );
}
export function Status({ value }) {
  return <span className={"badge " + value}>{label(value)}</span>;
}
export function params(fields) {
  return new URLSearchParams(
    Object.entries(fields).filter(([, v]) => v !== "" && v != null),
  ).toString();
}

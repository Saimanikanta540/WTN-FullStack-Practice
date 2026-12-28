import { useState } from "react";
import { Link } from "react-router-dom";
import {
  api,
  Dialog,
  Field,
  ist,
  label,
  PageNav,
  params,
  Result,
  Status,
  Submit,
  useAction,
  useApp,
  useGet,
  values,
} from "./core";

function Metric({ url, title, to }) {
  const q = useGet(url);
  return (
    <Link to={to} className="panel stack">
      {title}
      <Result query={q}>{(d) => <h2>{d.totalElements ?? d.count}</h2>}</Result>
    </Link>
  );
}
function Stats({ kind }) {
  const q = useGet("/admin/" + kind + "/stats");
  return (
    <div>
      <Link
        to={kind === "accounts" ? "accounts" : "moderation"}
        className="link"
      >
        Manage {kind} →
      </Link>
      <Result query={q}>
        {(d) => (
          <div className="metrics">
            {Object.entries(
              d.byStatus ? { total: d.total, ...d.byStatus } : d,
            ).map(([k, v]) => (
              <div className="panel stack" key={k}>
                {label(k)}
                <h2>{v}</h2>
              </div>
            ))}
          </div>
        )}
      </Result>
    </div>
  );
}
function Recent({ visits = false }) {
  const path = visits ? "visits" : "enquiries";
  const q = useGet(
    "/" + path + (visits ? "?status=CONFIRMED&size=100" : "?size=4"),
  );
  return (
    <section>
      <div className="row">
        <h2>{visits ? "Upcoming visits" : "Recent enquiries"}</h2>
        <Link className="link" to={path}>
          View all
        </Link>
      </div>
      <Result query={q}>
        {(d) => {
          const rows = visits
            ? d.items
                .filter((r) => Date.parse(r.startsAt) > Date.now())
                .sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt))
                .slice(0, 4)
            : d.items;
          return rows.length ? (
            <div className="table">
              {rows.map((r) => (
                <article key={r.id}>
                  <Link className="grow" to={path}>
                    Property #{r.propertyId}
                    <p className="excerpt">
                      {visits ? ist(r.startsAt) : r.message}
                    </p>
                  </Link>
                  <Status value={r.status} />
                </article>
              ))}
            </div>
          ) : (
            <div className="empty">
              No {visits ? "upcoming visits" : "enquiries"} yet.
            </div>
          );
        }}
      </Result>
    </section>
  );
}
export function Dashboard() {
  const {
    account: { role },
  } = useApp();
  return (
    <div className="stack">
      <h1>{label(role)} overview</h1>
      {role === "ADMIN" ? (
        <>
          <Stats kind="accounts" />
          <Stats kind="properties" />
        </>
      ) : (
        <>
          <div className="metrics">
            {role === "AGENT" ? (
              <Metric
                url="/properties/mine?size=1"
                title="My listings"
                to="listings"
              />
            ) : (
              <Metric
                url="/visits?status=REQUESTED&size=1"
                title="Requested visits"
                to="visits"
              />
            )}
            <Metric
              url="/enquiries?status=OPEN&size=1"
              title="Open enquiries"
              to="enquiries"
            />
            <Metric
              url="/notifications/unread-count"
              title="Unread notifications"
              to="notifications"
            />
          </div>
          <Recent visits />
          <Recent />
        </>
      )}
    </div>
  );
}
const options = {
  enquiries: ["OPEN", "RESPONDED", "CLOSED"],
  visits: ["REQUESTED", "CONFIRMED", "REJECTED", "CANCELLED", "COMPLETED"],
  notifications: [
    ["true", "Unread"],
    ["false", "Read"],
  ],
};
export function visitActions(row, agent, now = Date.now()) {
  const t = Date.parse(row.startsAt),
    pending = row.status === "REQUESTED",
    confirmed = row.status === "CONFIRMED";
  if (!agent) return (pending || confirmed) && t > now ? ["CANCELLED"] : [];
  if (pending) return t > now ? ["CONFIRMED", "REJECTED"] : ["REJECTED"];
  return confirmed && now >= t + 1800000 ? ["COMPLETED"] : [];
}
const verbs = {
  CANCELLED: "Cancel visit",
  CONFIRMED: "Confirm",
  REJECTED: "Reject",
  COMPLETED: "Complete",
  response: "Respond",
  close: "Close enquiry",
};
export function Activity({ kind }) {
  const inbox = kind === "notifications",
    visits = kind === "visits";
  const [filter, set] = useState(""),
    [page, goto] = useState(0),
    [choice, choose] = useState();
  const { account } = useApp(),
    agent = account.role === "AGENT";
  const q = useGet(
    "/" +
      kind +
      "?" +
      params({ [inbox ? "unread" : "status"]: filter, page, size: 10 }),
    inbox ? 30000 : 0,
  );
  const read = useAction();
  return (
    <>
      <div className="row mb-6">
        <h1>{visits ? "Site visits" : label(kind)}</h1>
        <button onClick={q.retry} className="link">
          Refresh
        </button>
      </div>
      <Field
        title="Show"
        options={[["", "All"], ...options[kind]]}
        value={filter}
        onChange={(e) => {
          set(e.target.value);
          goto(0);
        }}
      />
      {read.error && <p role="alert">{read.error}</p>}
      <Result query={q}>
        {(d) => (
          <div className="stack mt-6">
            {d.items.map((r) => {
              if (inbox)
                return (
                  <article className="panel stack" key={r.id}>
                    <div className="row">
                      <strong>{r.title}</strong>
                      <Status value={r.readAt ? "READ" : "UNREAD"} />
                    </div>
                    <p>{r.message}</p>
                    <small>{ist(r.occurredAt)}</small>
                    {!r.readAt && (
                      <button
                        className="link"
                        disabled={read.busy}
                        onClick={() =>
                          read.run(
                            () => api.patch("/notifications/" + r.id + "/read"),
                            "Marked as read",
                          )
                        }
                      >
                        Mark as read
                      </button>
                    )}
                  </article>
                );
              const actions = visits
                ? visitActions(r, agent)
                : agent
                  ? r.status === "OPEN"
                    ? ["response"]
                    : []
                  : r.status === "CLOSED"
                    ? []
                    : ["close"];
              return (
                <article key={r.id} className="panel stack">
                  <div className="row">
                    <Link className="link" to={"/properties/" + r.propertyId}>
                      Property #{r.propertyId}
                    </Link>
                    <Status value={r.status} />
                  </div>
                  <small>{ist(visits ? r.startsAt : r.createdAt)}</small>
                  <p>{r.message || r.notes}</p>
                  {r.response && (
                    <p>
                      <strong>Agent response</strong> · {r.response}
                    </p>
                  )}
                  <div className="flex gap-3 flex-wrap">
                    {actions.map((action) => (
                      <button
                        className="btn small"
                        key={action}
                        onClick={() => choose({ action, id: r.id })}
                      >
                        {verbs[action]}
                      </button>
                    ))}
                  </div>
                </article>
              );
            })}
            <PageNav data={d} change={goto} />
          </div>
        )}
      </Result>
      {choice && (
        <Transition {...choice} kind={kind} close={() => choose(null)} />
      )}
    </>
  );
}
function Transition({ action, id, kind, close }) {
  const a = useAction(),
    visit = kind === "visits",
    reply = action === "response";
  function submit(e) {
    const data = values(e);
    a.run(
      () => {
        if (reply && !data.response) throw Error("Enter your response.");
        return api.patch(
          "/" + kind + "/" + id + "/" + (visit ? "status" : action),
          visit ? { status: action, ...data } : reply ? data : undefined,
        );
      },
      "Updated successfully",
      close,
    );
  }
  return (
    <Dialog title={verbs[action]} close={close}>
      <form className="stack" onSubmit={submit}>
        {(reply || (visit && action !== "CANCELLED")) && (
          <Field
            title={reply ? "Response" : "Response (optional)"}
            name="response"
            area
            maxLength={1000}
            required={reply}
          />
        )}
        <Submit action={a}>{reply ? "Send response" : "Confirm change"}</Submit>
      </form>
    </Dialog>
  );
}
export function Profile() {
  const q = useGet("/profiles/me"),
    a = useAction();
  return (
    <>
      <h1>My profile</h1>
      <Result query={q}>
        {(p) => (
          <form
            className="panel stack"
            onSubmit={(e) => {
              const v = values(e);
              a.run(() => {
                if (!v.displayName) throw Error("Enter your name.");
                return api.put("/profiles/me", { ...v, version: p.version });
              }, "Profile saved");
            }}
          >
            <Field
              title="Display name"
              name="displayName"
              initial={p.displayName}
              maxLength={100}
              required
            />
            <Field
              title="Phone"
              name="phone"
              initial={p.phone}
              pattern="[+]?[0-9]{10,15}"
              required
            />
            <Field title="City" name="city" initial={p.city} maxLength={100} />
            <Submit action={a}>Save profile</Submit>
          </form>
        )}
      </Result>
    </>
  );
}
function Account({ user, close }) {
  const q = useGet("/admin/profiles/" + user.id),
    a = useAction();
  return (
    <Dialog title="Account details" close={close}>
      <div className="stack">
        <p>
          {user.email} · {label(user.role)}
        </p>
        <Result query={q}>
          {(p) => (
            <p>
              {p.displayName} · {p.phone} · {p.city}
            </p>
          )}
        </Result>
        <form
          className="stack"
          onSubmit={(e) => {
            e.preventDefault();
            a.run(
              () =>
                api.patch("/admin/accounts/" + user.id, {
                  enabled: !user.enabled,
                }),
              "Account updated",
              close,
            );
          }}
        >
          <Submit action={a}>
            Confirm {user.enabled ? "disable" : "enable"}
          </Submit>
        </form>
      </div>
    </Dialog>
  );
}
export function Accounts() {
  const [filters, set] = useState({ page: 0 }),
    [user, choose] = useState(null);
  const q = useGet("/admin/accounts?" + params({ ...filters, size: 10 }));
  function field(k, opts) {
    return (
      <Field
        title={label(k)}
        value={filters[k] || ""}
        options={[["", "All"], ...opts]}
        onChange={(e) => set({ ...filters, page: 0, [k]: e.target.value })}
      />
    );
  }
  return (
    <>
      <h1>Accounts</h1>
      <div className="pair">
        {field("role", ["CUSTOMER", "AGENT"])}
        {field("enabled", [
          ["true", "Enabled"],
          ["false", "Disabled"],
        ])}
      </div>
      <Result query={q}>
        {(d) => (
          <div className="table">
            {d.items.map((r) => (
              <article key={r.id}>
                <div className="grow">
                  {r.email}
                  <p>{label(r.role)}</p>
                </div>
                <Status value={r.enabled ? "ENABLED" : "DISABLED"} />
                {r.role !== "ADMIN" && (
                  <button className="link" onClick={() => choose(r)}>
                    Manage
                  </button>
                )}
              </article>
            ))}
            <PageNav data={d} change={(page) => set({ ...filters, page })} />
          </div>
        )}
      </Result>
      {user && <Account user={user} close={() => choose(null)} />}
    </>
  );
}

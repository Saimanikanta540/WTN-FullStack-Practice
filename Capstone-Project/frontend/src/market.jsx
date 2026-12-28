import { useState, useEffect } from "react";
import {
  Link,
  useSearchParams,
  useNavigate,
  useLocation,
  useParams,
} from "react-router-dom";
import {
  MapPin,
  House,
  Search,
  ArrowUpRight,
  ArrowRight,
  ImageOff,
  SlidersHorizontal,
  Maximize2,
  BedDouble,
  CalendarDays,
  MessageSquare,
} from "lucide-react";
import {
  useApp,
  useAction,
  api,
  useGet,
  Result,
  Dialog,
  Field,
  Submit,
  PageNav,
  params,
  values,
  types,
  label,
  money,
  Status,
} from "./core";
const pics = ["apartment", "villa", "house", "commercial", "plot"];
const allTypes = [["", "All property types"], ...types];
export function Photo({ url, alt }) {
  const [source, set] = useState(null);
  const { account } = useApp();
  useEffect(() => {
    if (!/^\/api\/v1\/properties\/\d+\/images\/\d+$/.test(url)) return;
    const c = new AbortController();
    let blob;
    api
      .get(url.slice(7), { responseType: "blob", signal: c.signal })
      .then((r) => {
        if (!c.signal.aborted) {
          blob = URL.createObjectURL(r.data);
          set({ url, blob });
        }
      })
      .catch(() => {});
    return () => {
      c.abort();
      if (blob) URL.revokeObjectURL(blob);
    };
  }, [url, account]);
  return source && source.url === url ? (
    <img src={source.blob} alt={alt} />
  ) : (
    <div className="fallback">
      <ImageOff />
      No photo available
    </div>
  );
}
function Cards({ items }) {
  return (
    <div className="cards">
      {items.map((p) => (
        <Link className="card" to={"/properties/" + p.id} key={p.id}>
          <div className="cover">
            <Photo url={p.coverImageUrl} alt={p.title} />
            <span>{p.purpose === "SALE" ? "For sale" : "For rent"}</span>
          </div>
          <div className="stack">
            <strong>{money(p)}</strong>
            <h3>{p.title}</h3>
            <p>
              <MapPin size={16} />
              {p.locality}, {p.city}
            </p>
            <Specs p={p} />
          </div>
        </Link>
      ))}
    </div>
  );
}
function Specs({ p }) {
  return (
    <div className="specs">
      <span>
        <House />
        {label(p.propertyType)}
      </span>
      {p.bhk && (
        <span>
          <BedDouble />
          {p.bhk} BHK
        </span>
      )}
      <span>
        <Maximize2 />
        {p.areaSqFt} sq ft
      </span>
    </div>
  );
}
export function Home() {
  const [purpose, set] = useState("SALE"),
    go = useNavigate(),
    q = useGet("/search/properties?size=3&sort=createdAt,desc");
  const { account } = useApp();
  return (
    <main>
      <section className="hero">
        <div className="heroContent">
          <div className="eyebrow">Discover your next address</div>
          <h1>
            Find a place to call <em>home.</em>
          </h1>
          <form
            className="finder"
            onSubmit={(e) => go("/search?" + params({ ...values(e), purpose }))}
          >
            <div className="switch">
              {["SALE", "RENT"].map((p) => (
                <button
                  type="button"
                  key={p}
                  aria-pressed={purpose === p}
                  onClick={() => set(p)}
                >
                  {p === "SALE" ? "Buy" : "Rent"}
                </button>
              ))}
            </div>
            <label>
              <MapPin />
              <input
                name="city"
                aria-label="City"
                placeholder="Enter city"
                maxLength={100}
              />
            </label>
            <label>
              <House />
              <select
                name="propertyType"
                aria-label="Property type"
                defaultValue=""
              >
                {types.map((t) => (
                  <option key={t} value={t}>
                    {label(t)}
                  </option>
                ))}
                <option value="">All property types</option>
              </select>
            </label>
            <button className="btn">
              <Search size={20} />
              Search
            </button>
          </form>
        </div>
      </section>
      <section className="wrap section">
        <div className="row heading">
          <h2>Browse by property type</h2>
          <Link className="link" to="/search">
            View all <ArrowRight size={18} />
          </Link>
        </div>
        <div className="types">
          {types.map((t, i) => (
            <Link key={t} to={"/search?propertyType=" + t}>
              <img src={"/" + pics[i] + ".webp"} alt="" />
              <span>
                {
                  [
                    "Apartments",
                    "Villas",
                    "Independent houses",
                    "Commercial",
                    "Plots",
                  ][i]
                }
                <ArrowUpRight />
              </span>
            </Link>
          ))}
        </div>
      </section>
      <section className="wrap section">
        <div className="row heading">
          <h2>Featured properties</h2>
          <Link className="link" to="/search">
            View all <ArrowRight size={18} />
          </Link>
        </div>
        <Result query={q}>
          {(d) =>
            d.items.length ? (
              <Cards items={d.items} />
            ) : (
              <div className="empty">
                No homes available yet. Check back soon.
              </div>
            )
          }
        </Result>
      </section>
      {!account && (
        <section className="wrap promo">
          <div>
            <div className="kicker">For agents</div>
            <h2>Bring your listings to ESTATE.</h2>
            <Link className="btn light" to="/register?role=AGENT">
              Join as an agent <ArrowUpRight />
            </Link>
          </div>
          <div className="inside" />
        </section>
      )}
    </main>
  );
}
export function SearchPage() {
  const [sp, set] = useSearchParams(),
    [drawer, open] = useState(false),
    [error, warn] = useState("");
  const filters = Object.fromEntries(sp),
    q = useGet("/search/properties?" + params({ ...filters, size: 9 }));
  function submit(e) {
    const v = values(e);
    for (const k of ["Area", "Price"])
      if (v["max" + k] && +v["min" + k] > +v["max" + k])
        return warn("Minimum " + k.toLowerCase() + " exceeds maximum.");
    set(params({ ...v, sort: filters.sort }));
    warn("");
    open(false);
  }
  const form = (
    <form key={sp.toString()} className="stack" onSubmit={submit}>
      <div className="row">
        <strong>Filters</strong>
        <button
          className="link"
          type="button"
          onClick={() => {
            set({});
            warn("");
            open(false);
          }}
        >
          Clear all
        </button>
      </div>
      {["keyword", "city", "locality"].map((k) => (
        <Field
          key={k}
          title={label(k)}
          name={k}
          maxLength={k === "keyword" ? 150 : 100}
          initial={filters[k]}
        />
      ))}
      <Field
        title="Purpose"
        name="purpose"
        options={[
          ["", "Buy or rent"],
          ["SALE", "Buy"],
          ["RENT", "Rent"],
        ]}
        initial={filters.purpose}
      />
      <Field
        title="Property type"
        name="propertyType"
        options={allTypes}
        initial={filters.propertyType}
      />
      <Field
        title="BHK"
        name="bhk"
        type="number"
        min="1"
        max="32767"
        initial={filters.bhk}
      />
      {["Price", "Area"].map((k) => (
        <div className="pair" key={k}>
          {["min", "max"].map((bound) => (
            <Field
              key={bound}
              name={bound + k}
              title={label(bound) + " " + (k === "Price" ? "₹" : "sq ft")}
              type="number"
              step=".01"
              min="0"
              max={k === "Price" ? "9999999999999.99" : "9999999999.99"}
              initial={filters[bound + k]}
            />
          ))}
        </div>
      ))}
      {error && <p role="alert">{error}</p>}
      <button className="btn">Apply filters</button>
    </form>
  );
  return (
    <main className="wrap section">
      <h1>Explore properties</h1>
      <div className="results">
        <aside>{form}</aside>
        {drawer && (
          <Dialog title="Search preferences" close={() => open(false)}>
            {form}
          </Dialog>
        )}
        <section>
          <div className="row mb-6">
            <button className="filterBtn" onClick={() => open(true)}>
              <SlidersHorizontal />
              Filters
            </button>
            <strong>
              {q.data?.totalElements ?? "—"}{" "}
              {q.data?.totalElements === 1 ? "result" : "results"}
            </strong>
            <select
              aria-label="Sort by"
              value={filters.sort || "createdAt,desc"}
              onChange={(e) =>
                set({ ...filters, page: 0, sort: e.target.value })
              }
            >
              <option value="createdAt,desc">Newest first</option>
              <option value="price,asc">Price low to high</option>
              <option value="price,desc">Price high to low</option>
            </select>
          </div>
          <Result query={q}>
            {(d) => (
              <>
                <Cards items={d.items} />
                <PageNav
                  data={d}
                  change={(page) => set({ ...filters, page })}
                />
              </>
            )}
          </Result>
        </section>
      </div>
    </main>
  );
}
export function Gallery({ p }) {
  const [index, choose] = useState(0);
  return (
    <div>
      <div className="gallery">
        <Photo url={p.images[index]?.url || p.images[0]?.url} alt={p.title} />
      </div>
      <div className="thumbs">
        {p.images.map((img, i) => (
          <button
            aria-label={"Photo " + (i + 1)}
            aria-pressed={index === i}
            key={img.id}
            onClick={() => choose(i)}
          >
            <Photo url={img.url} alt="" />
          </button>
        ))}
      </div>
    </div>
  );
}
export function Details() {
  const { id } = useParams(),
    q = useGet("/properties/" + id),
    { account } = useApp(),
    loc = useLocation(),
    go = useNavigate(),
    [mode, show] = useState(""),
    a = useAction();
  function begin(kind) {
    if (!account)
      return go("/login", {
        state: { from: loc.pathname + "?action=" + kind },
      });
    show(kind);
  }
  const action = mode || new URLSearchParams(loc.search).get("action");
  const visit = action === "visits";
  function submit(e) {
    const v = values(e);
    a.run(
      () => {
        if (visit) {
          v.startsAt = v.startsAt + ":00+05:30";
          if (
            !(Date.parse(v.startsAt) > Date.now()) ||
            Date.parse(v.startsAt) % 1800000
          )
            throw Error("Choose a future half-hour slot in IST.");
        } else if (!v.message) throw Error("Enter your question.");
        return api.post(visit ? "/visits" : "/enquiries", {
          ...v,
          propertyId: Number(id),
        });
      },
      visit ? "Visit requested" : "Enquiry sent",
      () => go(visit ? "/portal/visits" : "/portal/enquiries"),
    );
  }
  return (
    <main className="wrap section">
      <Result query={q}>
        {(p) => (
          <div className="detail">
            <Gallery p={p} />
            <section className="stack">
              <Status value={p.status} />
              <h1>{p.title}</h1>
              <p>
                {p.address}, {p.locality}, {p.city}
              </p>
              <h2>{money(p)}</h2>
              <Specs p={p} />
              <p className="whitespace-pre-line">{p.description}</p>
              {p.status === "AVAILABLE" &&
                (!account || account.role === "CUSTOMER") && (
                  <>
                    <button className="btn" onClick={() => begin("enquiries")}>
                      <MessageSquare />
                      Send enquiry
                    </button>
                    <button
                      className="btn outlineBtn"
                      onClick={() => begin("visits")}
                    >
                      <CalendarDays />
                      Schedule a visit
                    </button>
                    {account && action && (
                      <Dialog
                        title={visit ? "Request a site visit" : "Ask the agent"}
                        close={() => {
                          show("");
                          go(loc.pathname, { replace: true });
                        }}
                      >
                        <form onSubmit={submit} className="stack">
                          {visit ? (
                            <>
                              <Field
                                type="datetime-local"
                                name="startsAt"
                                title="Date and time (IST, on the hour or half hour)"
                                required
                                step="1800"
                              />
                              <Field
                                title="Notes (optional)"
                                name="notes"
                                area
                                maxLength={1000}
                              />
                            </>
                          ) : (
                            <Field
                              title="Message"
                              name="message"
                              area
                              maxLength={1000}
                              required
                            />
                          )}
                          <Submit action={a}>
                            {visit ? "Request visit" : "Send message"}
                          </Submit>
                        </form>
                      </Dialog>
                    )}
                  </>
                )}
            </section>
          </div>
        )}
      </Result>
    </main>
  );
}

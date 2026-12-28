import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  api,
  useGet,
  useAction,
  Result,
  Dialog,
  Submit,
  Field,
  PageNav,
  Status,
  values,
  types,
  residential,
  money,
  params,
  label,
} from "./core";
import { Photo, Gallery } from "./market";

const editable = ["PENDING_APPROVAL", "AVAILABLE", "REJECTED"];
const statuses = [...editable, "RENTED", "SOLD", "INACTIVE"];
const match = (p) => ({ headers: { "If-Match": String(p.version) } });
export function Listings({ admin = false }) {
  const [status, set] = useState(admin ? "PENDING_APPROVAL" : ""),
    [page, goto] = useState(0),
    [selection, choose] = useState();
  const q = useGet(
    (admin ? "/admin/properties" : "/properties/mine") +
      "?" +
      params({ status, page, size: 10 }),
  );
  return (
    <>
      <div className="row mb-6">
        <h1>{admin ? "Moderation" : "My listings"}</h1>
        {!admin && (
          <Link to="new" className="btn">
            Add property
          </Link>
        )}
      </div>
      <Field
        title="Status"
        options={[["", "All statuses"], ...statuses]}
        value={status}
        onChange={(e) => {
          set(e.target.value);
          goto(0);
        }}
      />
      <Result query={q}>
        {(d) => (
          <div className="table">
            {d.items.map((p) => (
              <article key={p.id}>
                <div className="mini">
                  <Photo url={p.images[0]?.url} alt={p.title} />
                </div>
                <div className="grow">
                  <strong>{p.title}</strong>
                  <p>
                    {p.city} · {money(p)}
                  </p>
                  <p>{p.moderationReason}</p>
                </div>
                <Status value={p.status} />
                <button className="link" onClick={() => choose(p)}>
                  {admin ? "Review" : "Manage"}
                </button>
              </article>
            ))}
            <PageNav data={d} change={goto} />
          </div>
        )}
      </Result>
      {selection && (
        <Manage p={selection} admin={admin} close={() => choose(null)} />
      )}
    </>
  );
}
function Manage({ p, admin, close }) {
  const [action, set] = useState(""),
    a = useAction(),
    base = "/properties/" + p.id;
  const deal = p.purpose === "SALE" ? "SOLD" : "RENTED",
    reason = ["REJECT", "REMOVE"].includes(action);
  const actions = admin
    ? p.status === "PENDING_APPROVAL"
      ? ["APPROVE", "REJECT"]
      : p.status === "AVAILABLE"
        ? ["REMOVE"]
        : []
    : editable.includes(p.status)
      ? [...(p.status === "AVAILABLE" ? [deal] : []), "DEACTIVATE"]
      : [];
  function submit(e) {
    const data = values(e);
    a.run(
      () => {
        if (reason && !data.reason) throw Error("A reason is required.");
        if (admin)
          return api.patch(
            "/admin" + base + "/moderation",
            { decision: action, ...data },
            match(p),
          );
        if (action === deal)
          return api.patch(base + "/deal", { status: deal }, match(p));
        return api.delete(base, match(p));
      },
      "Listing updated",
      close,
    );
  }
  return (
    <Dialog title={p.title} close={close}>
      <div className="stack">
        <Gallery p={p} />
        <Status value={p.status} />
        <strong>
          {money(p)} · {label(p.propertyType)} ·{" "}
          {p.bhk ? p.bhk + " BHK · " : ""}
          {p.areaSqFt} sq ft
        </strong>
        <p>
          {p.address}, {p.locality}, {p.city}
        </p>
        <p>{p.description}</p>
        <p>{p.moderationReason}</p>
        {action ? (
          <form onSubmit={submit} className="stack">
            <strong>
              Confirm {label(action).toLowerCase()} for this listing?
            </strong>
            {reason && (
              <Field
                title="Reason"
                area
                required
                name="reason"
                maxLength={500}
              />
            )}
            <Submit action={a} reload={close}>
              Confirm {label(action).toLowerCase()}
            </Submit>
            <button type="button" onClick={() => set("")}>
              Back
            </button>
          </form>
        ) : (
          <div className="flex flex-wrap gap-3">
            {!admin && editable.includes(p.status) && (
              <Link className="btn" to={String(p.id)}>
                Edit & photos
              </Link>
            )}
            {actions.map((x) => (
              <button className="btn outlineBtn" key={x} onClick={() => set(x)}>
                {x === deal ? "Mark " + label(x).toLowerCase() : label(x)}
              </button>
            ))}
          </div>
        )}
      </div>
    </Dialog>
  );
}
export function Editor() {
  const { id } = useParams(),
    q = useGet(id ? "/properties/" + id : null);
  return id ? (
    <Result query={q}>
      {(p) =>
        editable.includes(p.status) ? (
          <ListingForm p={p} />
        ) : (
          <p>This listing is closed.</p>
        )
      }
    </Result>
  ) : (
    <ListingForm />
  );
}
export function checkFiles(files, count) {
  if (!files.length || files.length + count > 5)
    throw Error("Choose up to five images in total.");
  if (
    files.some(
      (f) =>
        !["image/jpeg", "image/png", "image/webp"].includes(f.type) ||
        !f.size ||
        f.size > 5242880,
    )
  )
    throw Error("Choose JPEG, PNG or WebP files up to 5 MB each.");
}
function Images({ p }) {
  const a = useAction(),
    [remove, choose] = useState(null);
  const url = "/properties/" + p.id + "/images";
  function upload(e) {
    e.preventDefault();
    const body = new FormData(e.currentTarget);
    a.run(() => {
      checkFiles(body.getAll("files"), p.images.length);
      return api.post(url, body, match(p));
    }, "Photos uploaded");
  }
  return (
    <section className="panel stack">
      <h2>Listing photos</h2>
      <p>
        Save any edits before changing photos. JPEG, PNG or WebP · 5 MB each ·{" "}
        {p.images.length} of 5 photos. Changes return the listing to review.
      </p>
      <div className="flex flex-wrap gap-4">
        {p.images.map((i) => (
          <div key={i.id}>
            <div className="mini">
              <Photo alt={"Image " + i.position} url={i.url} />
            </div>
            <button className="link" onClick={() => choose(i)}>
              Delete
            </button>
          </div>
        ))}
      </div>
      {p.images.length < 5 && (
        <form className="stack" onSubmit={upload}>
          <label>
            Select photos
            <input
              type="file"
              name="files"
              required
              multiple
              accept="image/png,image/jpeg,image/webp"
            />
          </label>
          <Submit action={a}>Upload photos</Submit>
        </form>
      )}
      {remove && (
        <Dialog title="Delete photo?" close={() => choose(null)}>
          <form
            className="stack"
            onSubmit={(e) => {
              e.preventDefault();
              a.run(
                () => api.delete(url + "/" + remove.id, match(p)),
                "Photo deleted",
              );
            }}
          >
            <Submit action={a}>Confirm deletion</Submit>
          </form>
        </Dialog>
      )}
    </section>
  );
}
function ListingForm({ p = {} }) {
  const [type, set] = useState(p.propertyType || types[0]),
    a = useAction(),
    go = useNavigate();
  function submit(e) {
    const data = values(e);
    a.run(
      () => {
        if (Object.values(data).some((v) => !v))
          throw Error("Complete every field.");
        if (data.bhk) data.bhk = Number(data.bhk);
        return p.id
          ? api.put("/properties/" + p.id, data, match(p))
          : api.post("/properties", data);
      },
      "Submitted for moderation",
      (res) => {
        if (!p.id) go("/portal/listings/" + res.data.id, { replace: true });
      },
    );
  }
  return (
    <div className="stack">
      <Link to="/portal/listings" className="link">
        ← My listings
      </Link>
      <h1>{p.id ? "Edit property" : "New property"}</h1>
      {p.moderationReason && <p>Review feedback: {p.moderationReason}</p>}
      {p.id ? (
        <Images p={p} />
      ) : (
        <p>Save the details first, then add up to five photos.</p>
      )}
      <form className="panel stack" onSubmit={submit}>
        <Field
          title="Title"
          name="title"
          required
          maxLength={150}
          initial={p.title}
        />
        <Field
          title="Description"
          area
          name="description"
          required
          maxLength={15000}
          initial={p.description}
        />
        <div className="pair">
          <Field
            title="Property type"
            name="propertyType"
            options={types}
            value={type}
            onChange={(e) => set(e.target.value)}
          />
          <Field
            title="Purpose"
            name="purpose"
            options={["SALE", "RENT"]}
            initial={p.purpose || "SALE"}
          />
        </div>
        <div className="pair">
          <Field
            type="number"
            title="Price (₹, monthly for rent)"
            name="price"
            required
            min=".01"
            step=".01"
            max="9999999999999.99"
            initial={p.price}
          />
          <Field
            type="number"
            title="Area (sq ft)"
            name="areaSqFt"
            required
            min=".01"
            step=".01"
            max="9999999999.99"
            initial={p.areaSqFt}
          />
        </div>
        {residential(type) && (
          <Field
            type="number"
            name="bhk"
            title="BHK"
            min="1"
            max="32767"
            required
            initial={p.bhk}
          />
        )}
        <div className="pair">
          {["city", "locality"].map((k) => (
            <Field
              key={k}
              title={label(k)}
              name={k}
              initial={p[k]}
              maxLength={100}
              required
            />
          ))}
        </div>
        <Field
          name="address"
          title="Address"
          maxLength={255}
          required
          initial={p.address}
        />
        <Submit action={a}>
          {p.id ? "Save & resubmit" : "Create property"}
        </Submit>
      </form>
    </div>
  );
}

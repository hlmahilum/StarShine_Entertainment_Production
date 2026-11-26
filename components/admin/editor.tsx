"use client";
import { startTransition, useActionState, useState } from "react";
import { reorder } from "@/app/admin/actions";
import { useRouter } from "next/navigation";
import Link from "next/link";
import type { Field } from "@/lib/admin-config";
export type EditorField = Field & {
  value?: string | string[] | boolean;
  records?: { id: string; label: string }[];
};
type Action = (state: string, data: FormData) => Promise<string>;
async function upload(file: File, kind: string) {
  const data = new FormData();
  data.set("file", file);
  data.set("kind", kind);
  const response = await fetch("/api/admin/upload", {
    method: "POST",
    body: data,
  });
  const result = await response.json();
  if (!response.ok) throw Error(result.message || "Upload failed.");
  return result.url as string;
}
function Asset({ field, kind }: { field: EditorField; kind: string }) {
  const [value, setValue] = useState(String(field.value || "")),
    [status, setStatus] = useState(""),
    [busy, setBusy] = useState(false);
  return (
    <div className="field wide">
      <label className="field">
        {field.label}
        <input
          name={field.key}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          required={field.required}
        />
      </label>
      <label className="field">
        Upload {kind}
        <input
          type="file"
          accept={
            kind === "video"
              ? "video/mp4,video/webm"
              : "image/png,image/jpeg,image/webp"
          }
          disabled={busy}
          onChange={async (e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            setBusy(true);
            setStatus("Uploading…");
            try {
              setValue(await upload(file, kind));
              setStatus("Uploaded. Save to publish this change.");
            } catch (error) {
              setStatus(
                error instanceof Error ? error.message : "Upload failed.",
              );
            } finally {
              setBusy(false);
            }
          }}
        />
      </label>
      <span role="status">{status}</span>
    </div>
  );
}
export function Editor({
  fields,
  action,
}: {
  fields: EditorField[];
  action: Action;
}) {
  const [message, dispatch, pending] = useActionState(action, ""),
    [mediaType, setMediaType] = useState(
      String(fields.find((f) => f.key === "mediaType")?.value || "image"),
    );
  return (
    <form
      className="admin-editor"
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        startTransition(() => dispatch(data));
      }}
    >
      {fields.map((f) => {
        const common = {
          name: f.key,
          required: f.required,
          defaultValue:
            typeof f.value === "string" || Array.isArray(f.value)
              ? f.value
              : undefined,
        };
        if (["image", "video", "media"].includes(f.type || ""))
          return (
            <Asset
              key={f.key}
              field={f}
              kind={f.type === "media" ? mediaType : f.type!}
            />
          );
        if (f.type === "checkbox")
          return (
            <label className="field check" key={f.key}>
              <input
                type="checkbox"
                name={f.key}
                defaultChecked={Boolean(f.value)}
              />
              {f.label}
            </label>
          );
        return (
          <label
            key={f.key}
            className={
              "field " +
              (f.type === "textarea" || f.type === "multi" ? "wide" : "")
            }
          >
            {f.label}
            {f.type === "textarea" ? (
              <textarea {...common} />
            ) : f.options || f.records ? (
              <select
                {...common}
                multiple={f.type === "multi"}
                onChange={
                  f.key === "mediaType"
                    ? (e) => setMediaType(e.target.value)
                    : undefined
                }
              >
                {!f.required && f.type !== "multi" && (
                  <option value="">None</option>
                )}
                {f.options?.map((item) => (
                  <option key={item}>{item}</option>
                ))}
                {f.records?.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label}
                  </option>
                ))}
              </select>
            ) : (
              <input
                {...common}
                defaultValue={typeof f.value === "string" ? f.value : undefined}
                type={
                  [
                    "datetime-local",
                    "email",
                    "number",
                    "color",
                    "password",
                  ].includes(f.type || "")
                    ? f.type
                    : "text"
                }
                autoComplete={
                  f.type === "password" ? "new-password" : undefined
                }
                min={f.type === "number" ? 0 : undefined}
              />
            )}
          </label>
        );
      })}
      <div className="actions">
        <button className="button solid" type="submit" disabled={pending}>
          {pending ? "Saving…" : "Save Changes"}
        </button>
        <p role="status">{message}</p>
      </div>
    </form>
  );
}
export function Remove({ action, label }: { action: Action; label: string }) {
  const [message, dispatch, pending] = useActionState(action, "");
  return (
    <form className="form panel padding" action={dispatch}>
      <label className="check">
        <input name="confirm" type="checkbox" required />
        Confirm {label.toLowerCase()}
      </label>
      <button type="submit" className="button outline" disabled={pending}>
        {label}
      </button>
      <p role="status">{message}</p>
    </form>
  );
}
export function OrderList({
  records,
  module,
  album,
}: {
  records: { id: string; label: string; summary?: string }[];
  module: string;
  album?: string;
}) {
  const [rows, setRows] = useState(records),
    [active, setActive] = useState(""),
    [status, setStatus] = useState(""),
    [busy, setBusy] = useState(false);
  const router = useRouter();
  async function move(from: number, to: number) {
    if (busy || from < 0 || to < 0 || to >= rows.length || from === to) return;
    const copy = [...rows];
    copy.splice(to, 0, copy.splice(from, 1)[0]);
    setRows(copy);
    setBusy(true);
    setStatus("Saving order…");
    try {
      const error = await reorder(
        module,
        copy.map((x) => x.id),
        album,
      );
      if (error) {
        setRows(rows);
        setStatus(error);
      } else {
        setStatus("Order saved.");
        router.refresh();
      }
    } catch {
      setRows(rows);
      setStatus("Order could not be saved.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="admin-list">
      <p role="status">{status}</p>
      {rows.map((row, index) => (
        <div
          key={row.id}
          className="admin-row reorder"
          draggable={!busy}
          onDragStart={(event) => {
            setActive(row.id);
            event.dataTransfer.setData("text/plain", row.id);
          }}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            void move(
              rows.findIndex(
                (x) =>
                  x.id === (active || e.dataTransfer.getData("text/plain")),
              ),
              index,
            );
          }}
        >
          <span>
            <Link
              className="text-link"
              href={
                "/admin/" +
                module +
                "?edit=" +
                row.id +
                (album ? "&album=" + album : "")
              }
            >
              {row.label}
            </Link>
            {row.summary && <small className="block">{row.summary}</small>}
          </span>
          <div className="actions">
            <button
              type="button"
              className="button outline"
              disabled={busy || index === 0}
              onClick={() => void move(index, index - 1)}
              aria-label={"Move " + row.label + " up"}
            >
              Up
            </button>
            <button
              type="button"
              className="button outline"
              disabled={busy || index === rows.length - 1}
              onClick={() => void move(index, index + 1)}
              aria-label={"Move " + row.label + " down"}
            >
              Down
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
export function BulkPhotos({ album }: { album: string }) {
  const [state, setState] = useState(""),
    [busy, setBusy] = useState(false),
    router = useRouter();
  return (
    <label className="field panel padding">
      Upload Multiple Gallery Images
      <input
        type="file"
        multiple
        accept="image/jpeg,image/png,image/webp"
        disabled={busy}
        onChange={async (e) => {
          const files = Array.from(e.target.files || []);
          e.target.value = "";
          if (!files.length) return;
          if (files.length > 30) {
            setState("Select up to 30 images per batch.");
            return;
          }
          setBusy(true);
          let added = 0;
          for (const file of files) {
            setState("Uploading " + (added + 1) + " of " + files.length + "…");
            try {
              const url = await upload(file, "image"),
                response = await fetch("/api/admin/gallery", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ url, albumId: album }),
                });
              if (!response.ok) throw Error();
              added++;
            } catch {
              break;
            }
          }
          setBusy(false);
          setState(added + " of " + files.length + " images added.");
          router.refresh();
        }}
      />
      <span role="status">{state}</span>
    </label>
  );
}

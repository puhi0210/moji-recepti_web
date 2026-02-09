import { useEffect, useState } from "react";

const STATUS_PRESETS = ["active", "archived", "done"];

export default function ShoppingListModal({
  open,
  initial, // null | {id,name,status}
  onClose,
  onSubmit, // async ({name,status}) => void
}) {
  const isEdit = !!initial;

  const [name, setName] = useState("");
  const [status, setStatus] = useState("active");

  const [err, setErr] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setName(initial?.name ?? "");
    setStatus(initial?.status ?? "active");
    setErr("");
    setSaving(false);
  }, [open, initial]);

  if (!open) return null;

  async function handleSubmit(e) {
    e.preventDefault();
    setErr("");

    const n = name.trim();
    const s = (status || "active").trim();

    if (!n) return setErr("Name is required.");

    setSaving(true);
    try {
      await onSubmit({ name: n, status: s });
      onClose();
    } catch (e2) {
      setErr(e2?.response?.data?.error?.message || e2.message || "Failed");
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <div className="modal show" style={{ display: "block" }} tabIndex="-1" role="dialog">
        <div className="modal-dialog" role="document">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title">{isEdit ? "Edit shopping list" : "New shopping list"}</h5>
              <button type="button" className="btn-close" onClick={onClose} aria-label="Close" />
            </div>

            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                {err && <div className="alert alert-danger py-2">{err}</div>}

                <label className="form-label">Name *</label>
                <input
                  className="form-control mb-3"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Mercator - sobota"
                  autoFocus
                />

                <label className="form-label">Status</label>
                <input
                  className="form-control"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  list="mr-status-presets"
                  placeholder="active"
                />
                <datalist id="mr-status-presets">
                  {STATUS_PRESETS.map((s) => (
                    <option key={s} value={s} />
                  ))}
                </datalist>
                <div className="form-text">Recommended: active / archived / done.</div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-outline-secondary" onClick={onClose} disabled={saving}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? "Saving…" : "Save"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      <div className="modal-backdrop show" />
    </>
  );
}

import { useEffect, useState } from "react";

export default function RecipeIngredientModal({
  open,
  mode, // "create" | "edit"
  initialItem,
  onClose,
  onSubmit,
}) {
  const isEdit = mode === "edit";

  const [ingredientId, setIngredientId] = useState("");
  const [ingredientName, setIngredientName] = useState("");
  const [quantity, setQuantity] = useState("");
  const [unit, setUnit] = useState("");
  const [note, setNote] = useState("");

  const [err, setErr] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;

    setErr("");
    setSaving(false);

    if (isEdit && initialItem) {
      setIngredientId(initialItem.ingredient_id ?? "");
      setIngredientName(initialItem.ingredient_name ?? "");
      setQuantity(initialItem.quantity ?? "");
      setUnit(initialItem.unit ?? "");
      setNote(initialItem.note ?? "");
    } else {
      setIngredientId("");
      setIngredientName("");
      setQuantity("");
      setUnit("");
      setNote("");
    }
  }, [open, isEdit, initialItem]);

  if (!open) return null;

  async function handleSubmit(e) {
    e.preventDefault();
    setErr("");

    const q = quantity === "" ? null : Number(quantity);
    if (q == null || Number.isNaN(q)) return setErr("Quantity is required.");

    const payload = {
      quantity: q,
      unit: unit.trim() ? unit.trim() : null,
      note: note.trim() ? note.trim() : null,
    };

    if (!isEdit) {
      const idVal = ingredientId === "" ? null : Number(ingredientId);
      const nameVal = ingredientName.trim() ? ingredientName.trim() : null;

      if (!idVal && !nameVal) return setErr("Provide ingredientId or ingredientName.");
      payload.ingredientId = idVal;
      payload.ingredientName = idVal ? null : nameVal;
    }

    setSaving(true);
    try {
      await onSubmit(payload);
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
        <div className="modal-dialog modal-lg" role="document">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title">{isEdit ? "Edit ingredient" : "Add ingredient"}</h5>
              <button type="button" className="btn-close" onClick={onClose} aria-label="Close" />
            </div>

            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                {err && <div className="alert alert-danger py-2">{err}</div>}

                {!isEdit && (
                  <div className="row g-2 mb-3">
                    <div className="col-12 col-md-4">
                      <label className="form-label">ingredientId (optional)</label>
                      <input
                        className="form-control"
                        value={ingredientId}
                        onChange={(e) => setIngredientId(e.target.value)}
                        placeholder="e.g. 5"
                      />
                    </div>
                    <div className="col-12 col-md-8">
                      <label className="form-label">ingredientName (optional)</label>
                      <input
                        className="form-control"
                        value={ingredientName}
                        onChange={(e) => setIngredientName(e.target.value)}
                        placeholder="e.g. Moka"
                      />
                      <div className="form-text">Fill either ingredientId or ingredientName.</div>
                    </div>
                  </div>
                )}

                <div className="row g-2">
                  <div className="col-12 col-md-4">
                    <label className="form-label">Quantity *</label>
                    <input
                      className="form-control"
                      value={quantity}
                      onChange={(e) => setQuantity(e.target.value)}
                      placeholder="e.g. 300"
                    />
                  </div>

                  <div className="col-12 col-md-4">
                    <label className="form-label">Unit</label>
                    <input
                      className="form-control"
                      value={unit}
                      onChange={(e) => setUnit(e.target.value)}
                      placeholder="g / kg / ml / kos ..."
                    />
                  </div>

                  <div className="col-12 col-md-4">
                    <label className="form-label">Note</label>
                    <input
                      className="form-control"
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder="e.g. tip 500"
                    />
                  </div>
                </div>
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

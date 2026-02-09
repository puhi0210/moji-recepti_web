import { useEffect, useMemo, useState } from "react";

function toInputDate(value) {
  // backend: "YYYY-MM-DD" or null
  return value || "";
}

export default function InventoryItemModal({
  open,
  mode, // "create" | "edit"
  initialItem, // inventory item object when edit
  onClose,
  onSubmit, // async (payload) => void
}) {
  const isEdit = mode === "edit";

  const [ingredientId, setIngredientId] = useState("");
  const [customName, setCustomName] = useState("");
  const [quantity, setQuantity] = useState("");
  const [unit, setUnit] = useState("");
  const [location, setLocation] = useState("");
  const [expiresAt, setExpiresAt] = useState("");
  const [minQuantity, setMinQuantity] = useState("");

  const [err, setErr] = useState("");
  const [saving, setSaving] = useState(false);

  // Prefill on open/edit
  useEffect(() => {
    if (!open) return;

    if (isEdit && initialItem) {
      setIngredientId(initialItem.ingredient_id ?? "");
      setCustomName(initialItem.custom_name ?? "");
      setQuantity(initialItem.quantity ?? "");
      setUnit(initialItem.unit ?? "");
      setLocation(initialItem.location ?? "");
      setExpiresAt(toInputDate(initialItem.expires_at));
      setMinQuantity(initialItem.min_quantity ?? "");
    } else {
      setIngredientId("");
      setCustomName("");
      setQuantity("");
      setUnit("");
      setLocation("");
      setExpiresAt("");
      setMinQuantity("");
    }

    setErr("");
    setSaving(false);
  }, [open, isEdit, initialItem]);

  const title = useMemo(() => (isEdit ? "Edit inventory item" : "Add inventory item"), [isEdit]);

  function validate() {
    // Swagger: create requires quantity, unit, location AND ingredientId OR customName
    const hasIngredient = ingredientId !== "" && ingredientId !== null;
    const hasCustom = customName.trim().length > 0;

    if (!hasIngredient && !hasCustom) return "Provide ingredientId or customName.";
    if (quantity === "" || Number.isNaN(Number(quantity))) return "Quantity is required (number).";
    if (!unit.trim()) return "Unit is required.";
    if (!location.trim()) return "Location is required.";
    return "";
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const v = validate();
    if (v) {
      setErr(v);
      return;
    }

    setErr("");
    setSaving(true);

    try {
      const payload = {
        ingredientId: ingredientId === "" ? null : Number(ingredientId),
        customName: customName.trim() ? customName.trim() : null,
        quantity: Number(quantity),
        unit: unit.trim(),
        location: location.trim(),
        expiresAt: expiresAt ? expiresAt : null,
        minQuantity: minQuantity === "" ? null : Number(minQuantity),
      };

      // če je ingredientId podan, customName ignoriraj (da je čist)
      if (payload.ingredientId) payload.customName = null;

      await onSubmit(payload);
      onClose();
    } catch (e2) {
      setErr(e2?.response?.data?.error?.message || e2.message || "Failed");
    } finally {
      setSaving(false);
    }
  }

  if (!open) return null;

  return (
    <>
      <div className="modal show" style={{ display: "block" }} tabIndex="-1" role="dialog">
        <div className="modal-dialog modal-lg" role="document">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title">{title}</h5>
              <button type="button" className="btn-close" onClick={onClose} aria-label="Close" />
            </div>

            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                {err && <div className="alert alert-danger py-2">{err}</div>}

                <div className="row g-2">
                  <div className="col-12 col-md-4">
                    <label className="form-label">ingredientId (optional)</label>
                    <input
                      className="form-control"
                      placeholder="e.g. 5"
                      value={ingredientId}
                      onChange={(e) => setIngredientId(e.target.value)}
                    />
                    <div className="form-text">If set, customName is ignored.</div>
                  </div>

                  <div className="col-12 col-md-8">
                    <label className="form-label">customName (optional)</label>
                    <input
                      className="form-control"
                      placeholder="e.g. Bio jajca"
                      value={customName}
                      onChange={(e) => setCustomName(e.target.value)}
                    />
                  </div>

                  <div className="col-12 col-md-4">
                    <label className="form-label">quantity *</label>
                    <input
                      className="form-control"
                      value={quantity}
                      onChange={(e) => setQuantity(e.target.value)}
                    />
                  </div>

                  <div className="col-12 col-md-4">
                    <label className="form-label">unit *</label>
                    <input
                      className="form-control"
                      placeholder="g / kg / L / kos ..."
                      value={unit}
                      onChange={(e) => setUnit(e.target.value)}
                    />
                  </div>

                  <div className="col-12 col-md-4">
                    <label className="form-label">location *</label>
                    <input
                      className="form-control"
                      placeholder="fridge / pantry ..."
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                    />
                  </div>

                  <div className="col-12 col-md-6">
                    <label className="form-label">expiresAt (optional)</label>
                    <input
                      type="date"
                      className="form-control"
                      value={expiresAt}
                      onChange={(e) => setExpiresAt(e.target.value)}
                    />
                  </div>

                  <div className="col-12 col-md-6">
                    <label className="form-label">minQuantity (optional)</label>
                    <input
                      className="form-control"
                      placeholder="e.g. 0.5"
                      value={minQuantity}
                      onChange={(e) => setMinQuantity(e.target.value)}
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

      {/* backdrop */}
      <div className="modal-backdrop show" />
    </>
  );
}

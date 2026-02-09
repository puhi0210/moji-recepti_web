import { useEffect, useState } from "react";

export default function ShoppingListItemModal({
  open,
  mode, // "create" | "edit"
  initialItem, // ShoppingListItem (edit)
  onClose,
  onSubmit, // async (payload) => void
}) {
  const isEdit = mode === "edit";

  const [ingredientId, setIngredientId] = useState("");
  const [customName, setCustomName] = useState("");
  const [quantity, setQuantity] = useState("");
  const [unit, setUnit] = useState("");
  const [err, setErr] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;

    if (isEdit && initialItem) {
      setIngredientId(initialItem.ingredient_id ?? "");
      setCustomName(initialItem.custom_name ?? "");
      setQuantity(initialItem.quantity ?? "");
      setUnit(initialItem.unit ?? "");
    } else {
      setIngredientId("");
      setCustomName("");
      setQuantity("");
      setUnit("");
    }

    setErr("");
    setSaving(false);
  }, [open, isEdit, initialItem]);

  if (!open) return null;

  function validate() {
    const hasIngredient = ingredientId !== "" && ingredientId != null;
    const hasCustom = customName.trim().length > 0;
    if (!hasIngredient && !hasCustom) return "Provide ingredientId or customName.";
    return "";
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const v = validate();
    if (v) return setErr(v);

    setErr("");
    setSaving(true);

    try {
      const payload = {
        ingredientId: ingredientId === "" ? null : Number(ingredientId),
        customName: customName.trim() ? customName.trim() : null,
        quantity: quantity === "" ? null : Number(quantity),
        unit: unit.trim() ? unit.trim() : null,
      };

      // če je ingredientId podan, customName ignoriraj
      if (payload.ingredientId) payload.customName = null;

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
              <h5 className="modal-title">{isEdit ? "Edit item" : "Add item"}</h5>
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
                      placeholder="e.g. Papirnate brisače"
                      value={customName}
                      onChange={(e) => setCustomName(e.target.value)}
                    />
                  </div>

                  <div className="col-12 col-md-6">
                    <label className="form-label">quantity (optional)</label>
                    <input
                      className="form-control"
                      placeholder="e.g. 2"
                      value={quantity}
                      onChange={(e) => setQuantity(e.target.value)}
                    />
                  </div>

                  <div className="col-12 col-md-6">
                    <label className="form-label">unit (optional)</label>
                    <input
                      className="form-control"
                      placeholder="kg / g / L / kos ..."
                      value={unit}
                      onChange={(e) => setUnit(e.target.value)}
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


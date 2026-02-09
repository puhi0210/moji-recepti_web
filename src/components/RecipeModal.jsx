import { useEffect, useState } from "react";

export default function RecipeModal({
  open,
  mode, // "create" | "edit"
  initialRecipe, // null | recipe object from list (id,title,description,servings, etc.)
  onClose,
  onSubmit, // async (payload) => void
}) {
  const isEdit = mode === "edit";

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [instructions, setInstructions] = useState("");
  const [prepTimeMinutes, setPrepTimeMinutes] = useState("");
  const [cookTimeMinutes, setCookTimeMinutes] = useState("");
  const [servings, setServings] = useState("");
  const [isPublic, setIsPublic] = useState(false);

  const [err, setErr] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;

    setErr("");
    setSaving(false);

    if (isEdit && initialRecipe) {
      setTitle(initialRecipe.title ?? "");
      setDescription(initialRecipe.description ?? "");
      setInstructions(initialRecipe.instructions ?? "");
      setPrepTimeMinutes(initialRecipe.prepTimeMinutes ?? initialRecipe.prep_time_minutes ?? "");
      setCookTimeMinutes(initialRecipe.cookTimeMinutes ?? initialRecipe.cook_time_minutes ?? "");
      setServings(initialRecipe.servings ?? "");
      setIsPublic(Number(initialRecipe.isPublic ?? initialRecipe.is_public ?? 0) === 1);
    } else {
      setTitle("");
      setDescription("");
      setInstructions("");
      setPrepTimeMinutes("");
      setCookTimeMinutes("");
      setServings("");
      setIsPublic(false);
    }
  }, [open, isEdit, initialRecipe]);

  if (!open) return null;

  async function handleSubmit(e) {
    e.preventDefault();
    setErr("");

    const t = title.trim();
    if (!t) return setErr("Title is required.");

    const payload = {
      title: t,
      description: description.trim() ? description.trim() : null,
      instructions: instructions.trim() ? instructions.trim() : null,
      prepTimeMinutes: prepTimeMinutes === "" ? null : Number(prepTimeMinutes),
      cookTimeMinutes: cookTimeMinutes === "" ? null : Number(cookTimeMinutes),
      servings: servings === "" ? null : Number(servings),
      isPublic: isPublic ? 1 : 0,
    };

    // pri edit lahko pošlješ tudi vsa polja (backend ima partial update, to je OK)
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
              <h5 className="modal-title">{isEdit ? "Edit recipe" : "New recipe"}</h5>
              <button type="button" className="btn-close" onClick={onClose} aria-label="Close" />
            </div>

            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                {err && <div className="alert alert-danger py-2">{err}</div>}

                <div className="mb-3">
                  <label className="form-label">Title *</label>
                  <input className="form-control" value={title} onChange={(e) => setTitle(e.target.value)} autoFocus />
                </div>

                <div className="mb-3">
                  <label className="form-label">Description</label>
                  <input className="form-control" value={description} onChange={(e) => setDescription(e.target.value)} />
                </div>

                <div className="mb-3">
                  <label className="form-label">Instructions</label>
                  <textarea
                    className="form-control"
                    rows={5}
                    value={instructions}
                    onChange={(e) => setInstructions(e.target.value)}
                    placeholder="Zmešaj... Speci..."
                  />
                </div>

                <div className="row g-2">
                  <div className="col-12 col-md-4">
                    <label className="form-label">Prep (min)</label>
                    <input
                      className="form-control"
                      value={prepTimeMinutes}
                      onChange={(e) => setPrepTimeMinutes(e.target.value)}
                      placeholder="10"
                    />
                  </div>

                  <div className="col-12 col-md-4">
                    <label className="form-label">Cook (min)</label>
                    <input
                      className="form-control"
                      value={cookTimeMinutes}
                      onChange={(e) => setCookTimeMinutes(e.target.value)}
                      placeholder="10"
                    />
                  </div>

                  <div className="col-12 col-md-4">
                    <label className="form-label">Servings</label>
                    <input className="form-control" value={servings} onChange={(e) => setServings(e.target.value)} />
                  </div>
                </div>

                <div className="form-check mt-3">
                  <input
                    id="isPublic"
                    className="form-check-input"
                    type="checkbox"
                    checked={isPublic}
                    onChange={(e) => setIsPublic(e.target.checked)}
                  />
                  <label className="form-check-label" htmlFor="isPublic">
                    Public recipe
                  </label>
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

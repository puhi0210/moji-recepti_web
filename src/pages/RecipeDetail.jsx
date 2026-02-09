import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import { api } from "../api";
import ConfirmModal from "../components/ConfirmModal";
import RecipeIngredientModal from "../components/RecipeIngredientModal";

export default function RecipeDetail() {
  const { id } = useParams();
  const recipeId = Number(id);

  const [recipe, setRecipe] = useState(null);
  const [ingredients, setIngredients] = useState([]);

  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  // modals
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState("create"); // create/edit
  const [activeRi, setActiveRi] = useState(null);

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmBusy, setConfirmBusy] = useState(false);

  useEffect(() => {
    if (!Number.isFinite(recipeId) || recipeId <= 0) {
      setErr("Invalid recipe id.");
      return;
    }

    let cancelled = false;

    async function load() {
      setLoading(true);
      setErr("");
      try {
        const res = await api.get(`/recipes/${recipeId}`);

        const data = res.data?.data ?? null;
        const ing = Array.isArray(data?.ingredients) ? data.ingredients : []; 

        if (!cancelled) {
          setRecipe(data);
          setIngredients(ing);
        }
      } catch (e) {
        if (!cancelled) setErr(e?.response?.data?.error?.message || e.message || "Failed");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [recipeId, reloadKey]);

  async function createIngredient(payload) {
    // POST /recipes/:id/ingredients expects { ingredientId OR ingredientName, quantity, unit, note }
    await api.post(`/recipes/${recipeId}/ingredients`, payload);
    setReloadKey((k) => k + 1);
  }

  async function updateIngredient(riId, payload) {
    // PATCH /recipes/:id/ingredients/:riId expects { quantity, unit, note }
    await api.patch(`/recipes/${recipeId}/ingredients/${riId}`, payload);
    setReloadKey((k) => k + 1);
  }

  async function deleteIngredient(riId) {
    await api.delete(`/recipes/${recipeId}/ingredients/${riId}`);
    setReloadKey((k) => k + 1);
  }

  function formatLine(it) {
    const name = it.ingredientName || "(ingredient)";
    const qty = it.quantity != null ? `${it.quantity}` : "";
    const unit = it.unit || "";
    const q = `${qty} ${unit}`.trim();
    return q ? `${name} — ${q}` : name;
  }

  return (
    <div className="container py-4">
      <div className="d-flex align-items-center justify-content-between mb-3">
        <div>
          <div className="small text-muted">
            <Link to="/recipes" className="text-decoration-none">← Back</Link>
          </div>
          <h1 className="h4 m-0">{recipe?.title || `Recipe #${recipeId}`}</h1>
          {recipe?.description && <div className="text-muted small">{recipe.description}</div>}
        </div>

        <div className="d-flex gap-2">
          <button
            className="btn btn-outline-secondary btn-sm"
            onClick={() => setReloadKey((k) => k + 1)}
            disabled={loading}
          >
            Refresh
          </button>

          <button
            className="btn btn-primary btn-sm"
            onClick={() => {
              setModalMode("create");
              setActiveRi(null);
              setModalOpen(true);
            }}
          >
            Add ingredient
          </button>
        </div>
      </div>

      {err && <div className="alert alert-danger">{err}</div>}
      {loading && <div className="text-muted small mb-2">Loading…</div>}

    {/* Recipe details */}
    <div className="card mb-3">
    <div className="card-body">
        <div className="row g-3">
        <div className="col-12 col-md-6">
            <div className="text-muted small">Description</div>
            <div>{recipe?.description || <span className="text-muted">-</span>}</div>
        </div>

        <div className="col-6 col-md-2">
            <div className="text-muted small">Prep</div>
            <div>{recipe?.prep_time_minutes ?? <span className="text-muted">-</span>} {recipe?.prep_time_minutes != null ? "min" : ""}</div>
        </div>

        <div className="col-6 col-md-2">
            <div className="text-muted small">Cook</div>
            <div>{recipe?.cook_time_minutes ?? <span className="text-muted">-</span>} {recipe?.cook_time_minutes != null ? "min" : ""}</div>
        </div>

        <div className="col-6 col-md-2">
            <div className="text-muted small">Servings</div>
            <div>{recipe?.servings ?? <span className="text-muted">-</span>}</div>
        </div>

        <div className="col-12">
            <div className="text-muted small">Instructions</div>
            <pre className="mb-0" style={{ whiteSpace: "pre-wrap", fontFamily: "inherit" }}>
            {recipe?.instructions || "-"}
            </pre>
        </div>

        <div className="col-12">
            <span className={`badge ${Number(recipe?.is_public) === 1 ? "text-bg-success" : "text-bg-secondary"}`}>
            {Number(recipe?.is_public) === 1 ? "public" : "private"}
            </span>
        </div>
        </div>
    </div>
    </div>


      <div className="card">
        <div className="card-body">
          <h2 className="h6">Ingredients</h2>

          {!ingredients.length ? (
            <div className="text-muted">No ingredients yet</div>
          ) : (
            <div className="list-group">
              {ingredients.map((it) => {
                const riId = it.ingredientId; // RecipeIngredientItem.id = riId
                const note = it.note?.trim();

                return (
                  <div key={riId} className="list-group-item d-flex align-items-center justify-content-between">
                    <div>
                      <div>{formatLine(it)}</div>
                      {note && <div className="text-muted small">{note}</div>}
                    </div>

                    <div className="d-flex gap-2">
                      <button
                        className="btn btn-outline-secondary btn-sm"
                        onClick={() => {
                          setModalMode("edit");
                          setActiveRi(it);
                          setModalOpen(true);
                        }}
                      >
                        Edit
                      </button>

                      <button
                        className="btn btn-outline-danger btn-sm"
                        onClick={() => {
                          setActiveRi(it);
                          setConfirmOpen(true);
                        }}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <RecipeIngredientModal
        open={modalOpen}
        mode={modalMode}
        initialItem={activeRi}
        onClose={() => setModalOpen(false)}
        onSubmit={async (payload) => {
          setErr("");
          if (modalMode === "create") return createIngredient(payload);
          return updateIngredient(activeRi.id, payload);
        }}
      />

      <ConfirmModal
        open={confirmOpen}
        title="Delete ingredient"
        message={`Delete "${activeRi?.ingredient_name || "ingredient"}" from recipe?`}
        confirmText="Delete"
        busy={confirmBusy}
        onCancel={() => {
          if (!confirmBusy) setConfirmOpen(false);
        }}
        onConfirm={async () => {
          if (!activeRi?.id) return;
          setConfirmBusy(true);
          setErr("");
          try {
            await deleteIngredient(activeRi.id);
            setConfirmOpen(false);
          } catch (e) {
            setErr(e?.response?.data?.error?.message || e.message || "Failed");
          } finally {
            setConfirmBusy(false);
          }
        }}
      />
    </div>
  );
}

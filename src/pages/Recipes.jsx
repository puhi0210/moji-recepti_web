import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import { api } from "../api";
import ConfirmModal from "../components/ConfirmModal";
import RecipeModal from "../components/RecipeModal";

export default function Recipes() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize] = useState(20);

  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  // modal + confirm
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState("create"); // create/edit
  const [activeRecipe, setActiveRecipe] = useState(null);

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmBusy, setConfirmBusy] = useState(false);

  const params = useMemo(() => {
    return { search, page, pageSize };
  }, [search, page, pageSize]);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setErr("");
      setLoading(true);
      try {
        const res = await api.get("/recipes", { params });
        const data = res.data?.data;

        const safeItems = Array.isArray(data?.items) ? data.items : [];
        const safeTotal = typeof data?.total === "number" ? data.total : 0;

        if (!cancelled) {
          setItems(safeItems);
          setTotal(safeTotal);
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
  }, [params, reloadKey]);

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  async function createRecipe(payload) {
    await api.post("/recipes", payload);
    setReloadKey((k) => k + 1);
  }

  async function updateRecipe(id, payload) {
    await api.patch(`/recipes/${id}`, payload);
    setReloadKey((k) => k + 1);
  }

  async function deleteRecipe(id) {
    await api.delete(`/recipes/${id}`);
    setReloadKey((k) => k + 1);
  }

  return (
    <div className="container py-4">
      <div className="d-flex align-items-center justify-content-between mb-3">
        <h1 className="h4 m-0">Recipes</h1>

        <button
          className="btn btn-primary btn-sm"
          onClick={() => {
            setModalMode("create");
            setActiveRecipe(null);
            setModalOpen(true);
          }}
        >
          Add recipe
        </button>
      </div>

      <input
        className="form-control mb-3"
        placeholder="Search title/description..."
        value={search}
        onChange={(e) => {
          setSearch(e.target.value);
          setPage(1);
        }}
      />

      {err && <div className="alert alert-danger">{err}</div>}

      <div className="table-responsive">
        <table className="table table-sm table-striped align-middle">
          <thead>
            <tr>
              <th>Title</th>
              <th style={{ width: 110 }}>Servings</th>
              <th style={{ width: 200 }}>Updated</th>
              <th style={{ width: 220 }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map((r) => (
              <tr key={r.id}>
                <td>
                  <Link to={`/recipes/${r.id}`} className="text-decoration-none">
                    {r.title}
                  </Link>
                </td>
                <td>{r.servings ?? "-"}</td>
                <td className="text-muted small">{r.updated_at}</td>
                <td>
                  <div className="d-flex gap-2">
                    <button
                      className="btn btn-outline-secondary btn-sm"
                      onClick={async () => {
                        // Če list endpoint ne vrača vseh polj (instructions...), za edit potegni full recipe:
                        try {
                          const res = await api.get(`/recipes/${r.id}`);
                          const full = res.data?.data?.recipe || r;
                          setModalMode("edit");
                          setActiveRecipe(full);
                          setModalOpen(true);
                        } catch (e) {
                          setErr(e?.response?.data?.error?.message || e.message || "Failed to load recipe");
                        }
                      }}
                    >
                      Edit
                    </button>

                    <button
                      className="btn btn-outline-danger btn-sm"
                      onClick={() => {
                        setActiveRecipe(r);
                        setConfirmOpen(true);
                      }}
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}

            {!items.length && (
              <tr>
                <td colSpan={4} className="text-muted">
                  No results
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="d-flex gap-2 align-items-center">
        <button className="btn btn-outline-primary btn-sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
          Prev
        </button>
        <div className="small text-muted">
          Page {page} / {totalPages} (total {total})
        </div>
        <button
          className="btn btn-outline-primary btn-sm"
          disabled={page >= totalPages}
          onClick={() => setPage((p) => p + 1)}
        >
          Next
        </button>
        {loading && <span className="text-muted small">Loading…</span>}
      </div>

      <RecipeModal
        open={modalOpen}
        mode={modalMode}
        initialRecipe={activeRecipe}
        onClose={() => setModalOpen(false)}
        onSubmit={async (payload) => {
          setErr("");
          if (modalMode === "create") return createRecipe(payload);
          return updateRecipe(activeRecipe.id, payload);
        }}
      />

      <ConfirmModal
        open={confirmOpen}
        title="Delete recipe"
        message={`Delete "${activeRecipe?.title || "recipe"}"?`}
        confirmText="Delete"
        busy={confirmBusy}
        onCancel={() => {
          if (!confirmBusy) setConfirmOpen(false);
        }}
        onConfirm={async () => {
          if (!activeRecipe?.id) return;
          setConfirmBusy(true);
          setErr("");
          try {
            await deleteRecipe(activeRecipe.id);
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

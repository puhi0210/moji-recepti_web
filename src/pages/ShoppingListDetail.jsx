import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import { api } from "../api";
import ConfirmModal from "../components/ConfirmModal";
import ShoppingListItemModal from "../components/ShoppingListItemModal";

export default function ShoppingListDetail() {
  const { id } = useParams(); // listId
  const nav = useNavigate();
  const listId = Number(id);

  const [meta, setMeta] = useState(null);

  // items paging (če želiš, lahko kasneje dodamo infinite scroll; za začetek paging)
  const [page, setPage] = useState(1);
  const [pageSize] = useState(100);

  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);

  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  // modals
  const [itemModalOpen, setItemModalOpen] = useState(false);
  const [itemModalMode, setItemModalMode] = useState("create"); // create/edit
  const [activeItem, setActiveItem] = useState(null);

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmBusy, setConfirmBusy] = useState(false);

  const params = useMemo(() => ({ page, pageSize }), [page, pageSize]);

  useEffect(() => {
    if (!Number.isFinite(listId) || listId <= 0) {
      setErr("Invalid list id.");
      return;
    }

    let cancelled = false;

    async function load() {
      setLoading(true);
      setErr("");

      try {
        // metadata
        const metaRes = await api.get(`/shopping-lists/${listId}`);
        const m = metaRes.data?.data;

        // items
        const itemsRes = await api.get(`/shopping-lists/${listId}/items`, { params });
        const d = itemsRes.data?.data;

        const safeItems = Array.isArray(d?.items) ? d.items : [];
        const safeTotal = typeof d?.total === "number" ? d.total : 0;

        if (!cancelled) {
          setMeta(m);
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
  }, [listId, params, reloadKey]);

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  function itemLabel(it) {
    const name = it.ingredient_name || it.custom_name || "(unnamed)";
    const qty = it.quantity != null ? `${it.quantity}` : "";
    const unit = it.unit || "";
    const qtyPart = `${qty} ${unit}`.trim();
    return qtyPart ? `${name} — ${qtyPart}` : name;
  }

  async function toggleChecked(it) {
    // Optimistic UI
    const next = it.is_checked ? 0 : 1;

    setItems((prev) =>
      prev.map((x) => (x.id === it.id ? { ...x, is_checked: next } : x))
    );

    try {
      await api.patch(`/shopping-lists/${listId}/items/${it.id}`, { isChecked: next });
    } catch (e) {
      // rollback
      setItems((prev) =>
        prev.map((x) => (x.id === it.id ? { ...x, is_checked: it.is_checked } : x))
      );
      setErr(e?.response?.data?.error?.message || e.message || "Failed");
    }
  }

  async function createItem(payload) {
    await api.post(`/shopping-lists/${listId}/items`, payload);
    setReloadKey((k) => k + 1);
  }

  async function updateItem(itemId, payload) {
    // PATCH podpira ingredientId/customName/quantity/unit/isChecked/fromRecipeId
    await api.patch(`/shopping-lists/${listId}/items/${itemId}`, payload);
    setReloadKey((k) => k + 1);
  }

  async function deleteItem(itemId) {
    await api.delete(`/shopping-lists/${listId}/items/${itemId}`);
    setReloadKey((k) => k + 1);
  }

  async function clearChecked() {
    await api.post(`/shopping-lists/${listId}/items:clearChecked`);
    setReloadKey((k) => k + 1);
  }

  return (
    <div className="container py-4">
      <div className="d-flex align-items-center justify-content-between mb-3">
        <div>
          <div className="small text-muted">
            <Link to="/shopping-lists" className="text-decoration-none">← Back</Link>
          </div>
          <h1 className="h4 m-0">{meta?.name || `Shopping List #${listId}`}</h1>
          {meta?.status && <div className="text-muted small">Status: {meta.status}</div>}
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
            className="btn btn-outline-danger btn-sm"
            onClick={async () => {
              try {
                await clearChecked();
              } catch (e) {
                setErr(e?.response?.data?.error?.message || e.message || "Failed");
              }
            }}
            disabled={loading}
          >
            Clear checked
          </button>

          <button
            className="btn btn-primary btn-sm"
            onClick={() => {
              setItemModalMode("create");
              setActiveItem(null);
              setItemModalOpen(true);
            }}
          >
            Add item
          </button>
        </div>
      </div>

      {err && <div className="alert alert-danger">{err}</div>}
      {loading && <div className="text-muted small mb-2">Loading…</div>}

      <div className="card">
        <div className="card-body">
          {!items.length ? (
            <div className="text-muted">No items</div>
          ) : (
            <div className="list-group">
              {items.map((it) => {
                const checked = Number(it.is_checked) === 1;

                return (
                  <div key={it.id} className="list-group-item d-flex align-items-center justify-content-between">
                    <div className="form-check m-0">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleChecked(it)}
                        id={`item-${it.id}`}
                      />
                      <label
                        className={`form-check-label ${checked ? "text-decoration-line-through text-muted" : ""}`}
                        htmlFor={`item-${it.id}`}
                        style={{ cursor: "pointer" }}
                      >
                        {itemLabel(it)}
                      </label>
                    </div>

                    <div className="d-flex gap-2">
                      <button
                        className="btn btn-outline-secondary btn-sm"
                        onClick={() => {
                          setItemModalMode("edit");
                          setActiveItem(it);
                          setItemModalOpen(true);
                        }}
                      >
                        Edit
                      </button>
                      <button
                        className="btn btn-outline-danger btn-sm"
                        onClick={() => {
                          setActiveItem(it);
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

      <div className="d-flex gap-2 align-items-center mt-3">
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
      </div>

      <ShoppingListItemModal
        open={itemModalOpen}
        mode={itemModalMode}
        initialItem={activeItem}
        onClose={() => setItemModalOpen(false)}
        onSubmit={async (payload) => {
          setErr("");
          if (itemModalMode === "create") return createItem(payload);

          // edit: ne dovoli, da uporabnik pošlje hkrati ingredientId in customName
          return updateItem(activeItem.id, payload);
        }}
      />

      <ConfirmModal
        open={confirmOpen}
        title="Delete item"
        message={`Delete "${activeItem?.ingredient_name || activeItem?.custom_name || "item"}"?`}
        confirmText="Delete"
        busy={confirmBusy}
        onCancel={() => {
          if (!confirmBusy) setConfirmOpen(false);
        }}
        onConfirm={async () => {
          if (!activeItem?.id) return;
          setConfirmBusy(true);
          setErr("");
          try {
            await deleteItem(activeItem.id);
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

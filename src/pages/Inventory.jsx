import { useEffect, useMemo, useState } from "react";
import { api } from "../api";
import InventoryItemModal from "../components/InventoryItemModal";
import ConfirmModal from "../components/ConfirmModal";


function toIsoDateOrEmpty(value) {
  // value from <input type="date"> is already YYYY-MM-DD or ""
  return value || "";
}




export default function Inventory() {
  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("");
  const [lowStockOnly, setLowStockOnly] = useState(false);
  const [expiresBefore, setExpiresBefore] = useState(""); // YYYY-MM-DD
  const [page, setPage] = useState(1);
  const [pageSize] = useState(20);

  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState("create"); // "create" | "edit"
  const [activeItem, setActiveItem] = useState(null);

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmBusy, setConfirmBusy] = useState(false);

  const [reloadKey, setReloadKey] = useState(0);

  async function createItem(payload) {
  await api.post("/inventory/items", payload);
    setReloadKey((k) => k + 1);
    }

    async function updateItem(id, payload) {
    await api.patch(`/inventory/items/${id}`, payload);
    setReloadKey((k) => k + 1);
    }

    async function deleteItem(id) {
    await api.delete(`/inventory/items/${id}`);
    setReloadKey((k) => k + 1);
    }
    
  const params = useMemo(() => {
    const p = { page, pageSize };

    if (search.trim()) p.search = search.trim();
    if (location.trim()) p.location = location.trim();
    if (lowStockOnly) p.lowStockOnly = true;
    if (expiresBefore) p.expiresBefore = toIsoDateOrEmpty(expiresBefore);

    return p;
  }, [search, location, lowStockOnly, expiresBefore, page, pageSize]);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setErr("");
      try {
        const res = await api.get("/inventory/items", { params });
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

  function resetAndSearch() {
    setPage(1);
  }

  return (
    <div className="container py-4">
      <div className="d-flex align-items-center justify-content-between mb-3">
        <h1 className="h4 m-0">Inventory</h1>
        <button
            className="btn btn-primary btn-sm"
            onClick={() => {
            setModalMode("create");
            setActiveItem(null);
            setModalOpen(true);
            }}
        >
            Add item
        </button>
        </div>


      <div className="card mb-3">
        <div className="card-body">
          <div className="row g-2 align-items-end">
            <div className="col-12 col-md-4">
              <label className="form-label">Search</label>
              <input
                className="form-control"
                placeholder="ingredient/custom name..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") resetAndSearch();
                }}
              />
            </div>

            <div className="col-12 col-md-3">
              <label className="form-label">Location</label>
              <input
                className="form-control"
                placeholder="fridge / pantry ..."
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") resetAndSearch();
                }}
              />
            </div>

            <div className="col-12 col-md-3">
              <label className="form-label">Expires before</label>
              <input
                type="date"
                className="form-control"
                value={expiresBefore}
                onChange={(e) => {
                  setExpiresBefore(e.target.value);
                  setPage(1);
                }}
              />
            </div>

            <div className="col-12 col-md-2">
              <div className="form-check">
                <input
                  id="lowStockOnly"
                  className="form-check-input"
                  type="checkbox"
                  checked={lowStockOnly}
                  onChange={(e) => {
                    setLowStockOnly(e.target.checked);
                    setPage(1);
                  }}
                />
                <label className="form-check-label" htmlFor="lowStockOnly">
                  Low stock only
                </label>
              </div>
            </div>

            <div className="col-12 d-flex gap-2 mt-2">
              <button
                className="btn btn-primary btn-sm"
                onClick={() => {
                  setPage(1);
                }}
              >
                Apply
              </button>
              <button
                className="btn btn-outline-secondary btn-sm"
                onClick={() => {
                  setSearch("");
                  setLocation("");
                  setExpiresBefore("");
                  setLowStockOnly(false);
                  setPage(1);
                }}
              >
                Clear
              </button>
              {loading && <span className="text-muted small align-self-center">Loading…</span>}
            </div>
          </div>
        </div>
      </div>

      {err && <div className="alert alert-danger">{err}</div>}

      <div className="table-responsive">
        <table className="table table-sm table-striped align-middle">
          <thead>
            <tr>
              <th>Name</th>
              <th style={{ width: 140 }}>Qty</th>
              <th style={{ width: 140 }}>Location</th>
              <th style={{ width: 140 }}>Expires</th>
              <th style={{ width: 140 }}>Min</th>
              <th style={{ width: 160 }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map((it) => {
              const name = it.ingredient_name || it.custom_name || "(unnamed)";
              const qty = `${it.quantity ?? ""} ${it.unit ?? ""}`.trim();
              const expires = it.expires_at ?? "-";
              const min = it.min_quantity ?? "-";
              const isLow = it.min_quantity != null && it.quantity != null && Number(it.quantity) <= Number(it.min_quantity);

              return (
                <tr key={it.id}>
                  <td>
                    <div className="d-flex align-items-center gap-2">
                      <span>{name}</span>
                      {isLow && <span className="badge text-bg-warning">low</span>}
                    </div>
                  </td>
                  <td>{qty || "-"}</td>
                  <td className="text-muted">{it.location || "-"}</td>
                  <td className="text-muted">{expires}</td>
                  <td className="text-muted">{min}</td>
                <td>
                    <div className="d-flex gap-2">
                        <button
                        className="btn btn-outline-secondary btn-sm"
                        onClick={() => {
                            setModalMode("edit");
                            setActiveItem(it);
                            setModalOpen(true);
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
                    </td>

                </tr>

              );
            })}

            {!items.length && (
              <tr>
                <td colSpan={6} className="text-muted">
                  No items
                </td>
              </tr>
            )}
          </tbody>
        </table>

        <InventoryItemModal
            open={modalOpen}
            mode={modalMode}
            initialItem={activeItem}
            onClose={() => setModalOpen(false)}
            onSubmit={async (payload) => {
                if (modalMode === "create") return createItem(payload);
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
                try {
                await deleteItem(activeItem.id);
                setConfirmOpen(false);
                } finally {
                setConfirmBusy(false);
                }
            }}
            />

      </div>

      <div className="d-flex gap-2 align-items-center">
        <button className="btn btn-outline-primary btn-sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
          Prev
        </button>
        <div className="small text-muted">
          Page {page} / {totalPages} (total {total})
        </div>
        <button className="btn btn-outline-primary btn-sm" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>
          Next
        </button>
      </div>
    </div>
  );
}

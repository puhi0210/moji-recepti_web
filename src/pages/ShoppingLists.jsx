import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import { api } from "../api";
import ConfirmModal from "../components/ConfirmModal";
import ShoppingListModal from "../components/ShoppingListModal";

export default function ShoppingLists() {
  // filters
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");

  // paging
  const [page, setPage] = useState(1);
  const [pageSize] = useState(20);

  // data
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);

  // ui
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  // modals
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmBusy, setConfirmBusy] = useState(false);

  const params = useMemo(() => {
    const p = { page, pageSize };
    if (search.trim()) p.search = search.trim();
    if (status.trim()) p.status = status.trim();
    return p;
  }, [search, status, page, pageSize]);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setErr("");
      try {
        const res = await api.get("/shopping-lists", { params });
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

  async function createList(payload) {
    await api.post("/shopping-lists", payload);
    setReloadKey((k) => k + 1);
  }

  async function updateList(id, payload) {
    await api.patch(`/shopping-lists/${id}`, payload);
    setReloadKey((k) => k + 1);
  }

  async function deleteList(id) {
    await api.delete(`/shopping-lists/${id}`);
    setReloadKey((k) => k + 1);
  }

  return (
    <div className="container py-4">
      <div className="d-flex align-items-center justify-content-between mb-3">
        <h1 className="h4 m-0">Shopping Lists</h1>
        <button
          className="btn btn-primary btn-sm"
          onClick={() => {
            setEditing(null);
            setModalOpen(true);
          }}
        >
          Add list
        </button>
      </div>

      <div className="card mb-3">
        <div className="card-body">
          <div className="row g-2 align-items-end">
            <div className="col-12 col-md-6">
              <label className="form-label">Search</label>
              <input
                className="form-control"
                placeholder="name..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") setReloadKey((k) => k + 1);
                }}
              />
            </div>

            <div className="col-12 col-md-3">
              <label className="form-label">Status</label>
              <input
                className="form-control"
                placeholder="active / archived / done"
                value={status}
                onChange={(e) => {
                  setStatus(e.target.value);
                  setPage(1);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") setReloadKey((k) => k + 1);
                }}
              />
            </div>

            <div className="col-12 col-md-3 d-flex gap-2">
              <button className="btn btn-primary btn-sm" onClick={() => setReloadKey((k) => k + 1)}>
                Apply
              </button>
              <button
                className="btn btn-outline-secondary btn-sm"
                onClick={() => {
                  setSearch("");
                  setStatus("");
                  setPage(1);
                  setReloadKey((k) => k + 1);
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
              <th style={{ width: 140 }}>Status</th>
              <th style={{ width: 220 }}>Updated</th>
              <th style={{ width: 210 }}>Actions</th>
            </tr>
          </thead>

          <tbody>
            {items.map((l) => (
              <tr key={l.id}>
                <td>
                  <Link to={`/shopping-lists/${l.id}`} className="text-decoration-none">
                    {l.name}
                  </Link>
                </td>
                <td className="text-muted">{l.status}</td>
                <td className="text-muted small">{l.updated_at}</td>
                <td>
                  <div className="d-flex gap-2">
                    <button
                      className="btn btn-outline-secondary btn-sm"
                      onClick={() => {
                        setEditing(l);
                        setModalOpen(true);
                      }}
                    >
                      Edit
                    </button>
                    <button
                      className="btn btn-outline-danger btn-sm"
                      onClick={() => {
                        setEditing(l);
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
                  No lists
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
      </div>

      {/* Create/Edit modal */}
      <ShoppingListModal
        open={modalOpen}
        initial={editing}
        onClose={() => setModalOpen(false)}
        onSubmit={async (payload) => {
          setErr("");
          try {
            if (editing) await updateList(editing.id, payload);
            else await createList(payload);
          } catch (e) {
            setErr(e?.response?.data?.error?.message || e.message || "Failed");
            throw e;
          }
        }}
      />

      {/* Delete confirm */}
      <ConfirmModal
        open={confirmOpen}
        title="Delete list"
        message={`Delete "${editing?.name || "list"}"? (also deletes items)`}
        confirmText="Delete"
        busy={confirmBusy}
        onCancel={() => {
          if (!confirmBusy) setConfirmOpen(false);
        }}
        onConfirm={async () => {
          if (!editing?.id) return;
          setConfirmBusy(true);
          setErr("");
          try {
            await deleteList(editing.id);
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

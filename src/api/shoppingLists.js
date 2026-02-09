import { api } from "../api";

export async function fetchShoppingLists({ page, pageSize, search, status }) {
  const params = { page, pageSize };
  if (search?.trim()) params.search = search.trim();
  if (status?.trim()) params.status = status.trim();

  const res = await api.get("/shopping-lists", { params });
  const data = res.data?.data;

  return {
    items: Array.isArray(data?.items) ? data.items : [],
    total: typeof data?.total === "number" ? data.total : 0,
    page: typeof data?.page === "number" ? data.page : page,
    pageSize: typeof data?.pageSize === "number" ? data.pageSize : pageSize,
  };
}

export async function createShoppingList(payload) {
  const res = await api.post("/shopping-lists", payload);
  return res.data?.data; // { id }
}

export async function updateShoppingList(id, payload) {
  const res = await api.patch(`/shopping-lists/${id}`, payload);
  return res.data?.data; // { updated: true }
}

export async function deleteShoppingList(id) {
  await api.delete(`/shopping-lists/${id}`);
}

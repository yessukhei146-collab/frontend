// lib/api.js
const rawUrl = (process.env.NEXT_PUBLIC_API_URL || "").trim();

const API_URL = (
  rawUrl ||
  (process.env.NODE_ENV === "production" ? "" : "http://localhost:4000")
).replace(/\/+$/, "");

async function request(path, { method = "GET", body, token } = {}) {
  if (!API_URL) {
    throw new Error(
      "NEXT_PUBLIC_API_URL is not set. Add it in Vercel (frontend project) and redeploy.",
    );
  }

  const headers = {};
  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let res;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      cache: "no-store",
    });
  } catch (err) {
    throw new Error(`Cannot reach ${API_URL}${path} (${err.message})`);
  }

  if (!res.ok) {
    throw new Error(`Request failed (${res.status}) for ${method} ${path}`);
  }

  if (res.status === 204) return null;
  const text = await res.text();
  return text ? JSON.parse(text) : null;
}

export const getSeries = (token) => request("/series", { token });
export const createSeries = (data, token) =>
  request("/series", { method: "POST", body: data, token });
export const updateSeries = (id, data, token) =>
  request(`/series/${id}`, { method: "PUT", body: data, token });
export const deleteSeries = (id, token) =>
  request(`/series/${id}`, { method: "DELETE", token });
export const getProfile = (token) => request("/profile", { token });

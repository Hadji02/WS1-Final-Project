// Online: the Vercel API URL. Locally: falls back to your laptop's Express.
const API = (import.meta.env.VITE_API_URL || "http://localhost:3000") + "/api";

export async function fetchDocumentRequests(params = {}) {
  const queryString = new URLSearchParams(params).toString();
  const url = queryString ? `${API}/document_requests?${queryString}` : `${API}/document_requests`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Failed to fetch document requests");
  return res.json();
}

export async function fetchDocumentRequest(id) {
  const res = await fetch(`${API}/document_requests/${id}`);
  if (!res.ok) throw new Error("Failed to fetch document request");
  return res.json();
}

export async function createDocumentRequest(data) {
  const res = await fetch(`${API}/document_requests`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const error = await res.json();
    throw error;
  }
  return res.json();
}

export async function updateDocumentRequest(id, data) {
  const res = await fetch(`${API}/document_requests/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const error = await res.json();
    throw error;
  }
  return res.json();
}

export async function deleteDocumentRequest(id) {
  const res = await fetch(`${API}/document_requests/${id}`, {
    method: "DELETE",
  });
  if (!res.ok) throw new Error("Failed to delete document request");
}

export async function fetchResidents() {
  const res = await fetch(`${API}/residents`);
  if (!res.ok) throw new Error("Failed to fetch residents");
  return res.json();
}

export async function fetchDocumentTypes() {
  const res = await fetch(`${API}/document_types`);
  if (!res.ok) throw new Error("Failed to fetch document types");
  return res.json();
}

export async function fetchOfficials() {
  const res = await fetch(`${API}/officials`);
  if (!res.ok) throw new Error("Failed to fetch officials");
  return res.json();
}

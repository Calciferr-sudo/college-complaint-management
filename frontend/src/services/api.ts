import type { Complaint, ComplaintInput } from "../types/complaint";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: { "Content-Type": "application/json", ...options.headers }
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || "Something went wrong");
  return data as T;
}

export const complaintApi = {
  getAll: (params: URLSearchParams) => request<Complaint[]>(`/complaints?${params.toString()}`),
  create: (input: ComplaintInput) => request<Complaint>("/complaints", {
    method: "POST", body: JSON.stringify(input)
  }),
  update: (id: string, input: ComplaintInput) => request<Complaint>(`/complaints/${id}`, {
    method: "PUT", body: JSON.stringify(input)
  }),
  remove: (id: string) => request<{ message: string }>(`/complaints/${id}`, { method: "DELETE" })
};

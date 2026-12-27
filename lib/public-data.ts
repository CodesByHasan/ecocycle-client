import type { Area, Category } from "./api-types";

const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api/v1").replace(/\/+$/, "");

export interface PublicList<T> {
  data: T[];
  error: boolean;
}

/** Server-side fetch of public API data, cached for a minute. A failure never breaks the page. */
async function load<T>(path: string): Promise<PublicList<T>> {
  try {
    const response = await fetch(`${API_BASE_URL}${path}`, { next: { revalidate: 60 } });
    if (!response.ok) return { data: [], error: true };
    const body = (await response.json().catch(() => null)) as { data?: unknown } | null;
    return { data: Array.isArray(body?.data) ? (body.data as T[]) : [], error: false };
  } catch {
    return { data: [], error: true };
  }
}

export const loadCategories = () => load<Category>("/categories");
export const loadAreas = () => load<Area>("/areas");

import { apiGet } from "@/lib/api";
import type { LanguageCode } from "@/types/api";

type ListResponse<T> = T[] | { results: T[] };

export async function loadPublicList<T>(
  path: string,
  lang: LanguageCode,
): Promise<{ items: T[]; failed: boolean }> {
  try {
    const response = await apiGet<ListResponse<T>>(path, lang);
    return {
      items: Array.isArray(response) ? response : response.results,
      failed: false,
    };
  } catch {
    return { items: [], failed: true };
  }
}
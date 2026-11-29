export const API_URL = 'https://openlibrary.org';

const COVERS_URL = 'https://covers.openlibrary.org';

export function shortId(key: string): string {
  return key.split('/').pop() ?? key;
}

export function coverUrl(id: number | undefined | null, size: 'M' | 'L' = 'M'): string | null {
  return id && id > 0 ? `${COVERS_URL}/b/id/${id}-${size}.jpg` : null;
}

export function authorPhotoUrl(id: number | undefined | null): string | null {
  return id && id > 0 ? `${COVERS_URL}/a/id/${id}-M.jpg` : null;
}

export function textValue(text: string | { value: string } | undefined): string | null {
  if (!text) return null;
  return typeof text === 'string' ? text : text.value;
}

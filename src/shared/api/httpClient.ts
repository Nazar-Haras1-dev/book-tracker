export class HttpError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
  }
}

const TIMEOUT_MS = 20_000;

function describeStatus(status: number): string {
  if (status === 404) return 'Запитаний ресурс не знайдено.';
  if (status === 429) return 'Забагато запитів. Зачекайте трохи й спробуйте ще раз.';
  if (status >= 500) return 'Сервер тимчасово недоступний.';
  return `Запит завершився з помилкою (${status}).`;
}

export async function getJson(url: string, signal?: AbortSignal): Promise<unknown> {
  const timeout = AbortSignal.timeout(TIMEOUT_MS);
  let response: Response;

  try {
    response = await fetch(url, {
      signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
      headers: { Accept: 'application/json' },
    });
  } catch (error) {
    if (signal?.aborted) throw error;
    if (timeout.aborted) throw new HttpError(0, 'Сервер відповідає занадто довго.');
    throw new HttpError(0, 'Немає зʼєднання із сервером. Перевірте інтернет.');
  }

  if (!response.ok) throw new HttpError(response.status, describeStatus(response.status));

  return response.json();
}

function abortError(): Error {
  const error = new Error('취소된 요청입니다.');
  error.name = 'AbortError';
  return error;
}

// Also bounds native adapters that cannot abort their underlying OS operation.
export async function withDeadline<T>(task: (signal: AbortSignal) => Promise<T>, signal?: AbortSignal, timeoutMs = 12000): Promise<T> {
  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  let cancel = () => {};
  const stopped = new Promise<never>((_, reject) => {
    cancel = () => { reject(abortError()); controller.abort(); };
    if (signal?.aborted) { cancel(); return; }
    signal?.addEventListener('abort', cancel, { once: true });
    timer = setTimeout(() => { reject(new Error('응답이 늦어지고 있어요. 잠시 후 다시 시도해 주세요.')); controller.abort(); }, timeoutMs);
  });
  try {
    return await Promise.race([stopped, controller.signal.aborted ? Promise.reject(abortError()) : task(controller.signal)]);
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', cancel);
  }
}

const STORAGE_KEY = 'truelens_results';
const MAX_LOCAL_RECORDS = 15;

function compactForStorage(result) {
  if (!result || !Array.isArray(result.frames) || result.frames.length === 0) {
    return result;
  }
  return {
    ...result,
    frames: result.frames.map(({ preview: _preview, ...rest }) => rest),
  };
}

export function saveResult(result) {
  if (!result?.id) return;
  try {
    const stored = getAllResults();
    stored[result.id] = result;
    const keys = Object.keys(stored);
    if (keys.length > MAX_LOCAL_RECORDS) {
      for (const oldKey of keys.slice(0, keys.length - MAX_LOCAL_RECORDS)) {
        delete stored[oldKey];
      }
    }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(stored));
    } catch {
      stored[result.id] = compactForStorage(result);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(stored));
    }
  } catch { /* storage full or unavailable */ }
}

export function getResult(id) {
  try {
    const stored = getAllResults();
    return stored[id] || null;
  } catch {
    return null;
  }
}

export function getAllResults() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
  } catch {
    return {};
  }
}

export function clearResults() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch { /* ignore */ }
}

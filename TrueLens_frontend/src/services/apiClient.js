const API_BASE = (import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000').replace(/\/+$/, '');

async function request(path, options = {}) {
  const url = `${API_BASE}${path}`;
  let res;
  try {
    res = await fetch(url, options);
  } catch (netErr) {
    throw new Error('Analysis service unreachable. Please ensure the backend is running.');
  }

  if (!res.ok) {
    let detail = `Request failed (${res.status})`;
    try {
      const body = await res.json();
      if (body && body.detail) {
        detail = body.detail;
      }
    } catch {
      /* ignore JSON parse error */
    }
    const err = new Error(detail);
    err.status = res.status;
    throw err;
  }

  return res.json();
}

export async function checkHealth() {
  return request('/api/health');
}

export async function analyzeMedia(file) {
  const isVideo = (file.type && file.type.startsWith('video/')) || /\.(mp4|mov|avi|webm|mkv)$/i.test(file.name || '');
  const endpoint = isVideo ? '/api/analyze/video' : '/api/analyze/image';
  const formData = new FormData();
  formData.append('file', file);
  try {
    return await request(endpoint, {
      method: 'POST',
      body: formData,
    });
  } catch (err) {
    if (err.status === 404) {
      const retryData = new FormData();
      retryData.append('file', file);
      return await request('/api/analyze/upload', {
        method: 'POST',
        body: retryData,
      });
    }
    throw err;
  }
}

export async function analyzeImage(file) {
  return analyzeMedia(file);
}

export async function analyzeVideo(file) {
  return analyzeMedia(file);
}

export async function analyzeUrl(url) {
  return request('/api/analyze/url', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url }),
  });
}

export async function getHistory() {
  return request('/api/history');
}

export async function getHistoryItem(id) {
  return request(`/api/history/${encodeURIComponent(id)}`);
}

const STORAGE_KEY = 'tetrisBattleMerge_best';

export function loadBestScore() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return 0;
    const data = JSON.parse(raw);
    return data.solo ?? 0;
  } catch {
    return 0;
  }
}

export function saveBestScore(score) {
  const current = loadBestScore();
  if (score <= current) return current;

  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({
      solo: score,
      updatedAt: new Date().toISOString(),
    })
  );
  return score;
}

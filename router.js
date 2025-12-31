(async () => {
  const KEYS = ['trackerName','trackerTask','trackerDays','trackerStartDate','trackerStatus'];
  try {
    let data = {};
    if (chrome?.storage?.local) {
      data = await chrome.storage.local.get(KEYS);
    }
    // Fallback to localStorage if any missing
    for (const k of KEYS) {
      if (data[k] == null) {
        const v = localStorage.getItem(k);
        if (v != null) {
          try { data[k] = JSON.parse(v); } catch { data[k] = v; }
        }
      }
    }
    const hasJourney = !!(data.trackerName && data.trackerTask && data.trackerDays && data.trackerStartDate);

    // Mirror to localStorage so tracker.js has immediate access
    if (hasJourney) {
      for (const k of KEYS) {
        if (data[k] != null) {
          localStorage.setItem(k, typeof data[k] === 'string' ? data[k] : JSON.stringify(data[k]));
        }
      }
    }

    // Use replace() so login isn't in history when redirected
    location.replace(hasJourney ? 'tracker.html' : 'login.html');
  } catch (e) {
    // On any error, go to login
    location.replace('login.html');
  }
})();

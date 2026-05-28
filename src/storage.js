const STORAGE_PREFIX = "learningTools:";

const Storage = {
  get(key, fallback = null) {
    try {
      const raw = localStorage.getItem(STORAGE_PREFIX + key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch (error) {
      console.warn("Storage get failed", key, error);
      return fallback;
    }
  },

  set(key, value) {
    try {
      localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value));
      return true;
    } catch (error) {
      console.warn("Storage set failed", key, error);
      return false;
    }
  },

  remove(key) {
    localStorage.removeItem(STORAGE_PREFIX + key);
  },

  clear() {
    Object.keys(localStorage)
      .filter((key) => key.startsWith(STORAGE_PREFIX))
      .forEach((key) => localStorage.removeItem(key));
  },
};

const defaultSettings = {
  userName: "Pelajar Hebat",
  theme: "light",
  fontSize: "normal",
  animations: true,
  sidebarCollapsed: false,
};

const defaultLearningState = {
  progress: {},
  quizHistory: [],
  activityHistory: [],
  badges: [],
  videoProgress: {},
  notes: {},
  totalStudyMinutes: 0,
  streak: 1,
  lastStudyDate: null,
  startedAt: new Date().toISOString(),
};

const Store = {
  settings() {
    return { ...defaultSettings, ...Storage.get("settings", {}) };
  },

  saveSettings(settings) {
    const merged = { ...this.settings(), ...settings };
    Storage.set("settings", merged);
    return merged;
  },

  state() {
    return { ...defaultLearningState, ...Storage.get("learningState", {}) };
  },

  saveState(state) {
    Storage.set("learningState", { ...this.state(), ...state });
  },

  getProgress(materialId) {
    return this.state().progress[materialId] || {
      percent: 0,
      completed: false,
      infographicViewed: 0,
      videoWatched: 0,
      quizBestScore: 0,
      updatedAt: null,
    };
  },

  updateProgress(materialId, patch) {
    const state = this.state();
    const current = this.getProgress(materialId);
    state.progress[materialId] = {
      ...current,
      ...patch,
      updatedAt: new Date().toISOString(),
    };
    this.saveState(state);
    return state.progress[materialId];
  },

  addActivity(activity) {
    const state = this.state();
    const entry = {
      id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
      date: new Date().toISOString(),
      duration: activity.duration || 5,
      score: activity.score ?? "",
      status: activity.status || "tersimpan",
      notes: activity.notes || "",
      ...activity,
    };
    state.activityHistory = [entry, ...state.activityHistory].slice(0, 150);
    state.totalStudyMinutes = Math.max(0, (state.totalStudyMinutes || 0) + Number(entry.duration || 0));
    state.lastStudyDate = entry.date;
    state.streak = calculateStreak(state.activityHistory);
    this.saveState(state);
    return entry;
  },

  addQuizResult(result) {
    const state = this.state();
    const entry = {
      id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
      date: new Date().toISOString(),
      ...result,
    };
    state.quizHistory = [entry, ...state.quizHistory].slice(0, 100);
    this.saveState(state);
    this.addActivity({
      materialId: result.materialId,
      materialTitle: result.materialTitle,
      type: "Kuis",
      score: result.score,
      duration: result.duration || 8,
      status: result.score >= 70 ? "selesai" : "perlu ulang",
      notes: `${result.correct}/${result.total} benar`,
    });
    return entry;
  },

  addBadge(badgeId) {
    const state = this.state();
    if (!state.badges.includes(badgeId)) {
      state.badges = [badgeId, ...state.badges];
      this.saveState(state);
      return true;
    }
    return false;
  },

  saveNote(materialId, note) {
    const state = this.state();
    state.notes[materialId] = {
      body: note,
      updatedAt: new Date().toISOString(),
    };
    this.saveState(state);
  },

  exportLocalData() {
    return {
      settings: this.settings(),
      learningState: this.state(),
      exportedAt: new Date().toISOString(),
    };
  },

  importLocalData(payload) {
    if (payload.settings) Storage.set("settings", payload.settings);
    if (payload.learningState) Storage.set("learningState", payload.learningState);
  },

  resetProgress() {
    const state = this.state();
    state.progress = {};
    state.quizHistory = [];
    state.badges = [];
    state.videoProgress = {};
    state.totalStudyMinutes = 0;
    this.saveState(state);
  },

  resetHistory() {
    const state = this.state();
    state.activityHistory = [];
    this.saveState(state);
  },
};

function calculateStreak(history) {
  if (!history || !history.length) return 0;
  const uniqueDays = [...new Set(history.map((item) => item.date.slice(0, 10)))].sort().reverse();
  let streak = 0;
  const today = new Date();
  for (let i = 0; i < uniqueDays.length; i += 1) {
    const expected = new Date(today);
    expected.setDate(today.getDate() - i);
    if (uniqueDays[i] === expected.toISOString().slice(0, 10)) streak += 1;
    else if (i === 0 && uniqueDays[i] !== expected.toISOString().slice(0, 10)) continue;
    else break;
  }
  return Math.max(1, streak);
}

// Utility to get initial state from localStorage
export const getInitialData = (key, defaultValue) => {
  try {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : defaultValue;
  } catch (error) {
    console.error("Error loading data from localStorage:", error);
    return defaultValue;
  }
};

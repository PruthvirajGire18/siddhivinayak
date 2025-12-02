// Replaced alert() with a simple custom message display utility
export const showMessage = (message, type = "success") => {
  const container = document.getElementById("message-container");
  if (!container) return console.warn("Message container not found.");

  const element = document.createElement("div");
  element.className = `fixed top-3 right-3 z-50 p-2.5 rounded-lg shadow-xl text-white font-semibold text-xs transition-opacity duration-300 ${
    type === "success" ? "bg-green-600" : "bg-red-600"
  }`;
  element.textContent = message;

  container.appendChild(element);

  setTimeout(() => {
    element.style.opacity = "0";
    setTimeout(() => container.removeChild(element), 300);
  }, 3000);
};

import { evaluateExpression, formatResult } from "./calculator.js";

const STORAGE_KEYS = {
  history: "aster-calculator-history",
  theme: "aster-calculator-theme",
  precision: "aster-calculator-precision"
};

const elements = {
  expression: document.querySelector("#expression-display"),
  result: document.querySelector("#result-display"),
  status: document.querySelector("#screen-status"),
  memory: document.querySelector("#memory-indicator"),
  history: document.querySelector("#history-list"),
  scientificPad: document.querySelector("#scientific-pad"),
  angleToggle: document.querySelector("#angle-toggle"),
  precision: document.querySelector("#precision-select"),
  toast: document.querySelector("#toast")
};

const state = {
  expression: "",
  result: 0,
  hasResult: false,
  justCalculated: false,
  angleMode: "DEG",
  mode: "standard",
  memory: null,
  history: readStoredHistory(),
  precision: Number(localStorage.getItem(STORAGE_KEYS.precision) || 10),
  toastTimer: null
};

function readStoredHistory() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEYS.history) || "[]");
    return Array.isArray(saved) ? saved.slice(0, 30) : [];
  } catch {
    return [];
  }
}

function getPreview() {
  if (!state.expression.trim()) return { value: 0, valid: true };
  try {
    return { value: evaluateExpression(state.expression, state.angleMode), valid: true };
  } catch {
    return { value: null, valid: false };
  }
}

function showToast(message) {
  elements.toast.textContent = message;
  elements.toast.classList.add("visible");
  window.clearTimeout(state.toastTimer);
  state.toastTimer = window.setTimeout(() => elements.toast.classList.remove("visible"), 1900);
}

function render() {
  const preview = getPreview();
  elements.expression.textContent = state.expression || "Let's calculate something";
  elements.expression.title = state.expression;
  elements.result.classList.remove("is-error");

  if (state.justCalculated && state.hasResult) {
    elements.result.textContent = formatResult(state.result, state.precision);
    elements.status.textContent = "COMPLETE";
  } else if (preview.valid && state.expression) {
    elements.result.textContent = formatResult(preview.value, state.precision);
    elements.status.textContent = "LIVE";
  } else if (state.expression) {
    elements.result.textContent = "…";
    elements.status.textContent = "INPUT";
  } else {
    elements.result.textContent = "0";
    elements.status.textContent = "READY";
  }

  elements.memory.textContent = state.memory === null ? "M  —" : `M  ${formatResult(state.memory, state.precision)}`;
  elements.angleToggle.textContent = state.angleMode;
  elements.precision.value = String(state.precision);
}

function insert(value) {
  const beginsNewValue = /^[\d.]$/.test(value) || value === "pi" || value === "e" || value === "(" || /[a-z]+\($/i.test(value);
  if (state.justCalculated) {
    state.expression = beginsNewValue ? "" : String(state.result);
  }
  state.justCalculated = false;

  if (value === ".") {
    const currentNumber = state.expression.split(/[+*/^()%!,\-]/).pop();
    if (currentNumber.includes(".")) return;
    if (!currentNumber) value = "0.";
  }

  state.expression += value;
  render();
}

function clearExpression() {
  state.expression = "";
  state.result = 0;
  state.hasResult = false;
  state.justCalculated = false;
  render();
}

function deleteLast() {
  if (state.justCalculated) {
    clearExpression();
    return;
  }
  state.expression = state.expression.slice(0, -1);
  render();
}

function toggleSign() {
  if (state.justCalculated && state.hasResult) state.expression = String(state.result);
  if (!state.expression) {
    state.expression = "-";
  } else if (/^-?\d*\.?\d+$/.test(state.expression)) {
    state.expression = state.expression.startsWith("-") ? state.expression.slice(1) : `-${state.expression}`;
  } else {
    state.expression = `-(${state.expression})`;
  }
  state.justCalculated = false;
  render();
}

function calculate() {
  if (!state.expression.trim()) return;
  try {
    const value = evaluateExpression(state.expression, state.angleMode);
    state.result = value;
    state.hasResult = true;
    state.justCalculated = true;
    state.history.unshift({
      expression: state.expression,
      value,
      createdAt: Date.now()
    });
    state.history = state.history.slice(0, 30);
    localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(state.history));
    renderHistory();
    render();
  } catch (error) {
    elements.result.textContent = "Check expression";
    elements.result.classList.add("is-error");
    elements.status.textContent = "NEEDS A FIX";
    showToast(error.message);
  }
}

function getCurrentValue() {
  if (state.justCalculated && state.hasResult) return state.result;
  const preview = getPreview();
  return preview.valid ? preview.value : null;
}

function handleMemory(action) {
  const value = getCurrentValue();
  if (action === "memory-clear") {
    state.memory = null;
    showToast("Memory cleared");
  } else if (action === "memory-recall") {
    if (state.memory === null) return showToast("Memory is empty");
    state.expression = String(state.memory);
    state.justCalculated = false;
  } else if (value === null) {
    return showToast("Enter a valid number first");
  } else if (action === "memory-store") {
    state.memory = value;
    showToast("Saved to memory");
  } else if (action === "memory-add") {
    state.memory = (state.memory ?? 0) + value;
    showToast("Added to memory");
  } else if (action === "memory-subtract") {
    state.memory = (state.memory ?? 0) - value;
    showToast("Subtracted from memory");
  }
  render();
}

function handleParentheses() {
  const openCount = (state.expression.match(/\(/g) || []).length;
  const closeCount = (state.expression.match(/\)/g) || []).length;
  const lastCharacter = state.expression.slice(-1);
  const canClose = openCount > closeCount && /[\d)eπ]$/.test(lastCharacter);
  insert(canClose ? ")" : "(");
}

function renderHistory() {
  if (!state.history.length) {
    elements.history.innerHTML = '<div class="empty-history"><span class="history-symbol">↺</span><p>Your calculations will<br>show up here.</p></div>';
    return;
  }

  elements.history.innerHTML = state.history.map((item, index) => `
    <button class="history-item" type="button" data-history-index="${index}" title="Use this calculation again">
      <span class="history-expression">${escapeHtml(item.expression)}</span>
      <span class="history-result">= ${escapeHtml(formatResult(item.value, state.precision))}</span>
    </button>
  `).join("");
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
}

function loadHistoryItem(index) {
  const item = state.history[index];
  if (!item) return;
  state.expression = item.expression;
  state.result = item.value;
  state.hasResult = true;
  state.justCalculated = false;
  render();
}

async function copyResult() {
  const value = getCurrentValue();
  if (value === null) return showToast("Nothing to copy yet");
  try {
    await navigator.clipboard.writeText(String(value));
    showToast("Result copied");
  } catch {
    showToast("Clipboard access isn't available here");
  }
}

function handleAction(action) {
  if (action.startsWith("memory-")) return handleMemory(action);
  switch (action) {
    case "clear": clearExpression(); break;
    case "delete": deleteLast(); break;
    case "equals": calculate(); break;
    case "sign": toggleSign(); break;
    case "parentheses": handleParentheses(); break;
    default: break;
  }
}

document.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;

  if (button.dataset.action) handleAction(button.dataset.action);
  if (button.dataset.insert) insert(button.dataset.insert);
  if (button.dataset.mode) {
    state.mode = button.dataset.mode;
    document.querySelectorAll(".mode-button").forEach((item) => {
      const active = item === button;
      item.classList.toggle("active", active);
      item.setAttribute("aria-pressed", String(active));
    });
    elements.scientificPad.hidden = state.mode !== "scientific";
  }
  if (button.dataset.historyIndex !== undefined) loadHistoryItem(Number(button.dataset.historyIndex));
});

document.querySelector("#theme-toggle").addEventListener("click", () => {
  const isLight = document.body.classList.toggle("light-theme");
  localStorage.setItem(STORAGE_KEYS.theme, isLight ? "light" : "dark");
});

elements.angleToggle.addEventListener("click", () => {
  state.angleMode = state.angleMode === "DEG" ? "RAD" : "DEG";
  render();
});

elements.precision.addEventListener("change", (event) => {
  state.precision = Number(event.target.value);
  localStorage.setItem(STORAGE_KEYS.precision, String(state.precision));
  renderHistory();
  render();
});

document.querySelector("#copy-result").addEventListener("click", copyResult);
document.querySelector("#clear-history").addEventListener("click", () => {
  state.history = [];
  localStorage.removeItem(STORAGE_KEYS.history);
  renderHistory();
  showToast("History cleared");
});

document.addEventListener("keydown", (event) => {
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  if (/^[0-9.]$/.test(event.key)) {
    event.preventDefault();
    insert(event.key);
    return;
  }
  if (["+", "-", "*", "/", "^", "%", "!", "(", ")"].includes(event.key)) {
    event.preventDefault();
    insert(event.key);
    return;
  }
  if (event.key === "Enter" || event.key === "=") {
    event.preventDefault();
    calculate();
  } else if (event.key === "Backspace") {
    event.preventDefault();
    deleteLast();
  } else if (event.key === "Escape") {
    clearExpression();
  } else if (event.key.toLowerCase() === "p") {
    insert("pi");
  }
});

const savedTheme = localStorage.getItem(STORAGE_KEYS.theme);
if (savedTheme === "light") document.body.classList.add("light-theme");
if ([4, 6, 8, 10, 12].includes(state.precision)) elements.precision.value = String(state.precision);
else state.precision = 10;
renderHistory();
render();

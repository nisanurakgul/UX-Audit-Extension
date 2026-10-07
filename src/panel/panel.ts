import { MESSAGE_TYPES, type ExtensionMessage } from "../shared/messaging";

const analyzeButton = document.querySelector<HTMLButtonElement>("#analyze-btn")!;
const resultSection = document.querySelector<HTMLElement>("#result")!;
const resultTitle = document.querySelector<HTMLElement>("#result-title")!;
const resultUrl = document.querySelector<HTMLElement>("#result-url")!;
const statusEl = document.querySelector<HTMLElement>("#status")!;

function setStatus(message: string) {
  statusEl.textContent = message;
}

function setLoading(isLoading: boolean) {
  analyzeButton.disabled = isLoading;
  analyzeButton.textContent = isLoading ? "Analyzing..." : "Analyze Current Page";
}

analyzeButton.addEventListener("click", () => {
  setStatus("");
  setLoading(true);
  resultSection.hidden = true;
  chrome.runtime.sendMessage({ type: MESSAGE_TYPES.ANALYZE_PAGE_REQUEST });
});

chrome.runtime.onMessage.addListener((message: ExtensionMessage) => {
  if (message.type === MESSAGE_TYPES.PAGE_INFO_RESULT) {
    setLoading(false);
    resultTitle.textContent = message.payload.title || "(no title)";
    resultUrl.textContent = message.payload.url;
    resultSection.hidden = false;
  }

  if (message.type === MESSAGE_TYPES.PAGE_INFO_ERROR) {
    setLoading(false);
    setStatus(message.payload.reason);
  }
});

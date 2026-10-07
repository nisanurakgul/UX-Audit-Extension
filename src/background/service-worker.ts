import { collectPageInfo } from "../content/content-script";
import { MESSAGE_TYPES, type ExtensionMessage } from "../shared/messaging";

chrome.action.onClicked.addListener((tab) => {
  if (!tab.id) {
    return;
  }
  chrome.sidePanel.open({ tabId: tab.id });
});

chrome.runtime.onMessage.addListener((message: ExtensionMessage) => {
  if (message.type !== MESSAGE_TYPES.ANALYZE_PAGE_REQUEST) {
    return;
  }

  (async () => {
    const [activeTab] = await chrome.tabs.query({
      active: true,
      currentWindow: true,
    });

    if (!activeTab?.id) {
      chrome.runtime.sendMessage({
        type: MESSAGE_TYPES.PAGE_INFO_ERROR,
        payload: { reason: "No active tab found." },
      });
      return;
    }

    try {
      const [injectionResult] = await chrome.scripting.executeScript({
        target: { tabId: activeTab.id },
        func: collectPageInfo,
      });

      if (!injectionResult?.result) {
        chrome.runtime.sendMessage({
          type: MESSAGE_TYPES.PAGE_INFO_ERROR,
          payload: { reason: "Could not read page information." },
        });
        return;
      }

      chrome.runtime.sendMessage({
        type: MESSAGE_TYPES.PAGE_INFO_RESULT,
        payload: injectionResult.result,
      });
    } catch (error) {
      chrome.runtime.sendMessage({
        type: MESSAGE_TYPES.PAGE_INFO_ERROR,
        payload: {
          reason:
            error instanceof Error
              ? error.message
              : "This page cannot be analyzed (restricted browser page).",
        },
      });
    }
  })();
});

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

    if (!activeTab?.url) {
      chrome.runtime.sendMessage({
        type: MESSAGE_TYPES.PAGE_INFO_ERROR,
        payload: { reason: "Could not read the active tab's information." },
      });
      return;
    }

    chrome.runtime.sendMessage({
      type: MESSAGE_TYPES.PAGE_INFO_RESULT,
      payload: { url: activeTab.url, title: activeTab.title ?? "" },
    });
  })();
});

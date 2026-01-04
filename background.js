chrome.action.onClicked.addListener(async (tab) => {
  // Send message to content script to start capture
  chrome.tabs.sendMessage(tab.id, { action: "startCapture" });
});

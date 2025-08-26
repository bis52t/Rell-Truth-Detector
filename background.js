chrome.runtime.onInstalled.addListener(() => {
  // Set default setting
  chrome.storage.sync.set({ autoVerify: true });

  // Safely create the context menu
  try {
    chrome.contextMenus.create({
      id: "verify-reel",
      title: "Verify this reel",
      contexts: ["all"]
    });
  } catch (error) {
    console.error("Context menu creation failed:", error);
  }
});

// Handle context menu click
chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === "verify-reel") {
    chrome.tabs.sendMessage(tab.id, { action: "verifyReel" });
  }
});

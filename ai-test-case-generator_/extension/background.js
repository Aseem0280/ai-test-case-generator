// Background Service Worker — AI Test Case Generator v2.0

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: 'generateTestCases',
    title: '🧪 Generate Test Cases',
    contexts: ['selection']
  });
  console.log('AI Test Case Generator v2.0 installed');
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === 'generateTestCases' && info.selectionText?.trim()) {
    chrome.storage.local.set({
      pendingRequirement: info.selectionText.trim(),
      sourceUrl: tab.url,
      sourceTitle: tab.title,
      timestamp: Date.now()
    }, () => {
      chrome.action.openPopup().catch(() => {
        chrome.windows.create({
          url: chrome.runtime.getURL('popup.html'),
          type: 'popup',
          width: 880,
          height: 680
        });
      });
    });
  }
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'GET_SELECTED_TEXT') {
    chrome.storage.local.get(['pendingRequirement', 'sourceUrl', 'sourceTitle'], sendResponse);
    return true;
  }
  if (message.type === 'CLEAR_PENDING') {
    chrome.storage.local.remove(['pendingRequirement', 'sourceUrl', 'sourceTitle']);
    sendResponse({ success: true });
    return true;
  }
});

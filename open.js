// Direct navigation also works when a single-page transition missed script injection.
chrome.action.onClicked.addListener(() => {
  chrome.tabs.create({url: 'https://blinkit.com/account/orders#basket-replay'});
});

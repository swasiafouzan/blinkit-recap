# Basket Replay for Blinkit

An unofficial, local Chrome extension for the English order history on Blinkit. It adds a **Year recap** button. Pick a calendar year to see delivered spending, order count, average, largest order, monthly totals and the fastest delivery time shown. Click a month for its value. A repeat product appears only when the visible previews support one.

## Install on desktop Chrome

1. Extract the ZIP to a folder you will keep. If you have the project source, use the extension subfolder directly.
2. Enter chrome://extensions in Chrome's address bar. Enable **Developer mode**.
3. Choose **Load unpacked** and select the folder that directly contains manifest.json. No build, API keys or server are needed.
4. Open [Blinkit My Orders](https://blinkit.com/account/orders), sign in on Blinkit and wait until your cards appear. Refresh the page if it was already open, or if you navigated there from the home page.
5. Click **Year recap** at the lower right. Keep the tab open while the list scrolls. You can stop early to see partial results. Selecting another year starts a new scan.

Clicking the extension's toolbar icon opens a fresh Blinkit order-history tab and starts the recap. If the sign-in form is behind the recap, close the recap, sign in, then click **Year recap** again.

Chrome's [unpacked extension instructions](https://developer.chrome.com/docs/extensions/get-started/tutorial/hello-world#load-unpacked) explain this installation method. To remove the extension, open chrome://extensions and select **Remove** on Basket Replay.

## Check the result

- **Year checked** means the scan reached a prior year in the list. **History end** means the page displayed a recognised end message. Neither label confirms that Blinkit made every order available.
- **Loaded only** means scrolling stopped without proof that the full period was visible. **Partial scan** can mean you stopped early, the list stalled or a row was unclear. Scroll down manually, load any remaining orders, then choose **Scan again**. Scans have a three-minute limit.
- Expand **Check orders & dates** for the rows used. Asterisks mark inferred years. When the site omits years, dates are read newest first, starting from today's date in India. A change from January back to December usually marks the previous year. Long gaps, missing cards or a different sort order can give incorrect years. Compare the oldest and newest rows with your history.
- The total sums displayed order values for recognised deliveries. Cancelled, failed, fully refunded and pending statuses are skipped when identifiable. Credits, later refunds, discounts applied elsewhere and other bank adjustments may make your net payment different. An order still marked as delivered contributes its displayed value.
- Identifiable repeated cards are reconciled by order ID where available, or by comparing overlapping rows. Identical rows in the same list without IDs are treated as separate purchases. Unknown layouts or repeated pages can affect the result.
- The frequent product is a repeat name or photo among visible thumbnails. Each product counts once per order. Hidden products, quantities and purchases without useful labels or photos can change the ranking. A preview is not a full itemised order.
- **Save card** downloads a PNG with the summary and coverage. **Orders CSV** downloads the order date, time, rupee total, delivery minutes and whether the year was inferred. Treat these files as personal spending data.

## Privacy and troubleshooting

The scripts run on Blinkit's order-history URL and read rendered cards after you start the recap. They scroll the list and may activate an explicit control such as “Load more orders”. Blinkit may fetch older entries normally. The extension makes no API requests, intercepts no traffic, reads no cookies, changes no purchases and stores no history outside the tab. Refresh or close the tab to discard the in-memory data. Your saved exports remain on your device.

If there is no button, open the exact link above and refresh. Check that the extension is enabled for Blinkit. If a scan finds no matches, check that the page shows English delivery headings and dates. An example is “Arrived in 15 minutes” followed by “₹385 • 20 Dec, 4:35 pm”.

The optional offline HTML companion accepts copied, newest-first order text. Open it in your browser and choose **Paste my orders**. Scroll Blinkit through the requested year first. Copy the order list including delivery headings, ₹ values and dates. Paste it once and select **Show recap**. Pasted text has no product photos and the result reflects only the rows you copy. Never paste login information, request headers, cookies or network archives.

## Implementation and validation

The source uses Chrome Manifest V3 and plain JavaScript. The manifest loads the scanner only on the matching page. The display uses a shadow root. Calculations use integer paise. Local tests simulate orders and lazy loading. The parser was checked against signed-in history text and compared with individual Blinkit bills. Installation and the on-page dialog still need a live Chrome test. Version 1.1 skips standalone return and exchange events, and allows more time for lazy product previews. Page layout changes can require parser updates.

# City Lit Redirect

Find the books you read about at City Lit Books in Chicago's Logan Square. This small browser extension sends Bookshop.org book links to [City Lit's own catalog](https://www.citylitbooks.com/) so you can check availability and order directly from the store.

When a link includes an ISBN, the extension searches for that edition. For other book links, it uses the title and author when available. It works locally in the browser and only runs on Bookshop.org book links. General browsing, book lists, and checkout work as usual.

## Install on Vivaldi for Android

1. Update to **Vivaldi 8.2 or newer**.
2. On this GitHub page, choose **Code → Download ZIP**. Extract the ZIP in the Android **Files** app.
3. In Vivaldi, open **Extensions → Manage Extensions** and turn on **Developer mode**.
4. Tap **Load unpacked**, choose the extracted folder containing `manifest.json`, then tap **Select Folder**.
5. Open the sample book link in Vivaldi. It should take you to a City Lit search for that edition. Open the matching result for local stock and ordering details. [Try a sample Bookshop.org link](https://bookshop.org/p/books/the-heaven-earth-grocery-store-a-novel-james-mcbride/f2dccd731e81117a?ean=9780593422946)

If a news or social app opens links in its own browser, use its **Open in browser** option and choose Vivaldi. To use Bookshop.org for a particular title, temporarily turn off the extension in Vivaldi's **Extensions** menu. [Vivaldi's Android extension guide](https://help.vivaldi.com/android/android-tools/extensions-on-android/)

## What's inside

- `manifest.json` scopes the extension to Bookshop.org.
- `rules.json` redirects book links with an ISBN directly to City Lit's keyword search.
- `redirect.js` reads book metadata for links that need a title and author lookup.

This is an independent project.

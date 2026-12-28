# Road to 52

Shuffle decks in parallel until one exactly matches the original 52-card order. Tap Shuffle, then spend shuffles on Deck Racks, Auto Dealers, Shuffle Bots and Deck Factories.

## GitHub Pages

1. Upload all files together to the repository root, with `index.html` at the top level.
2. Commit to `main`.
3. In **Settings → Pages**, select **Deploy from a branch**, choose **main** and **/ (root)**, and save.
4. Open the site link shown in Pages once deployment finishes.

## Development

No build or dependencies are required. Run `python3 -m http.server 3000` in the repository and open http://localhost:3000/.

- `engine.js` handles upgrade costs, production and the probability of the best result across a batch of decks.
- `app.js` handles play, purchases, automatic shuffling and local saves.
- `art.js` draws the cards and icons.
- `style.css` controls the responsive layout.

Progress stays in the current browser and site origin. The bundled Lilita One and Nunito fonts are licensed under the SIL Open Font License. See `lilita-one.txt` and `nunito.txt`.

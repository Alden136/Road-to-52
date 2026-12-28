# Road to 52

Shuffle decks in parallel until one exactly matches the original 52-card order. Tap Shuffle, then spend shuffles on 22 machines and 8 boosts. Complete each model to unlock the next in its production line. Match all 52 positions to unlock optional prestige and earn a permanent 25% bonus per star.

## GitHub Pages

1. Upload all files together to the repository root, with `index.html` at the top level.
2. Commit to `main`.
3. In **Settings → Pages**, select **Deploy from a branch**, choose **main** and **/ (root)**, and save.
4. Open the site link shown in Pages once deployment finishes.

## Development

No build or dependencies are required. Run `python3 -m http.server 3000` in the repository and open http://localhost:3000/.

- `engine.js` handles upgrade costs, production and the probability of the best result across a batch of decks.
- `app.js` handles play, purchases, automatic shuffling the machine catalog, boosts, prestige and local saves.
- `table.js` draws the cards and icons.
- `arcade.css` and `shop.css` control the responsive layout.

Progress stays in the current browser and site origin. The Jersey 10 font and its SIL Open Font License are embedded in `arcade.css`.

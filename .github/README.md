# Dusk Seal

Defend Shinjuku, Tokyo against six waves of spirits in this Jujutsu Kaisen-inspired browser game. Pull enemies together with Blue, knock them back with Red, or fire Hollow Purple through a crowd.

**[Play Dusk Seal](https://mersdev.github.io/hack-a-game/jujutsu-kaisen/)** · [Controls and hand seals](../jujutsu-kaisen/README.md) · [Game files](../jujutsu-kaisen/)

[![Dusk Seal gameplay in Shinjuku, Tokyo](../jujutsu-kaisen/preview.png)](https://mersdev.github.io/hack-a-game/jujutsu-kaisen/)

## First wave

Press **1–3** or tap an attack to start. Click a target to aim your last attack. Press **G** for the move guide or **Esc** to pause.

On mobile, tap any of the six moves to cast without a camera. To cast a Domain Expansion on desktop, enable **Gestures** and press **4–6** to learn the two-handed seals.

## Run locally

With Node.js and npm installed, run these commands from the repository root.

```sh
cd jujutsu-kaisen
npm ci
npm start
```

Open [localhost on port 4173](http://127.0.0.1:4173) in a WebGL 2 browser. Run `npm test` from the game folder to check the gesture classifier.

The game uses Three.js for rendering and MediaPipe for hand tracking. [GitHub Actions](workflows/pages.yml) tests and publishes the game to GitHub Pages on pushes to `main`.

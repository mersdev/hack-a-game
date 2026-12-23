# 転生して新宿でバイト

Your first shift in Shinjuku starts with the Night Parade of a Hundred Demons. Survive six waves of original cursed spirits in this Jujutsu Kaisen-inspired browser game. Pull enemies together with Blue, knock them back with Red, or fire Hollow Purple through a crowd.

**[Play now](https://mersdev.github.io/hack-a-game/jujutsu-kaisen/)** · [Controls and hand seals](../jujutsu-kaisen/README.md) · [Game files](../jujutsu-kaisen/)

[![転生して新宿でバイト — the six-armed king above Kabukicho](../jujutsu-kaisen/preview.png)](https://mersdev.github.io/hack-a-game/jujutsu-kaisen/)

## First wave

Select **ゲーム開始** to begin. Allow camera access for gestures or continue without it. Press **1–3** or tap an attack to cast. Click a target to aim your last attack. Press **G** for the move guide or **Esc** to pause.

Without a camera, play with **Blue**, **Red** and **Hollow Purple**. Enable **Gestures** to unlock three Domain Expansions. Tap them on mobile or press **4–6** on desktop to learn their seals.

## Run locally

With Node.js and npm installed, run these commands from the repository root.

```sh
cd jujutsu-kaisen
npm ci
npm start
```

Open [localhost on port 4173](http://127.0.0.1:4173) in a WebGL 2 browser. Run `npm test` from the game folder to check the gesture classifier.

The game uses Three.js for rendering and MediaPipe for hand tracking. [GitHub Actions](workflows/pages.yml) tests and publishes the game to GitHub Pages on pushes to `main`.

# Dusk Seal

An original first-person wave defense game set in a stylized Kuala Lumpur. The three districts are artistic interpretations. The skyline and street layout are fictional.

## Play

Run `npm ci` on a fresh checkout, then `npm start` and open http://127.0.0.1:4173 in Chrome with WebGL 2 enabled. Use `PORT` to choose another local port. Dependencies and the hand model are served locally. No camera is required.

Protect the city through six waves. Each breach costs 20 vitality. The first cast starts combat. Choose the district under Vitality at any time. Waves cycle through the districts.

- Tap a tile or press 1–6 to cast. Targeted attacks automatically aim at the closest spirit. Domains affect the whole wave.
- Click a building or spirit to manually aim the last targeted attack. Space repeats it with auto-aim. Buildings reset when you change districts or restart.
- G opens the guide, Esc pauses and M toggles sound.
- Click Gestures and allow camera access. Show one hand facing the camera, hold for about half a second, then lower it or change signs. Add an open second hand to boost damage. Click Gestures again to stop the camera. Tracking runs locally.

| Key | Move | Sign |
|---|---|---|
| 1 | Chidori | Point with index |
| 2 | Fireball Jutsu | Fist |
| 3 | Rasengan | Open palm |
| 4 | 无量空处 · Unlimited Void | V sign |
| 5 | 伏魔御厨子 · Malevolent Shrine | Index and pinky, or two V signs |
| 6 | 盖棺铁围山 · Coffin of the Iron Mountain | Index, middle and ring, or two fists |

The gesture bindings are simplified controls. Keys 1–3 are focused attacks and keys 4–6 are full-arena Domain Expansions. A domain plays a full-screen third-person sequence and automatically returns to first person. Void immobilizes spirits, Shrine slashes a wide area and Iron Mountain erupts along the street. Use a targeted attack to finish survivors after the camera returns.

The attack animations are original interpretations. Visual references include [VIZ’s clash clip](https://www.youtube.com/watch?v=VBrT4yrT_Xc) and [Fireball Jutsu](https://www.youtube.com/watch?v=ZI-uN5WMaEE). See the [Chidori](https://naruto-official.com/en/news/01_1715) and [Rasengan](https://naruto-official.com/en/news/01_1802) descriptions and the [domain index](https://buzz-beaver.com/en/jujutsu-kaisen/domain-expansions/).

## Model sources

Rebuild the five Forma models with `for f in towers trx shrine armor basalt; do forma eval --strict --scene --out assets/$f.glb $f.forma; done`. Three.js adds details, lighting, reflections, animated hands and spirits. Run `npm test` to check the sign classifier on synthetic landmarks.

Assets include [MediaPipe Hand Landmarker](https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task) and Cinzel and Barlow Condensed from Google Fonts. Font licenses are in assets.

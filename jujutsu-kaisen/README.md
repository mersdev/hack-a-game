# Dusk Seal

An original first-person wave defense game set in a stylized Kuala Lumpur. The three districts are artistic interpretations. The skyline and street layout are fictional.

## Play

[Play on GitHub Pages](https://mersdev.github.io/hack-a-game/jujutsu-kaisen/).

For local play, run `cd jujutsu-kaisen` from the repository root.

Run `npm ci` on a fresh checkout, then `npm start` and open http://127.0.0.1:4173 in Chrome with WebGL 2 enabled. Use `PORT` to choose another local port. Dependencies and the hand model are served locally. The three attacks work without a camera. Domain Expansions require a camera.

Protect the city through six waves. Each breach costs 20 vitality. The first cast starts combat. Choose the district under Vitality at any time. Waves cycle through the districts.

### Attacks

Press 1–3 or tap an attack to target the nearest spirit. Click a spirit or building to aim your last attack manually. With Gestures enabled, hold one sign for half a second, then lower your hand to reset.

| Key | Technique | One hand | Effect |
|---|---|---|---|
| 1 | Blue | Fist | Pull nearby spirits together |
| 2 | Red | Point | Push spirits back |
| 3 | Hollow Purple | OK sign, remaining three fingers extended | Pierce a lane |

### Domain Expansions

Press 4–6 or tap a domain to see its seal. These shortcuts only open instructions. Select Gestures and allow local camera access to cast.

1. Face both palms toward the camera. Start with hands apart. Make the same shape on each hand and fold the other fingers.
2. Touch the two index fingertips. Keep wrists apart, both hands at the same distance from the camera and both signs steady for 0.8 seconds.
3. Lower your hands before casting again. The cinematic returns to first person automatically.

| Guide | Domain | Fingers raised on each hand |
|---|---|---|
| 4 | [无量空处 · Unlimited Void](assets/seal-void.jpg) | Index and middle |
| 5 | [伏魔御厨子 · Malevolent Shrine](assets/seal-shrine.jpg) | Index and pinky |
| 6 | [盖棺铁围山 · Coffin of the Iron Mountain](assets/seal-mountain.jpg) | Index, middle and ring |

The two-handed seals are custom game controls. The camera estimates contact from the distance between the fingertips in the image. It cannot verify physical contact. Press G for the guide, Esc to pause and M to toggle sound.

## Model sources

Rebuild the five Forma models with `for f in towers trx shrine armor basalt; do forma eval --strict --scene --out assets/$f.glb $f.forma; done`. Three.js adds details, lighting, reflections, animated hands and spirits. Run `npm test` to check the sign classifier on synthetic landmarks.

Assets include [MediaPipe Hand Landmarker](https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task) and Cinzel and Barlow Condensed from Google Fonts. Font licenses are in assets.

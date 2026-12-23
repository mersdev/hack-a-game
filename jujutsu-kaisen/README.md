# 転生して新宿でバイト

An original first-person wave defense game set in a stylized version of Shinjuku, Tokyo. The three districts are artistic interpretations. The skyline and street layout are fictional.

## Play

[Play on GitHub Pages](https://mersdev.github.io/hack-a-game/jujutsu-kaisen/).

For local play, run `cd jujutsu-kaisen` from the repository root.

Run `npm ci` on a fresh checkout, then `npm start` and open http://127.0.0.1:4173 in Chrome with WebGL 2 enabled. Use `PORT` to choose another local port. Dependencies and the hand model are served locally. Without a camera, use Blue, Red and Hollow Purple on desktop or mobile.

Protect the city through six waves. Each breach costs 20 vitality. Select **ゲーム開始** to request camera access for hand gestures. Allow access, decline, or select **カメラなしで開始** to play without a camera. Choose the district under Vitality at any time. Waves cycle through the districts.

### 百鬼夜行 · Night Parade

The first four waves introduce the floating eye (一つ目), rushing mouth (口裂け), weaving spider (蜘蛛鬼) and armored mask (般若). All four return together in wave five.

In wave six, the six-armed king (百鬼の王) strikes repeatedly when he gets close. Red pushes him back. Use Blue to group the reinforcements he summons at half health, then fire Hollow Purple. Defeat the king and every remaining spirit to win.

### Victory certificate

Clear all six waves to earn the game's Grade 1 sorcerer certificate (呪術師認定証). Enter a display name or keep 新宿の守護者, then choose **Save certificate** to download the card as a PNG before playing again. Your name stays in the browser.

### Attacks

Press 1–3 or tap an attack to target the nearest spirit. Click a spirit or building to aim your last attack manually. With Gestures enabled, hold one sign for half a second, then lower your hand to reset.

| Key | Technique | One hand | Effect |
|---|---|---|---|
| 1 | Blue | Fist | Pull nearby spirits together |
| 2 | Red | Point | Push spirits back |
| 3 | Hollow Purple | OK sign, remaining three fingers extended | Pierce a lane |

### Domain Expansions

Enable camera gestures to unlock all three domains. Tap a domain to cast directly on a touchscreen. On desktop, press 4–6 to see the seals. Select **Gestures** to turn the camera off or enable it later.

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

Assets include [MediaPipe Hand Landmarker](https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task) and Cinzel, Barlow Condensed and a subset of Yuji Boku from Google Fonts. Font licenses are in assets.

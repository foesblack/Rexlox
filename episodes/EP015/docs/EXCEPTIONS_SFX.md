# EP015 — Pengecualian per shot & daftar SFX (GENERATED)

Dibuat oleh `npm run docs` (scripts/check-world.mjs --docs) dari `src/story/exceptions.ts` dan `src/story/sfx.ts`. Frame global, 30 fps, dari rekaman aktual (SRT + onset kata). Jangan edit manual.

## Pengecualian kontak / occlusion / persilangan portal

| ID | Shot | Beat | Pasangan | Area / titik | Lapisan / mask | Alasan | Mulai | Selesai | Frame | Dipakai (check-world) |
|---|---|---|---|---|---|---|---|---|---|---|
| E-TV01-HAND | TV-01/TV-02 | fingertips touch the screen … hand back out with the chicken | `REXLOX.handR\|portal` | ripple disc r ≤ 15 cm at (125, 95) cm on the portal plane | hand in the room layer, ripple disc (screen surface) drawn over the part that is inside; aperture clip for the TV world | premise: the hand goes into the TV | fingertips reach the plane (B.TOUCH) | ripple closed after the chicken is out (B.CHICKEN_OUT + 6) | 108–196 | 64 frame (108–171) |
| E-TV02-GRIP | TV-02 | hand grips the chicken inside the TV | `REXLOX.handR\|chicken` | grip point = drumstick centre | chicken in the TV layer until gripped, then follows the fist (room layer) under the ripple | grab | B.CHICKEN_GRIP | toss release B.TOSS | 158–214 | 1 frame (158–158) |
| E-TV03-CARTON | TV-03 | hand back in, grips one carton, pulls it out | `REXLOX.handR\|portal` | ripple disc r ≤ 30 cm at (125, 87) cm | as E-TV01-HAND; carton stock stays in the TV layer, the taken carton follows the fist | grab through the portal | B.CARTON_TOUCH | B.CARTON_OUT + 8 | 302–339 | 18 frame (302–318) |
| E-TV04-SNATCH | TV-04 | Ayah takes the remote from Rexlox | `AYAH.handR\|REXLOX.handL` | remote body (19 × 5 cm) between both fists | Ayah drawn in front (nearer), small part of the remote covered by the fists | hand-over of the grip | Ayah's fist reaches the remote (B.SNATCH − 4) | grip changes hands (B.SNATCH) | 372–376 | 5 frame (372–376) |
| E-TV05-CAR-PORTAL | TV-04 … TV-08 | the car crosses the portal (out, then dragged back in) | `car\|portal` | car cross-section inside the 332 × 187 cm aperture, wheels on the portal ramp | car faces cut at z = 0: z < 0 in the clipped TV layer, z ≥ 0 in the room layer, glow on the cut edge; bezel solid | premise | nose reaches the TV frame depth (B.NOSE_OUT) | last car point back behind the plane (f1041, measured by check-world) | 455–1041 | 585 frame (456–1040) |
| E-TV05-GRIP-AYAH | TV-04 … TV-08 | Ayah holds the right hood edge | `AYAH.handL\|car` | right hood edge, 110 cm behind the nose, height ≈ 65 cm | Ayah behind the car (hidden flank side), fist on the far hood edge visible over the hood | pulling, then not letting go | B.AYAH_GRIP | lets go on "satu" (B.RELEASE) | 468–1011 | 543 frame (468–1010) |
| E-TV05-GRIP-REX | TV-05 … TV-07 | Rexlox holds the left hood edge | `REXLOX.handR\|car` | left hood edge, 60 cm behind the nose, height ≈ 57 cm | Rexlox in front of the visible flank | pulling | B.REX_GRIP | lets go when the T-Rex pulls (B.REX_LETGO) | 495–797 | 302 frame (495–796) |
| E-TV05-CRASH | TV-05 | bumper hits the sofa and pushes it until the frame breaks | `car\|sofaR` | front-left bumper corner against the right half's front face (TV side) | sofa drawn after the car (nearer); impact side hidden by the sofa back, reaction shown by push, sag, crack, cushion and debris | story beat: sofa destroyed | B.SOFA_HIT (contact) | frame breaks, the sofa is pushed off the bumper (B.SOFA_BREAK) | 566–578 | 4 frame (566–569) |
| E-TV07-BITE | TV-07 … TV-08 | T-Rex jaws clamp the rear deck edge and drag the car | `trex\|car` | rear deck edge, left rear corner (u −468, w +64), teeth only | T-Rex head and neck only in the TV layer (aperture clip), jaws over the rear panel; bite dents on the deck | story beat | B.BITE | portal closes (B.PORTAL_CLOSE) | 752–1097 | 345 frame (752–1096) |
| E-TV08-CATCH | TV-07/TV-08 | Rexlox catches Ayah's hand and pulls him clear | `REXLOX.handL\|AYAH.handR` | both fists | by depth | rescue | on "Tiga" (B.CATCH) | Ayah safe (B.SAFE) | 962–1046 | 84 frame (962–1045) |
| E-TV08-AYAH-PORTAL | TV-08 | Ayah's fist is dragged behind the portal plane | `AYAH.handL\|portal` | ripple disc r 13 cm around the fist | ripple disc over the fist | he will not let go | his grip point passes behind the plane (f981, measured) | lets go (B.RELEASE) | 981–1011 | 30 frame (981–1010) |

## Cut dan kamera (TV-01 … TV-10)

| Shot | Frame | Detik | Jenis | Isi | Wajah wajib | Titik aksi wajib terlihat | Crop disengaja (offscreen) |
|---|---|---|---|---|---|---|---|
| TV01 | 0–45 | 0.00–1.53 | ESTABLISHING | TV + REXLOX | REXLOX | - | - |
| TV01 | 46–107 | 1.53–3.60 | MEDIUM | REXLOX reaches for the screen | REXLOX | - | - |
| TV01 | 108–140 | 3.60–4.70 | CLOSE | hand through the portal (TV-01) | REXLOX | rex-hand | - |
| TV02 | 141–167 | 4.70–5.60 | CLOSE | hand grips the chicken inside (TV-02) | REXLOX | rex-hand | - |
| TV02 | 168–197 | 5.60–6.60 | MEDIUM | chicken comes out | REXLOX | chicken | - |
| TV02 | 198–222 | 6.60–7.43 | WIDE | REXLOX tosses the chicken onto the sofa | REXLOX | - | - |
| TV03 | 223–261 | 7.43–8.73 | MEDIUM | REXLOX, timer 25 | REXLOX | - | - |
| TV03 | 262–289 | 8.73–9.67 | CLOSE | remote click → phone ad (TV-03) | REXLOX | remote | - |
| TV03 | 290–330 | 9.67–11.03 | MEDIUM | hand pulls one carton out (TV-03) | REXLOX | rex-hand | - |
| TV03 | 331–351 | 11.03–11.73 | WIDE | REXLOX with the carton; AYAH comes in | REXLOX, AYAH | - | - |
| TV04 | 352–399 | 11.73–13.33 | TWO-SHOT | AYAH snatches the remote (TV-04) | REXLOX, AYAH | remote | - |
| TV04 | 400–429 | 13.33–14.33 | CLOSE | TV: phone ad → car ad (AYAH runs past) | - | - | AYAH |
| TV04 | 430–454 | 14.33–15.17 | CLOSE | push-in on AYAH aiming at the car | AYAH | - | - |
| TV04 | 455–481 | 15.17–16.07 | WIDE | the nose bursts out, AYAH grabs the hood (TV-05) | AYAH | ayah-grip | REXLOX |
| TV05 | 482–529 | 16.07–17.67 | WIDE | AYAH + REXLOX pull the car | AYAH, REXLOX | ayah-grip, rex-grip | - |
| TV05 | 530–565 | 17.67–18.87 | TWO-SHOT | tug, the front out, the rear still in the TV | AYAH, REXLOX | ayah-grip, rex-grip | - |
| TV05 | 566–595 | 18.87–19.87 | WIDE | bumper hits the sofa, frame breaks (TV-05) | AYAH, REXLOX | crash | - |
| TV05 | 596–612 | 19.87–20.43 | REACTION | AYAH proud, sofa in pieces | AYAH | - | REXLOX |
| TV06 | 613–627 | 20.43–20.93 | MEDIUM | AYAH, remote slipping | AYAH | - | - |
| TV06 | 628–655 | 20.93–21.87 | CLOSE | remote hits the floor, button pressed (TV-06) | - | remote | AYAH, REXLOX |
| TV06 | 656–699 | 21.87–23.33 | CLOSE | TV flash → dinosaur show | - | tv | - |
| TV06 | 700–733 | 23.33–24.47 | WIDE | T-Rex appears behind the car | AYAH, REXLOX | - | - |
| TV07 | 734–771 | 24.47–25.73 | CLOSE | T-Rex jaws clamp the rear deck (TV-07) | - | bite | REXLOX, AYAH |
| TV07 | 772–825 | 25.73–27.53 | WIDE | the car slides back into the TV | AYAH, REXLOX | - | - |
| TV07 | 826–859 | 27.53–28.67 | TRACK | REXLOX runs round in front of everyone: "Ayah!" | REXLOX | - | AYAH |
| TV07 | 860–897 | 28.67–29.93 | TWO-SHOT | REXLOX reaches for AYAH | AYAH | - | REXLOX |
| TV07 | 898–963 | 29.93–32.13 | CLOSE | AYAH holds on: "Nggak mau!" | AYAH | - | - |
| TV08 | 964–1010 | 32.13–33.70 | WIDE | tug of war, AYAH's hand at the portal (TV-08) | AYAH, REXLOX | catch, ayah-grip | - |
| TV08 | 1011–1061 | 33.70–35.40 | WIDE | AYAH lets go and is pulled clear; the car vanishes | AYAH, REXLOX | - | - |
| TV08 | 1062–1118 | 35.40–37.30 | WIDE | the portal closes | AYAH, REXLOX | tv | - |
| TV09 | 1119–1185 | 37.30–39.53 | WIDE | TV normal, sofa broken, room a mess | AYAH, REXLOX | - | - |
| TV09 | 1186–1239 | 39.53–41.33 | WIDE | IBU comes in through the door | IBU@26-60 | - | IBU, AYAH, REXLOX |
| TV09 | 1240–1283 | 41.33–42.80 | CLOSE | IBU: "Siapa yang menghancurkan sofa?!" | IBU | - | - |
| TV09 | 1284–1338 | 42.80–44.63 | CLOSE | AYAH: "Dinosaurus, Bu…" (hold) | AYAH | - | REXLOX |
| TV10 | 1339–1414 | 44.63–47.17 | WIDE | IBU scolds AYAH and REXLOX | IBU, AYAH, REXLOX | - | - |
| TV10 | 1415–1496 | 47.17–49.90 | WIDE | CTA in the living room | REXLOX, AYAH, IBU | - | - |

## SFX (file, frame pemicu, bahan, ruang akustik, mix)

Semua file dibuat oleh `scripts/make-sfx-tv.mjs` (sintesis berlapis, deterministik, tanpa rekaman pihak ketiga → tidak ada lisensi pihak ketiga). `tv` = keluar dari speaker TV (band-limited 280 Hz–3,8 kHz, resonansi speaker kecil); `room` = di ruang tamu (full band + pantulan awal 11–47 ms); `portal`/`ui` = desain tonal tipis. Volume ≤ 0,35, di-duck saat VO aktif (bed 45 %, event 62 %, UI 85 %). Status uji dengar: **belum diuji** (menunggu render lokal).

| Shot | Frame | SFX | File | Ruang | Volume → saat VO | Yang berbunyi |
|---|---|---|---|---|---|---|
| ALL | f0 (0.00 s) | room-tone | `room_tone.wav` | room | 0.08 → 0.036 | living room ambience (soft air, far street) |
| TV-01–03 | f0 (0.00 s) | tv-cook | `tv_cook.wav` | tv | 0.15 → 0.067 | cooking show from the TV: sizzle + light music (filtered) |
| TV-03–04 | f276 (9.20 s) | tv-phone | `tv_phone.wav` | tv | 0.12 → 0.054 | phone ad from the TV: soft chimes (filtered) |
| TV-04–06 | f420 (14.00 s) | tv-car | `tv_car.wav` | tv | 0.13 → 0.058 | car ad from the TV: engine rev + beat (filtered) |
| TV-06–08 | f660 (22.00 s) | tv-dino | `tv_dino.wav` | tv | 0.12 → 0.054 | dinosaur show from the TV: jungle, birds (filtered) |
| TV-08–10 | f1097 (36.57 s) | tv-dino-flat | `tv_dino.wav` | tv | 0.05 → 0.022 | the show runs on quietly after the portal closed |
| TV-01 | f108 (3.60 s) | portal-touch | `portal_touch.wav` | portal | 0.2 → 0.124 | fingertips touch the screen: ripple + thin hum at the TV |
| TV-02 | f158 (5.27 s) | chicken-grip | `chicken_grip.wav` | tv | 0.16 → 0.099 | hand grips the crispy chicken skin (inside the TV) |
| TV-02 | f190 (6.33 s) | chicken-out | `portal_out.wav` | portal | 0.18 → 0.112 | chicken leaves the screen plane: short portal pop |
| TV-02 | f214 (7.13 s) | toss | `whoosh_small.wav` | room | 0.1 → 0.062 | arm swing, chicken thrown |
| TV-02 | f232 (7.73 s) | chicken-sofa | `soft_land.wav` | room | 0.1 → 0.062 | chicken lands on the fabric seat |
| TV-03 | f274 (9.13 s) | remote-click-1 | `remote_click.wav` | room | 0.2 → 0.124 | plastic remote button pressed |
| TV-03 | f276 (9.20 s) | zap-phone | `channel_zap.wav` | tv | 0.15 → 0.093 | TV switches channel |
| TV-03 | f302 (10.07 s) | portal-touch-2 | `portal_touch.wav` | portal | 0.14 → 0.087 | hand back into the screen |
| TV-03 | f314 (10.47 s) | carton-grip | `carton_grip.wav` | tv | 0.16 → 0.099 | fingers on the dry cardboard (inside the TV) |
| TV-03 | f316 (10.53 s) | carton-slide | `carton_slide.wav` | room | 0.14 → 0.087 | carton slides through the screen plane |
| TV-03 | f331 (11.03 s) | carton-out | `portal_out.wav` | portal | 0.16 → 0.099 | carton leaves the screen plane |
| TV-03–04 | f277 (9.23 s) | step-AYAH-277 | `step_wood_1.wav` | room | 0.1 → 0.062 | Ayah shoe on wood floor (foot lands) |
| TV-03–04 | f290 (9.67 s) | step-AYAH-290 | `step_wood_2.wav` | room | 0.1 → 0.062 | Ayah shoe on wood floor (foot lands) |
| TV-03–04 | f304 (10.13 s) | step-AYAH-304 | `step_wood_3.wav` | room | 0.1 → 0.062 | Ayah shoe on wood floor (foot lands) |
| TV-03–04 | f317 (10.57 s) | step-AYAH-317 | `step_wood_1.wav` | room | 0.1 → 0.062 | Ayah shoe on wood floor (foot lands) |
| TV-03–04 | f331 (11.03 s) | step-AYAH-331 | `step_wood_2.wav` | room | 0.1 → 0.062 | Ayah shoe on wood floor (foot lands) |
| TV-03–04 | f344 (11.47 s) | step-AYAH-344 | `step_wood_3.wav` | room | 0.1 → 0.062 | Ayah shoe on wood floor (foot lands) |
| TV-03–04 | f358 (11.93 s) | step-AYAH-358 | `step_wood_1.wav` | room | 0.1 → 0.062 | Ayah shoe on wood floor (foot lands) |
| TV-03–04 | f371 (12.37 s) | step-AYAH-371 | `step_wood_2.wav` | room | 0.1 → 0.062 | Ayah shoe on wood floor (foot lands) |
| TV-03–04 | f395 (13.17 s) | step-AYAH-395 | `step_wood_3.wav` | room | 0.1 → 0.062 | Ayah shoe on wood floor (foot lands) |
| TV-03–04 | f402 (13.40 s) | step-AYAH-402 | `step_wood_1.wav` | room | 0.1 → 0.062 | Ayah shoe on wood floor (foot lands) |
| TV-03–04 | f409 (13.63 s) | step-AYAH-409 | `step_wood_2.wav` | room | 0.1 → 0.062 | Ayah shoe on wood floor (foot lands) |
| TV-03–04 | f415 (13.83 s) | step-AYAH-415 | `step_wood_3.wav` | room | 0.1 → 0.062 | Ayah shoe on wood floor (foot lands) |
| TV-03–04 | f422 (14.07 s) | step-AYAH-422 | `step_wood_1.wav` | room | 0.1 → 0.062 | Ayah shoe on wood floor (foot lands) |
| TV-03–04 | f429 (14.30 s) | step-AYAH-429 | `step_wood_2.wav` | room | 0.1 → 0.062 | Ayah shoe on wood floor (foot lands) |
| TV-03–04 | f436 (14.53 s) | step-AYAH-436 | `step_wood_3.wav` | room | 0.1 → 0.071 | Ayah shoe on wood floor (foot lands) |
| TV-04 | f376 (12.53 s) | snatch | `remote_snatch.wav` | room | 0.18 → 0.112 | sleeve swish + plastic remote changing hands |
| TV-04 | f418 (13.93 s) | remote-click-2 | `remote_click.wav` | room | 0.18 → 0.112 | Ayah presses the remote |
| TV-04 | f420 (14.00 s) | zap-car | `channel_zap.wav` | tv | 0.15 → 0.093 | TV switches to the car ad |
| TV-04 | f412 (13.73 s) | step-REXLOX-412 | `step_wood_1.wav` | room | 0.08 → 0.05 | Rexlox sneaker on wood floor (foot lands) |
| TV-04 | f452 (15.07 s) | step-REXLOX-452 | `step_wood_2.wav` | room | 0.08 → 0.05 | Rexlox sneaker on wood floor (foot lands) |
| TV-04 | f466 (15.53 s) | step-REXLOX-466 | `step_wood_3.wav` | room | 0.08 → 0.05 | Rexlox sneaker on wood floor (foot lands) |
| TV-04 | f480 (16.00 s) | step-REXLOX-480 | `step_wood_1.wav` | room | 0.08 → 0.05 | Rexlox sneaker on wood floor (foot lands) |
| TV-04 | f438 (14.60 s) | carton-drop | `carton_drop.wav` | room | 0.16 → 0.099 | carton set down: cardboard on the wood floor |
| TV-04 | f455 (15.17 s) | nose-out | `portal_stretch.wav` | portal | 0.22 → 0.136 | car nose bursts through the portal (stretch + rev through the TV) |
| TV-04 | f468 (15.60 s) | grip-ayah | `metal_palm.wav` | room | 0.16 → 0.099 | Ayah's palm on the hood edge (metal) |
| TV-05 | f495 (16.50 s) | grip-rex | `metal_palm.wav` | room | 0.14 → 0.087 | Rexlox's palm on the hood edge (metal) |
| TV-05 | f464 (15.47 s) | tire-roll | `tire_roll.wav` | room | 0.14 → 0.063 | tyres roll on the wood floor (only while the wheels move on it) |
| TV-05 | f479 (15.97 s) | step-AYAH-479 | `step_wood_1.wav` | room | 0.08 → 0.05 | Ayah shoe on wood floor (foot lands) |
| TV-05 | f520 (17.33 s) | step-AYAH-520 | `step_wood_2.wav` | room | 0.08 → 0.05 | Ayah shoe on wood floor (foot lands) |
| TV-05 | f533 (17.77 s) | step-AYAH-533 | `step_wood_3.wav` | room | 0.08 → 0.05 | Ayah shoe on wood floor (foot lands) |
| TV-05 | f547 (18.23 s) | step-AYAH-547 | `step_wood_1.wav` | room | 0.08 → 0.05 | Ayah shoe on wood floor (foot lands) |
| TV-05 | f566 (18.87 s) | bumper | `bumper_fabric.wav` | room | 0.3 → 0.186 | bumper hits the sofa: heavy thump into upholstery |
| TV-05 | f578 (19.27 s) | sofa-crack | `sofa_crack.wav` | room | 0.3 → 0.186 | sofa wood frame cracks |
| TV-05 | f596 (19.87 s) | debris-0 | `debris_wood_1.wav` | room | 0.09 → 0.056 | wood splinter lands on the floor |
| TV-05 | f604 (20.13 s) | debris-1 | `debris_wood_2.wav` | room | 0.09 → 0.056 | wood splinter lands on the floor |
| TV-05 | f601 (20.03 s) | debris-2 | `debris_foam.wav` | room | 0.06 → 0.037 | foam chunk lands |
| TV-05 | f600 (20.00 s) | debris-3 | `debris_wood_1.wav` | room | 0.09 → 0.056 | wood splinter lands on the floor |
| TV-05 | f604 (20.13 s) | debris-4 | `debris_wood_2.wav` | room | 0.09 → 0.056 | wood splinter lands on the floor |
| TV-05 | f605 (20.17 s) | debris-5 | `debris_foam.wav` | room | 0.06 → 0.037 | foam chunk lands |
| TV-05 | f603 (20.10 s) | debris-6 | `debris_wood_1.wav` | room | 0.09 → 0.056 | wood splinter lands on the floor |
| TV-05 | f597 (19.90 s) | debris-7 | `debris_wood_2.wav` | room | 0.09 → 0.056 | wood splinter lands on the floor |
| TV-05 | f604 (20.13 s) | debris-8 | `debris_foam.wav` | room | 0.06 → 0.037 | foam chunk lands |
| TV-05 | f598 (19.93 s) | cushion | `soft_land.wav` | room | 0.14 → 0.087 | seat cushion flops onto the floor |
| TV-05 | f597 (19.90 s) | chicken-floor | `soft_land.wav` | room | 0.07 → 0.043 | chicken drops onto the floor |
| TV-06 | f636 (21.20 s) | remote-hit-1 | `remote_hit_1.wav` | room | 0.18 → 0.112 | remote hits the wood floor (plastic) |
| TV-06 | f643 (21.43 s) | remote-hit-2 | `remote_hit_2.wav` | room | 0.12 → 0.074 | small bounce |
| TV-06 | f643 (21.43 s) | remote-press | `remote_click.wav` | room | 0.2 → 0.124 | remote settles on its buttons: click |
| TV-06 | f656 (21.87 s) | zap-dino | `channel_zap.wav` | tv | 0.17 → 0.105 | TV switches to the dinosaur show |
| TV-06–07 | f700 (23.33 s) | trex-breath | `trex_breath.wav` | tv | 0.14 → 0.087 | T-Rex breath from the TV direction |
| TV-07 | f752 (25.07 s) | bite | `trex_bite.wav` | room | 0.3 → 0.186 | jaw clamp + metal crunch on the rear deck (through the open portal) |
| TV-07 | f755 (25.17 s) | metal-bend | `metal_bend.wav` | room | 0.15 → 0.093 | rear panel dents under the teeth |
| TV-07 | f795 (26.50 s) | drag | `car_drag.wav` | room | 0.22 → 0.099 | tyres skid backwards on the floor + body scrape |
| TV-07 | f814 (27.13 s) | step-REXLOX-814 | `step_wood_1.wav` | room | 0.09 → 0.056 | Rexlox sneaker on wood floor (foot lands) |
| TV-07 | f821 (27.37 s) | step-REXLOX-821 | `step_wood_2.wav` | room | 0.09 → 0.056 | Rexlox sneaker on wood floor (foot lands) |
| TV-07 | f827 (27.57 s) | step-REXLOX-827 | `step_wood_3.wav` | room | 0.09 → 0.056 | Rexlox sneaker on wood floor (foot lands) |
| TV-07 | f834 (27.80 s) | step-REXLOX-834 | `step_wood_1.wav` | room | 0.09 → 0.056 | Rexlox sneaker on wood floor (foot lands) |
| TV-07 | f841 (28.03 s) | step-REXLOX-841 | `step_wood_2.wav` | room | 0.09 → 0.056 | Rexlox sneaker on wood floor (foot lands) |
| TV-07 | f847 (28.23 s) | step-REXLOX-847 | `step_wood_3.wav` | room | 0.09 → 0.056 | Rexlox sneaker on wood floor (foot lands) |
| TV-07 | f854 (28.47 s) | step-REXLOX-854 | `step_wood_1.wav` | room | 0.09 → 0.056 | Rexlox sneaker on wood floor (foot lands) |
| TV-07 | f861 (28.70 s) | step-REXLOX-861 | `step_wood_2.wav` | room | 0.09 → 0.056 | Rexlox sneaker on wood floor (foot lands) |
| TV-07 | f868 (28.93 s) | step-REXLOX-868 | `step_wood_3.wav` | room | 0.09 → 0.056 | Rexlox sneaker on wood floor (foot lands) |
| TV-07 | f875 (29.17 s) | step-REXLOX-875 | `step_wood_1.wav` | room | 0.09 → 0.056 | Rexlox sneaker on wood floor (foot lands) |
| TV-07 | f881 (29.37 s) | step-REXLOX-881 | `step_wood_2.wav` | room | 0.09 → 0.056 | Rexlox sneaker on wood floor (foot lands) |
| TV-07 | f888 (29.60 s) | step-REXLOX-888 | `step_wood_3.wav` | room | 0.09 → 0.056 | Rexlox sneaker on wood floor (foot lands) |
| TV-07 | f895 (29.83 s) | step-REXLOX-895 | `step_wood_1.wav` | room | 0.09 → 0.056 | Rexlox sneaker on wood floor (foot lands) |
| TV-07 | f902 (30.07 s) | step-REXLOX-902 | `step_wood_2.wav` | room | 0.09 → 0.056 | Rexlox sneaker on wood floor (foot lands) |
| TV-07 | f908 (30.27 s) | step-REXLOX-908 | `step_wood_3.wav` | room | 0.09 → 0.056 | Rexlox sneaker on wood floor (foot lands) |
| TV-07 | f915 (30.50 s) | step-REXLOX-915 | `step_wood_1.wav` | room | 0.09 → 0.056 | Rexlox sneaker on wood floor (foot lands) |
| TV-07 | f922 (30.73 s) | step-REXLOX-922 | `step_wood_2.wav` | room | 0.09 → 0.056 | Rexlox sneaker on wood floor (foot lands) |
| TV-07 | f929 (30.97 s) | step-REXLOX-929 | `step_wood_3.wav` | room | 0.09 → 0.056 | Rexlox sneaker on wood floor (foot lands) |
| TV-07 | f934 (31.13 s) | step-REXLOX-934 | `step_wood_1.wav` | room | 0.09 → 0.056 | Rexlox sneaker on wood floor (foot lands) |
| TV-07 | f939 (31.30 s) | step-REXLOX-939 | `step_wood_2.wav` | room | 0.09 → 0.056 | Rexlox sneaker on wood floor (foot lands) |
| TV-07–08 | f826 (27.53 s) | drag-low | `car_drag_low.wav` | room | 0.08 → 0.036 | slow drag while Ayah holds on (under the dialogue) |
| TV-07 | f917 (30.57 s) | growl | `trex_growl.wav` | tv | 0.14 → 0.087 | short growl from the TV in the gap between the lines |
| TV-08 | f962 (32.07 s) | catch | `cloth_grab.wav` | room | 0.16 → 0.099 | Rexlox catches Ayah's hand / sleeve |
| TV-08 | f962 (32.07 s) | beep-3 | `count_beep.wav` | ui | 0.1 → 0.085 | countdown 3 |
| TV-08 | f986 (32.87 s) | beep-2 | `count_beep.wav` | ui | 0.1 → 0.085 | countdown 2 |
| TV-08 | f1011 (33.70 s) | beep-1 | `count_beep_last.wav` | ui | 0.11 → 0.093 | countdown 1 |
| TV-08 | f972 (32.40 s) | scuff-1 | `shoe_scuff.wav` | room | 0.08 → 0.05 | shoes slide on the floor (tug) |
| TV-08 | f998 (33.27 s) | scuff-2 | `shoe_scuff.wav` | room | 0.08 → 0.05 | shoes slide on the floor (tug) |
| TV-08 | f1011 (33.70 s) | release | `whoosh_small.wav` | room | 0.12 → 0.074 | Ayah lets go, both fly backwards |
| TV-08 | f1020 (34.00 s) | step-REXLOX-1020 | `step_wood_1.wav` | room | 0.08 → 0.05 | Rexlox sneaker on wood floor (foot lands) |
| TV-08 | f1033 (34.43 s) | step-REXLOX-1033 | `step_wood_2.wav` | room | 0.08 → 0.05 | Rexlox sneaker on wood floor (foot lands) |
| TV-08 | f1019 (33.97 s) | step-AYAH-1019 | `step_wood_1.wav` | room | 0.08 → 0.05 | Ayah shoe on wood floor (foot lands) |
| TV-08 | f1033 (34.43 s) | step-AYAH-1033 | `step_wood_2.wav` | room | 0.08 → 0.05 | Ayah shoe on wood floor (foot lands) |
| TV-08 | f1022 (34.07 s) | car-in | `portal_suck.wav` | portal | 0.15 → 0.093 | the car is sucked back through the screen |
| TV-08 | f1097 (36.57 s) | portal-close | `portal_close.wav` | portal | 0.22 → 0.136 | portal closes (only after Ayah is clear) |
| TV-09 | f1180 (39.33 s) | door | `door_open.wav` | room | 0.16 → 0.099 | door handle + hinge |
| TV-09 | f1194 (39.80 s) | step-IBU-1194 | `step_heel_1.wav` | room | 0.11 → 0.068 | Ibu shoe heel on wood floor (foot lands) |
| TV-09 | f1208 (40.27 s) | step-IBU-1208 | `step_heel_2.wav` | room | 0.11 → 0.068 | Ibu shoe heel on wood floor (foot lands) |
| TV-09 | f1221 (40.70 s) | step-IBU-1221 | `step_heel_1.wav` | room | 0.11 → 0.068 | Ibu shoe heel on wood floor (foot lands) |
| TV-09 | f1235 (41.17 s) | step-IBU-1235 | `step_heel_2.wav` | room | 0.11 → 0.068 | Ibu shoe heel on wood floor (foot lands) |
| TV-10 | f1425 (47.50 s) | step-REXLOX-1425 | `step_wood_1.wav` | room | 0.07 → 0.043 | Rexlox sneaker on wood floor (foot lands) |
| TV-10 | f1438 (47.93 s) | step-REXLOX-1438 | `step_wood_2.wav` | room | 0.07 → 0.043 | Rexlox sneaker on wood floor (foot lands) |

## Skala (W1)

- ✓ TV aperture 332 × 187 cm = 150 inch 16:9
- ✓ car cross-section in the portal 262 cm (mirrors) + 2 × 20 cm margin ≤ aperture 332 cm
- ✓ car height 114 cm + 20 cm ≤ aperture height 187 cm
- ✓ car 480 × 203 × 114 cm (full-size supercar)
- ✓ sofa 220 × 90 cm, seat 44 (+14 cushion), back 85
- ✓ Ayah 175 cm (anchor 175 cm, 1 cm = 4.297 rig units)
- ✓ Rexlox 172 cm, Ibu 176 cm — official rig ratio kept
- ✓ T-Rex head 150 cm (realistic adult skull ≈ 1.5 m)
- ✓ living room 940 cm wide (lane for the car + pulling space)

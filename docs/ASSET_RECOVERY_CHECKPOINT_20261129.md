# Asset recovery checkpoint — 29 November 2026

Priority: mobile entrance, dock and Fortune Valley end to end. Recover existing assets before generating. This is an inventory checkpoint, not a runtime integration or release approval.

## Mandatory anti-duplication procedure

Before generating, inspect main, relevant active branches including PR #198, staged manifests, archive sheets, Library originals, previous image-generation conversations and exported ZIPs. Record genuinely missing, created but not uploaded, composite requiring extraction, extracted but not integrated, integrated but unverified and rejected separately. Do not use file-name absence alone as proof of missing art. Recover existing source at original resolution first. Do not enlarge small concept artwork into full-screen backgrounds. Inspect actual crop, alpha, scale, anchors and visual contact before activation. Generate separate production files only for confirmed gaps; run multiple eligible batches without repeating generations.

## Existing source map

| Source | Library file ID | GitHub evidence / disposition |
| --- | --- | --- |
| Guanyin Temple Game Asset Collection.png | file_0000000009d082118fec9d2bdeb81425 | Original SHA256 e6672b53c14713decb9b76399b193577e268b5b24579d235d654b2c14e6e8a48 matches original referenced by assets/visual/staging/2026-11-27-production-sources/manifest.json, archived as temple-modular-ritual-props.webp (1536x1024). Do not regenerate. |
| Watercolor Temple Adventure Asset Sheet.png | file_000000003ec082118ca8a16914e74ebc | Open passport and blank decorative page pair in lower strip; small original artwork, reference or inventory scale, not full-screen. |
| Fortune Temple Wishing Garden Assets.png | file_00000000f05082078f0e99e3034f42b2 | Source includes keeper gestures, blank plaque, independent brush, garden bench, koi, ripple, chime and other props. Original SHA256 bbda21654a5229288bfa79a99ac290e109d2356750bcdd0ea9f8dadf23984dc0. Reuse existing integrated koi, chime, basin and bell assets rather than extracting duplicates. |
| MeowBox Travel Scrapbook.png | file_00000000914082119960ed9e7245ca8a | Historical interface composition; old branding and labels baked in, use only as reference. Keep Pawradise branding and dynamic bilingual text. |
| Pawradise Entrance and Railway Showcase.png | file_00000000092482119f6641c73ba50e65 | Existing entrance/train/day-night/ambience concepts; small panels and baked labels. Reference only; retain existing native gateway and railway art. |

## Recovery candidates, not admitted to gameplay

| File | Original crop (left, top, right, bottom) | Status / integration caution |
| --- | --- | --- |
| guanyin-altar-module.webp | Guanyin collection (0,0,685,602) | 678x598 extracted candidate, static shrine includes baked burner and lanterns; remove stray bottom fragment, verify floor contact and avoid duplicate burner. |
| incense-supply-counter.webp | Guanyin collection (673,35,1066,440) | 388x391 extracted candidate, baked stock; independent dynamic incense pieces require a mask or existing separate props. |
| open-passport-original.webp | Temple Adventure (734,583,916,715) | 182x132 reference/inventory only, no full-screen use. |
| blank-page-pair-original.webp | Temple Adventure (1033,584,1209,715) | 176x131 reference only. Use existing paper texture and runtime layout for readable full-screen journal. |
| stone-bench-isolated.webp | Wishing Garden (888,839,1236,985) | 342x131 transparent candidate, SHA256 316ffaa4dd12ed0db6c4d0adc3e2af64924766432bd6380e06ae6c20bf10e961; verify existing scene bench, foot/seat anchors and occlusion. Replaces unisolated local stone-bench-original candidate, not an additional variant. |
| wish-plaque-blank.webp | Wishing Garden (390,326,597,520) | 200x185 extracted candidate, SHA256 8d59f4c5ea519bb8c443ea419f5300f65bad09ee05eb1ce814354515dff0a2cb; cord opening and edges still need cleanup. Verify dynamic text and hanging/holding. |
| wish-calligraphy-brush.webp | Wishing Garden (594,341,670,536) | 71x189 extracted candidate, SHA256 c8714b876fbaca11a7539535bfdb45923eed4b73cc774eaac5661e4d22378bfc; check hand grip/nib contact and edge. |

Local recovery packages: Pawradise_Recovery_Candidates.zip and Pawradise_Refined_Recovery.zip, delivered in conversation. The binary candidates have not been uploaded to GitHub. Current file connector supports GitHub text files and base64 blobs but no direct container-file handoff. Do not mark them committed, integrated, visually accepted or live. Retrieve the original Library files or local packages before import; if not accessible, use the existing repo atlas for temple candidates. New portrait book variants from 29 Nov were redundant; hold/reject them and reject the unrelated lifestyle collage. No further image-generation credits used during the recovery pass.

Next: import only reviewed individual candidates; use existing journal cover and paper textures to build full-screen dock pages rather than generating another book; calibrate Wishing Garden contact and temple altar/stock. Keep existing successful visuals and do not deploy unverified art.

## Verified GitHub recovery follow-up

Run [46221842511](https://github.com/sobellybutton/meowbox/actions/runs/46221842511) passed. Commit 68cf04471f4836002af61ad6adb1aee440c819f3 contains both separate WebP files and manifest under `assets/visual/staging/2026-11-29-recovered-temple/`. Downloaded actual workflow artifact 15294407375, decoded both files, verified SHA256 against manifest, RGBA and alpha extrema (0,255), and visually inspected both on neutral background. Altar 669x571 (bottom cropped to exclude neighboring sheet artwork; small enclosed white rail openings remain); incense counter 388x391 (baked stock). Suitable for staging only. These two binary uploads are now verified; other local candidates remain unuploaded. Runtime registration, independent moving prop masks, anchor calibration and gameplay screenshots remain outstanding. No new generation. Do not request duplicate Guanyin or incense counter art.

## Traveller recovery: sitting and writing sequences

Recovered original Library source Pawradise Traveler Action Sprite Sheet.png (file_0000000032b08207ad405266cf9731d1), 2172x724 RGBA, SHA256 84f467b6bb759a34257db5e849c3884e20f5362da4c39adca09b4611982b195f. Original PNG blob SHA1 51d561622a394abddfad474675cc1b0efa3f36de absent from main tree; source hash not found in four relevant production/pose manifests (not exhaustive proof of absence). Existing seated stills and tap frames are not to be regenerated. Extracted 12 coordinated sitting/lowering/rising frames (four original identity candidates: pink hair, curly glasses, blue jacket cap, blond green jacket) on 144x192 transparent canvases, nominal foot baseline 184. Extracted six coordinated pencil-hold/write/rest frames for cap and blond identities on 208x288 transparent canvases, baseline 280; earlier two writing candidates retained. Source rows visually inspected, component isolation removes neighboring art, separate WebP files and per-file source crop/checksum manifests prepared in local packages Pawradise_Seat_Transitions.zip and Pawradise_Seated_Writing_Transitions.zip. Do not create these again. Binary import still blocked by local handoff, and identity IDs, seat pivots, physical contact and rendered transitions are not yet accepted. No generation credits used. Existing temple module binaries on main, commit 82f2a147a12ca7728c7280c0a25c6897a6d78bfd.

Priority remaining: upload recovered garden bench/wish plaque/brush and traveller frames; calibrate temple altar and stock as independent layers; implement book layout using existing journal and paper texture rather than redrawing; audit remaining identity-specific incense hold, fortune draw, bell strike, coin toss and wish hanging motion against archived art before generating. Preserve existing map/rail paintings and verify actual mobile first frames before proposing replacements. 

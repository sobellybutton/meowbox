# Fortune Valley incense interaction asset record

29 November 2026. Existing main inventory contains 948 image files including archive duplicates. Existing ritual props, altar, incense stock, smoke, seated/prayer/bow artwork, journal, home shells and furniture are to be reused. Do not recreate them.

New candidate: pink-haired original traveller, four full-body side-facing incense poses. Original Library file file_0000000068fc821188123fba74042fff, SHA256 0ac79a48c55986ef76183499e2f36b34ecb44e8e213f97a78b4b4a0206a53308. Source 2172x724 RGBA. Four isolated 256x384 transparent WebP frames with nominal foot anchor (110,372), equal source scale, no baked scenery. Local package Pawradise_Incense_Pink_Sequence.zip, with manifest and visual preview. Visually checked locally; binaries not yet transferred, runtime ID/scale/contact still needs verification. Incense is baked into hold/bow/place, suppress duplicate held-stick overlay in these phases; independent burner and smoke preserved.

| Phase | Source crop (l,t,r,b) | SHA256 |
|---|---|---|
| ready | 105,20,399,710 | 8082706ef84adc3766b496f9b34a31bcc894cb3b046c15624d6384239b32ecc9 |
| hold | 602,16,932,710 | 8c7d6cc55b6d0f7be0faab675375681a0eae144b91854f4e58dce547422aaf13 |
| bow | 1107,43,1512,710 | a74c32c9972679a2a0cbfd2ba8529f489db457f3d577c339e228e6c45dc858a2 |
| place | 1656,16,2072,710 | 74c7d7e5ee01e4acd71aff5edf3737c2fed06b138bad4b596ad28a12b09e0bb9 |

Two further generations returned unrelated composite scenes (file_00000000cbec8211b81f0ff6eb6702ea and file_00000000f1208211802d672b4fdac724). Reject both; do not import or regenerate the same scenes. Stop retries on this failure mode.

Next distinct gaps: original glasses/satchel, blue cap/headphones and blond green-jacket traveller full-body incense contact sequences (check original Library sources again first); verify actual bell striker, wish hanging and coin release contact frames against existing tap/strike assets. Do not claim live acceptance or require owner review for routine asset selection.

## Completed remaining incense sprite sheets

All three missing identity-specific sequences generated as separate transparent sheets, four action frames per character. Extracted 12 new separate 256x384 alpha WebP frames, using constant source scale .51 and nominal foot baseline/anchor (110,372). All frames decoded correctly with full alpha range. Contact sheet visually inspected. Reused existing four pink-haired frames byte-for-byte. Complete local package: Pawradise_Incense_All_Four_Travellers.zip (16 individual frames plus source/checksum manifest and preview). No need to generate incense poses again unless rendered gameplay exposes an actual defect.

| Character | Source Library file ID | Source SHA256 |
|---|---|---|
| cap-headphones | file_000000003f2c82118c98f1025e8bfd08 | 76df78752efa5172b5c9b1b83a52a4b2d0b7e830b0ed03458561e46db0e7108f |
| curly-glasses | file_00000000f30882119cb4cee0b2844ad2 | 4194552d0eeac6addd1b25b6e0f5f48358ebc7f5c7d640d99b4efd3f012d755e |
| blond-hiker | file_0000000085508211a5cb3ad9f7f21dd6 | f29bc2ce9d1896a804a570a0aaa864f213a31ddc402ddd40bf8f70177ee9da53 |

All are visual candidates, not gameplay accepted. Baked incense in hold/bow/place requires suppressing duplicate overlay; validate exact visible stick count, hand-to-burner contact, frame scale, source identity mapping and real mobile rendering. Binary files remain local, not uploaded. Prioritize bell contact, wish hanging and coin throw only after recovery comparison against existing art. No routine owner review required.

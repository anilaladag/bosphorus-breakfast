# Voyager jobs (only if connected)

Approved budget: **at most 900 credits in total, at most 60 per job.** Check `account_status` first and `estimate_generation` before each job. Stop at the budget. If there is no plan or there are no credits, skip this file without asking.

Work down the list. Start the first eight in checkpoint 0 and do not wait. Use the default 3D model unless `recommend_model` clearly names a better one for game assets.

Add this to every 3D prompt: *"Game-ready, real proportions, matte natural materials, clean silhouette, single object, no ground plane, no text, no logos."*

| # | File in `public/models/` | Prompt | Size |
|---|---|---|---|
| 1 | `rider.glb` | Friendly adult surfer standing on an invisible board, barefoot, knees slightly bent, one arm out for balance and one hand raised to the head, rolled sand-colored trousers, loose white shirt, coral life vest, short dark hair, generic face | 1.75 m high |
| 2 | `gull.glb` | Yellow-legged gull gliding with fully spread wings, cheeky expressive eyes, gray wings with black tips, yellow beak with a red spot | 1.3 m wide |
| 3 | `mosque.glb` | Ornate 19th century Ottoman baroque waterfront mosque, pale stone, square hall with one large dome, two slim minarets, very tall arched windows in two tiers, low two-storey entrance wing, small stone quay | 45 m high with minarets |
| 4 | `ferry.glb` | Classic white Istanbul commuter ferry, dark lower hull, two passenger decks with many windows, wheelhouse, open rear deck, one plain yellow funnel | 60 m long |
| 5 | `yali.glb` | Traditional Ottoman wooden waterside mansion, deep red-ochre timber, white window frames, two floors with projecting bays, wide eaves, stone boathouse arch at water level | 26 m wide |
| 6 | `foil.glb` | Electric hydrofoil surfboard, off-white rounded deck, slim mast and wing below | 1.7 m long |
| 7 | `guest.glb` | Friendly person sitting upright at a table, hands on the table, simple clothes, big readable eyebrows, generic face | 1.3 m high |
| 8 | `boat.glb` | Small painted wooden fishing rowboat with one seated fisherman holding a long rod | 5 m long |
| 9 | `jetski.glb` | Turquoise and gray personal watercraft | 3.3 m long |
| 10 | Music, `public/music/theme.mp3` | Playful instrumental in Hicaz mode, 9/8 rhythm, oud and clarinet, light hand percussion, sunny morning by the sea, 60 seconds, loopable, no vocals | 60 s |

**Before a model goes into the game**
- Over 20,000 triangles (mosque, ferry, mansion: 45,000) → `remesh_3d` if the budget allows, otherwise simplify locally with `@gltf-transform/cli`.
- Textures at most 1024 px, WebP, meshopt compression, file under 2 MB each.
- Correct size, origin at the base center, facing +z, standing on or floating at the right height.
- The gull needs moving wings: split the mesh at the shoulders or keep the code-built gull. A stiff gull is worse than a simple moving one.
- The rider may stay a single pose with leaning and springs. Keep the code-built rider if the model looks stiff from behind.
- Simit are always drawn by code because their number changes.

## Waterfront production assets

Six text-only jobs used Voyager GPT Image 2.6 Sunburst at 1024 × 1024. Each settled at 5 credits. No location photographs were input. Two paired WebP atlases supply the four wall elevations on existing meshes. The other two WebPs supply tiled roofs and the stone wall at the waterline. Together these files occupy 518,604 bytes.

The look of the European shore was checked against [an aerial view of Ortaköy](https://turkeynomad.com/most-livable-places-istanbul/). The [palace gardens](https://www.millisaraylar.gov.tr/Lokasyon/4/Beylerbeyi-Sarayi) inform the trees on the Asian shore. Individual balconies, garden walls and infill houses are illustrative.

1. Orthographic square seamless game texture, front elevation, fills the image edge to edge, no perspective. Close up perfectly flat facade of one elegant cream white painted wooden Istanbul Bosphorus yalı mansion. Exactly four columns and three rows of tall Turkish wooden sash windows, identical spacing. Blue grey glass, net curtains, pale blue shutters, delicate decorative white window frames and horizontal painted clapboard siding. Soft daylight, slight ambient occlusion, detailed and tactile miniature architectural model in a stylish video game. No sky, roof, ground, trees, people, signs, writing, logo or framing.
2. Orthographic square seamless game texture, front elevation, fills the image edge to edge, no perspective. A pale apricot 1970s apartment building facade in Istanbul with four floors of horizontally wide dark blue reflective windows in white frames, recessed open loggias, white metal balcony railings and scattered potted plants. A couple red rolled sun shades and one satellite dish. Soft daylight, slight ambient occlusion, detailed and tactile miniature architectural model in a stylish video game. No sky, roof, ground, trees, people, signs, writing, logo or framing.
3. Orthographic square seamless game texture, front elevation, fills the image edge to edge, no perspective. A 5-storey 1990s off-white Istanbul apartment block, long rows of dark blue glass windows with bright white thin mullions, cantilevered glazed balconies with little windows open, mustard yellow awnings and curtains, AC units. Soft daylight, slight ambient occlusion, detailed and tactile miniature architectural model in a stylish video game. No sky, roof, ground, trees, people, signs, writing, logo or framing.
4. Orthographic square seamless game texture, front elevation, fills the image edge to edge, no perspective. A cinnamon red painted wooden late Ottoman seaside townhouse in Istanbul, thin horizontal wooden siding, 3 rows and 5 columns of evenly spaced tall white-framed sash windows with lace curtains and carved white ornamental window trims and cornices and blue grey glass. Soft daylight, slight ambient occlusion, detailed and tactile miniature architectural model in a stylish video game. No sky, roof, ground, trees, people, signs, writing, logo or framing.
5. Orthographic square seamless game texture, front elevation, fills the image edge to edge, no perspective. Sun faded terracotta roof tiles viewed exactly from overhead. Warm coral clay barrel tiles in neat rows, soot and subtle speckling of lichen on the edges. 30 tiles wide by 24 rows. seamless repeating material texture. Soft daylight, slight ambient occlusion, detailed and tactile miniature architectural model in a stylish video game. No sky, roof, ground, trees, people, signs, writing, logo or framing.
6. Orthographic square seamless game texture, front elevation, fills the image edge to edge, no perspective. Light grey warm limestone quay wall in Istanbul, stacked large rectangular blocks in varied widths with narrow recessed mortar joints and salt weathering and fine cracks. 10 rows. Seamless repeating material texture. Soft daylight, slight ambient occlusion, detailed and tactile miniature architectural model in a stylish video game. No sky, roof, ground, trees, people, signs, writing, logo or framing.

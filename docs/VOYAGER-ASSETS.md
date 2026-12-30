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

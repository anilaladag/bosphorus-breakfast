# Rendering review

The [reference clip](https://x.com/Ryomenex/status/2138053908496871910) uses a clear foreground, illuminated edges, broken-up surfaces and layers of cooler distant scenery. I used these ideas for our waterfront. I did not use its imagery or characters as assets.

| Project reviewed | Decision |
| --- | --- |
| [Three.js](https://github.com/mrdoob/three.js) and [Water](https://github.com/mrdoob/three.js/blob/dev/examples/jsm/objects/Water.js) | Keep WebGL2. Mirror a second camera across sea level and draw a limited layer into a small buffer. |
| [React Three Fiber](https://github.com/pmndrs/react-three-fiber) and [Drei](https://github.com/pmndrs/drei) | Their React renderer and helper components would require a new scene lifecycle. Keep our existing frame clock. Use camera-facing leaf sprays and shared geometry. |
| [postprocessing](https://github.com/pmndrs/postprocessing) | Combine highlight glow, edge shading and depth blur in a single fullscreen draw. |
| [lil-gui](https://github.com/georgealways/lil-gui) | Useful for live tuning. The saved scene cameras provide repeatable comparisons without a public control panel. |
| [CCapture](https://github.com/spite/ccapture.js) | Use fixed frame numbers and offline sound in a dedicated Playwright and FFmpeg export. |
| [CozyWater](https://github.com/LeanEntropy/cozywater) | Distort the reflected scenery with the same moving normals that create glitter. Retain the simulation's own current, wake spacing and turn history. |
| [N8AO](https://github.com/N8python/n8ao) | Its half-resolution option illustrates the tradeoff in screen-space occlusion. Use soft contact patches for furniture and a depth comparison around each pixel in the existing lens. |
| [Vegetation](https://github.com/yomotsu/vegetation) | Layer batched sprays on irregular branches, with fewer silhouettes on lower settings. |
| [Three Geospatial](https://github.com/takram-design-engineering/three-geospatial) | Precomputed atmospheric scattering is appealing. Our short route uses directional mist, a seamless procedural cloud field and a sun halo. |

These are research references. The runtime still has one npm dependency, Three.js. All game geometry and shaders are local.

## Motion and legibility

The [Oxford flight study](https://ora.ox.ac.uk/objects/uuid%3Aa439bd30-3916-4fe9-ba06-c65fd1547048) informed the braking motion before touchdown. The curve is an animation for the game, not a measured gull trajectory. [Attack telegraphing](https://www.gamedeveloper.com/design/enemy-attacks-and-telegraphing) and [three-anime-style](https://github.com/xymeow/three-anime-style) informed the warning design. An outlined red signal follows the incoming side and stays visible over bright water. Restrict strong outlines to the signal so the rider and birds keep the same material as the rest of the scene.

# Browser measurements

Tested with Chromium on ANGLE (Apple, ANGLE Metal Renderer: Apple M2, Unspecified Version). The small viewport emulates touch on this same machine. It does not establish performance on a mid-range phone. Memory includes estimated render targets and buffers.

| Mode | Scene | Calls | Triangles | MiB | FPS | p90 ms |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| high 1920×1080 | hero | 124 | 605141 | 165 | 60.0 | 16.7 |
| high 1920×1080 | bridge | 108 | 527581 | 165 | 60.0 | 16.7 |
| high 1920×1080 | turn | 214 | 730461 | 165 | 60.0 | 16.7 |
| high 1920×1080 | table12 | 238 | 768023 | 165 | 60.0 | 16.7 |
| smooth 844×390 | hero | 112 | 539669 | 41 | 60.0 | 16.7 |
| smooth 844×390 | bridge | 96 | 475999 | 41 | 60.0 | 16.7 |
| smooth 844×390 | turn | 186 | 617729 | 41 | 60.0 | 16.7 |
| smooth 844×390 | table12 | 221 | 628371 | 41 | 60.0 | 16.7 |

With 35 ms latency and a 20 Mbit/s limit the high-quality title was ready in 762 ms. Music loads separately on interaction. Run `node scripts/measure.mjs` against the preview server to reproduce.

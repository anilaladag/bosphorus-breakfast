# Browser measurements

Tested with Chromium on ANGLE (Apple, ANGLE Metal Renderer: Apple M2, Unspecified Version). The small viewport emulates touch on this same machine. It does not establish performance on a mid-range phone. Memory includes estimated render targets and buffers.

| Mode | Scene | Calls | Triangles | MiB | FPS | p90 ms |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| high 1920×1080 | hero | 133 | 695721 | 163 | 60.0 | 16.7 |
| high 1920×1080 | bridge | 122 | 678985 | 163 | 60.0 | 16.7 |
| high 1920×1080 | turn | 217 | 817333 | 163 | 60.0 | 16.7 |
| high 1920×1080 | table12 | 236 | 835087 | 163 | 60.0 | 16.7 |
| smooth 844×390 | hero | 122 | 633531 | 40 | 60.0 | 16.7 |
| smooth 844×390 | bridge | 110 | 609199 | 40 | 60.0 | 16.7 |
| smooth 844×390 | turn | 189 | 686397 | 40 | 60.0 | 16.7 |
| smooth 844×390 | table12 | 219 | 690505 | 40 | 60.0 | 16.7 |

With 35 ms latency and a 20 Mbit/s limit the high-quality title was ready in 1,169 ms. Music loads separately on interaction. Run `node scripts/measure.mjs` against the preview server to reproduce.

The additional café tables appear with saved deliveries. With all four occupied tables visible the 1920 × 1080 result view used 244 calls, 870,863 triangles and about 163 MiB. Run `node scripts/check-tables.mjs` against the preview server to check the first and fourth delivery at five sizes.

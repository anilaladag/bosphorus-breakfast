# Browser measurements

Tested with Chromium on ANGLE (Apple, ANGLE Metal Renderer: Apple M2, Unspecified Version). The small viewport emulates touch on this same machine. It does not establish performance on a mid-range phone. Memory includes estimated render targets and buffers.

| Mode | Scene | Calls | Triangles | MiB | FPS | p90 ms |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| high 1920×1080 | hero | 135 | 629069 | 166 | 60.0 | 16.7 |
| high 1920×1080 | bridge | 120 | 586721 | 166 | 60.0 | 16.7 |
| high 1920×1080 | turn | 215 | 730813 | 166 | 60.0 | 16.7 |
| high 1920×1080 | table12 | 238 | 768023 | 166 | 60.0 | 16.7 |
| smooth 844×390 | hero | 124 | 565777 | 42 | 60.0 | 16.7 |
| smooth 844×390 | bridge | 108 | 535467 | 42 | 60.0 | 16.7 |
| smooth 844×390 | turn | 187 | 618409 | 42 | 60.0 | 16.7 |
| smooth 844×390 | table12 | 221 | 628371 | 42 | 60.0 | 16.7 |

With 35 ms latency and a 20 Mbit/s limit the high-quality title was ready in 810 ms. Music loads separately on interaction. Run `node scripts/measure.mjs` against the preview server to reproduce.

The additional café tables appear with saved deliveries. With all four occupied tables visible the 1920 × 1080 result view used 246 calls, 803,799 triangles and about 166 MiB. Run `node scripts/check-tables.mjs` against the preview server to check the first and fourth delivery at five sizes.

# Browser measurements

## Crossing with adaptive quality

The full ride test uses Chromium on Apple M2 Metal, a 1440 × 900 viewport and a device pixel ratio of 2. The pilot drives in real time and collects browser frame intervals in five-second segments. Each pass includes 12 simit and 3,100 points. These are individual runs. Other applications and system load can change the results.

| Build | Frames | Over 25 ms | Over 50 ms | p90 ms | p99 ms | Worst ms |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Previous | 4825 | 729 (15.1%) | 19 | 33.3 | 33.4 | 1400 |
| Optimised | 5312 | 68 (1.3%) | 9 | 16.7 | 33.3 | 166.7 |

Run `node scripts/ride-profile.mjs` against the production preview server. For a clean measurement, run the interactive browser tests separately. The adaptive renderer caps the size of the backing buffer and reduces the number of samples in the lens on Balanced and Smooth. A slow period in both halves of a two-second window triggers a single step down. Manual quality changes hold for the rest of the session.

## Previous release, fixed scenes

Tested with Chromium on ANGLE (Apple, ANGLE Metal Renderer: Apple M2, Unspecified Version). The small viewport emulates touch on this same machine. It does not establish performance on a mid-range phone. Memory includes estimated render targets and buffers.

| Mode | Scene | Calls | Triangles | MiB | FPS | p90 ms |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| high 1920×1080 | hero | 136 | 657555 | 179 | 60.0 | 16.7 |
| high 1920×1080 | bridge | 127 | 643077 | 179 | 59.7 | 16.7 |
| high 1920×1080 | turn | 224 | 810021 | 179 | 60.0 | 16.7 |
| high 1920×1080 | table12 | 241 | 831761 | 179 | 59.3 | 16.7 |
| smooth 844×390 | hero | 126 | 596297 | 55 | 60.0 | 16.7 |
| smooth 844×390 | bridge | 114 | 571965 | 55 | 60.0 | 16.7 |
| smooth 844×390 | turn | 194 | 646865 | 55 | 60.0 | 16.7 |
| smooth 844×390 | table12 | 222 | 655685 | 55 | 60.0 | 16.7 |

With 35 ms latency and a 20 Mbit/s limit the high-quality title was ready in 2,852 ms. Music loads separately on interaction. The full build is 4,938,762 bytes. Run `node scripts/measure.mjs` against the preview server to reproduce.

The additional café tables appear with saved deliveries. With all four occupied tables visible the 1920 × 1080 result view used 243 calls, 867,537 triangles and about 179 MiB. Run `node scripts/check-tables.mjs` against the preview server to check the first and fourth delivery at five sizes.

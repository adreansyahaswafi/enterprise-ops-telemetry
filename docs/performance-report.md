# Performance report

## Environment

The stress test table and the "before and after" comparison below were measured before the visual
redesign. The optimized build was measured again afterwards (see "After the redesign").

|         |                                                       |
| ------- | ----------------------------------------------------- |
| Machine | Apple M3 Pro, 18 GB, macOS 26.5.1                     |
| Browser | Chrome 159, **headless**, 1360 × 860                  |
| Build   | Vite **development** server (React development build) |
| API     | Local mock with 300 ms simulated latency              |
| Dataset | 10,000 equipment, 30 days of history each             |

Development builds are slower than production builds, so these figures are conservative for React.
Headless Chrome on a fast laptop is not representative of a low-end device.

## Stress test: 1,000 events per second for 30 seconds

Each run delivers about 30,000 events, including about 3% repeats and some out-of-order events.

| Measure                                 | Monitoring page                    | Equipment table, 10,000 rows |
| --------------------------------------- | ---------------------------------- | ---------------------------- |
| Average frame rate                      | 60 fps                             | 59.6 fps                     |
| Worst frame                             | 17 ms                              | 33 ms                        |
| Long tasks (over 50 ms)                 | 0                                  | 2, longest 52 ms             |
| Sort click until applied, during stress | not measured                       | 126 ms                       |
| Writing one batch to the cache          | 2 to 4 ms, with 10,000 rows cached |                              |

### Memory

Heap after forced garbage collection, 10,000-row table open:

| Point                    | Heap    |
| ------------------------ | ------- |
| Live feed at normal rate | 42.9 MB |
| After stress run 1       | 72.5 MB |
| After stress run 2       | 72.8 MB |
| After stress run 3       | 73.0 MB |

The heap rises once and then stays level, which does not indicate a leak over three runs. A longer
soak test has not been run. The cause of the first increase has not been profiled.

## How the load is kept small

- **Batching:** events are collected and applied every 500 ms, not one by one.
- **Coalescing:** only the latest event per equipment in a batch reaches the cache.
- **Bounded memory:** at most 10,000 event ids, one timestamp per equipment, 20 recent events.
- **Stable identity:** rows without an event keep the same object, and an unaffected page is not
  replaced.
- **Virtualization:** above 100 rows only the visible window is in the DOM (about 23 rows).
- **Server aggregation:** the browser never processes the 300,000 history points.

## Table and loading

| Measure                                           | Result                                  |
| ------------------------------------------------- | --------------------------------------- |
| Switching to 10,000 rows (request, parse, render) | about 540 ms                            |
| Response size for 10,000 rows                     | 2.1 MB, uncompressed                    |
| Dashboard requests in the browser                 | 306 to 392 ms, including 300 ms latency |

## Before and after

Production build, headless Chromium 161, 10,000-row table during the 30-second stress test. Each
"before" variant removes one optimization from a copy of the project.

| Measure                  | Optimized  | Without virtualization | Without batching |
| ------------------------ | ---------- | ---------------------- | ---------------- |
| Rows in the DOM          | 23         | 10,000                 | 23               |
| Switch to 10,000 rows    | 407 ms     | 1,333 ms               | 403 ms           |
| Average frame rate       | 60 fps     | 17.5 fps               | 33.3 fps         |
| Worst frame              | 17 ms      | 433 ms                 | 117 ms           |
| Long tasks               | 0          | 169                    | 145              |
| Total blocking time      | 0 ms       | 13,611 ms              | 4,955 ms         |
| Sort click during stress | 53 ms      | 2,656 ms               | 98 ms            |
| Heap before / after      | 37 / 68 MB | 204 / 287 MB           | 37 / 69 MB       |

"Without batching" writes every event to the cache as it arrives. Each variant was measured once.
Screenshots taken during the runs are in `docs/performance/`.

### With the CPU slowed 4 times

The same runs with Chrome's CPU throttling, closer to a modest laptop.

| Measure                  | Optimized | Without virtualization | Without batching |
| ------------------------ | --------- | ---------------------- | ---------------- |
| Switch to 10,000 rows    | 479 ms    | 4,259 ms               | 483 ms           |
| Average frame rate       | 59.7 fps  | 3.8 fps                | 14 fps           |
| Worst frame              | 83 ms     | 1,600 ms               | 433 ms           |
| Long tasks               | 0         | 80                     | 320              |
| Total blocking time      | 0 ms      | 37,917 ms              | 37,698 ms        |
| Sort click during stress | 104 ms    | 20.7 s                 | 49.7 s           |

The two slower variants could not keep up: their measurement windows stretched from 25 to 46 and
75 seconds, so their totals and frame rates are not over the same period as the optimized run.

## After the redesign

The optimized production build with the current interface, measured with `npm run measure` under the
same conditions (10,000-row table, 30-second stress test, one run each).

| Measure                  | No throttling | CPU slowed 4 times |
| ------------------------ | ------------- | ------------------ |
| Rows in the DOM          | 23            | 23                 |
| Switch to 10,000 rows    | 408 ms        | 533 ms             |
| Average frame rate       | 60 fps        | 59.8 fps           |
| Worst frame              | 17 ms         | 33 ms              |
| Long tasks               | 0             | 0                  |
| Sort click during stress | 67 ms         | 83 ms              |
| Heap before / after      | 37 / 69 MB    | 37 / 69 MB         |

The screenshots in `docs/performance/` show the earlier interface.

## Bundle

Production build, largest chunks: entry 608 kB (195 kB gzip), charts 427 kB (120 kB gzip). Pages are
lazy-loaded, but the entry chunk is still above Vite's 500 kB warning.

## Still to do

- A CPU profile of the optimized build, to explain the heap increase after the first run.
- Reduce the entry chunk.

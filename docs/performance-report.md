# Performance report

## Environment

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

## Bundle

Production build, largest chunks: entry 523 kB (165 kB gzip), charts 356 kB (103 kB gzip). Pages are
lazy-loaded, but the entry chunk is still above Vite's 500 kB warning.

## Still to do

- Before-and-after comparison (batching off, virtualization off) with profiling evidence.
- The same measurements on a production build.
- Reduce the entry chunk.
- Put the measurement scripts in the repository so that the figures can be reproduced.

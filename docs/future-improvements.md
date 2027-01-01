# Known limitations and future improvements

## Limitations

- Authentication is simulated, and all mock data is lost when the API restarts.
- Bulk actions overwrite without a version check.
- Live updates change values in place. A row does not move or disappear when it stops matching the
  current sort or filter until the next fetch.
- Analytics filters are not in the URL, so they reset when you leave the page.
- Parts of the design mockups are not built: report export, comparison with the previous period,
  target benchmarks, a global site filter and fields that the data does not have.
- The dark theme has not been checked for contrast.
- Warning alerts are derived when a record is opened. Only critical alerts raise a notification.
- The stress test broadcasts to every connected client.
- The entry bundle is above 500 kB before compression.
- Accessibility follows labels, roles and keyboard support, but has not been audited.

## Technical debt

- `monitoringStore` imports types from higher layers; they belong in `types/`.
- The simulator and the derived status history are enough for a demo, not a model of real
  equipment.

## Next steps

1. Split the entry bundle and compress API responses.
2. Add CI running type check, lint, tests, coverage and end-to-end tests.
3. Put all filters in the URL.
4. Replace simulated login with Entra ID (see `security-considerations.md`).
5. Add automated accessibility checks and a longer memory soak test.

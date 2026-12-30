# The form went through. The reply didn't.

A visitor submits a workshop request. The database saves it. The HTTP handler fails just before it can return a success response. When the form service tries again, should the inbox show two requests?

I built a small Node receiver to test that sequence locally. It accepts synthetic events in two formats, [Tally](https://tally.so/help/webhooks) and [Webflow](https://developers.webflow.com/data/docs/working-with-webhooks). Each submission should produce one inbox record and one routing record. The retry after the simulated lost reply found both and returned a duplicate acknowledgement. A separate test failed **before** storage. Its retry had to create the pair.

## Where the wait came from

In the first burst, eight of twelve simultaneous requests returned a storage error. The Firestore emulator had aborted eight writes on lock timeout. I added a bounded retry and a read of both records after contention. That fixed the result. The control below still took about two seconds to finish a burst.

Next I let overlapping requests for the same submission and choice wait on one promise. A change of choice has to go through its own check. Finally I split each burst between two HTTP listeners with independent maps, six requests per listener.

| Run | Calls to staging | Emulator aborts | Median burst | 95th percentile |
|---|---:|---:|---:|---:|
| Separate calls, with retry | 877 | 559 | 2,078 ms | 2,092 ms |
| Shared promise | 85 | 0 | 9 ms | 14 ms |
| Shared promise, repeat | 85 | 0 | 9 ms | 15 ms |
| Two independent maps | 157 | 0 | 12.5 ms | 24 ms |

Each run sent 910 local HTTP requests. The timing columns cover 72 groups of twelve overlapping requests. The clock starts before the first send and stops after all twelve replies. The count columns cover the full run. Staging calls count entries into the storage adapter, which can issue further requests internally.

These times describe one Windows machine running Node 26.15.1 and [Firestore emulator](https://firebase.google.com/docs/emulator-suite/connect_firestore) 1.23.0. The two listeners shared a Node process. None of these measurements predict hosted throughput.

## What the test checked

- Every burst produced one creation and eleven duplicate acknowledgements. Reusing a submission ID across providers kept the cases separate. Altering a route for an existing key returned a conflict.
- Thirty-one invalid, test or unconsented requests left both collections empty. Only source, route and opaque keys went into the stored rows. The inputs and signing keys were generated locally.
- After the bursts and four recovery cases, both collections held 76 documents. The test compared the ID, fields and route of every document.
- Finally I prefilled only the routing record for a new key and submitted the corresponding form. Both creates belonged to [one atomic commit](https://firebase.google.com/docs/firestore/reference/rest/v1/projects.databases.documents/commit) with create-only conditions. The conflict did not leave a new inbox row or alter the existing route.

[Measurements and response counts](runs.json) include every burst time, in the order shown by the `order` array. Run `node overlap.mjs` for the [in-memory part of the check](overlap.mjs). It exercises overlap, a separate conflicting choice and recovery from a shared failure. The local HTTP harness and Firestore adapter are separate from this small example.

Synthetic integration study · 30 December 2026 · [Muguett-DBY](https://github.com/Muguett-DBY). Codex assisted with implementation, testing and writing. No customer data, hosted resources or live form submissions.

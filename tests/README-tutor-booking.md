# Private tutoring — Firestore rules tests

`tutor-booking.rules.test.mjs` tests `../firestore.rules` with
[`@firebase/rules-unit-testing`](https://firebase.google.com/docs/rules/unit-tests)
and Node's built-in test runner (`node:test`). It covers the tutoring
workflow end to end at the rules level: student request creation, guardian
privacy (other students and teachers can never read the private doc), admin
approval publishing the sanitised public copy, teacher visibility before /
after approval, competing teacher claims, teacher proposal, admin
confirmation, the student seeing the meeting link only after confirmation,
non-admins being blocked from admin actions, forbidden-field / role
escalation attempts, and the pre-existing `users` / `courses` rules.

## Prerequisites

- Node.js 18+ (for `node:test` and ES modules)
- A JDK (Java 11+) — the Firestore emulator is a Java program
- Dev dependencies (not yet in this repo's `package.json`; install locally):

```bash
npm install --save-dev firebase @firebase/rules-unit-testing firebase-tools
```

- A `firebase.json` pointing at the rules file. If the repo does not have
  one yet, this minimal version is enough for the tests:

```json
{
  "firestore": { "rules": "firestore.rules" },
  "emulators": {
    "firestore": { "host": "127.0.0.1", "port": 8080 },
    "ui": { "enabled": false }
  }
}
```

## Run

From the repo root:

```bash
npx firebase emulators:exec --only firestore --project demo-bit-by-bit \
  "node --test tests/tutor-booking.rules.test.mjs"
```

`emulators:exec` starts the Firestore emulator, sets
`FIRESTORE_EMULATOR_HOST` for the test process, runs the tests, and shuts
the emulator down. The `demo-` project id guarantees no real Firebase
project is touched.

To run against an emulator you started yourself
(`npx firebase emulators:start --only firestore`):

```bash
FIRESTORE_EMULATOR_HOST=127.0.0.1:8080 \
  node --test tests/tutor-booking.rules.test.mjs
```

## Notes

- Each test starts from a cleared emulator seeded with `settings/app`
  (`adminUid`), two students, two teachers, and two courses (one published,
  one draft). Seeding uses `withSecurityRulesDisabled`.
- The competing-claim test simulates the two claims sequentially: the first
  succeeds and the second is rejected because the status is no longer
  `available`. The real client must still perform the claim inside a
  Firestore **transaction** (read → check `status == 'available'` → update)
  so two simultaneous claims are serialised and the loser retries against
  the new state instead of racing.
- Timestamps in client writes must be `serverTimestamp()`; the rules require
  `createdAt` / `updatedAt` (and `claimedAt` / `completedAt`) to equal
  `request.time`.

# Firebase administrator provisioning

Administrator roles are provisioned only through the local `set:admin` CLI.
There is no public administrator registration endpoint, Cloud Function, or
deployment step.

## Requirements

- Bun must be installed to run the one-off TypeScript CLI.
- Use credentials for the Firebase project `oracle-screener`.
- Securely inject the service-account JSON through
  `FIREBASE_SERVICE_ACCOUNT_JSON`. The CLI reads no credential file, never uses
  a `VITE_` variable, and never prints credential contents.
- The target Firebase Authentication user must already exist.
- The allowed roles are `super_admin`, `admin`, `professional_reviewer`, and
  `evidence_moderator`.
- `super_admin` is restricted to the approved bootstrap UID
  `HdZrmjUY8If9VyM8QBU7kYeSNjx1`.
- Existing custom claims are preserved; the `role` claim is added or replaced.

## Usage

Run the CLI in an environment where `FIREBASE_SERVICE_ACCOUNT_JSON` has been
securely injected:

```sh
npm run set:admin -- <firebase-auth-uid> <role>
```

The command validates the project, UID, and role before writing claims. Do not
place service-account JSON in `.env.local`, source files, command history, or
Vite environment variables.

## Security notes

The Firebase Admin SDK is imported only by `scripts/set-admin-claim.ts`. The
shared provisioning helper enforces the project, role allowlist, and bootstrap
UID restrictions; it also fetches the Auth user before updating claims.
Provisioning is a local CLI operation and does not require Cloud Functions or
a Firebase Blaze upgrade.

Removing `.env.local` from Git's index does not remove prior commits from Git
history. The file contains Firebase client configuration, which is not a
service-account private key. If a service-account key or another private
credential was ever committed, revoke and rotate it separately; do not rewrite
history as a substitute for credential rotation.

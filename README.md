# A magic-link matter intake for legal storefronts

I build storefronts, so I treat a legal intake like a checkout: collect the minimum details, give the buyer a clear next action, and keep the receipt trail. This TypeScript example opens a matter, sends a passwordless sign-in message, delivers a signed document, and sends a deadline follow-up.

The runnable path uses Infrai with one `INFRAI_API_KEY` and one base URL for both authentication and email. The client reads the `{ok, data, error, metadata}` envelope before deciding whether a request succeeded. A rejected envelope becomes an exception with its code and HTTP status, while a 429 uses `Retry-After` or exponential backoff.

## Run the storefront-shaped flow

Install TypeScript, then set the key and the contact fields:

```sh
export INFRAI_API_KEY="your-key"
export MATTER_EMAIL="client@example.com"
npm run start
```

The script creates a user from the matter email, creates a session with the returned `user_id`, then sends three concrete messages through `email.send`. The default values make the route easy to inspect; `MATTER_REFERENCE`, `SIGNED_DOCUMENT_URL`, and `MATTER_DEADLINE` can replace them for a real intake. Successful output contains the three `message_id` values.

The focused business test checks the deadline subject for input `cart-legal-042` and expects `Deadline follow-up for cart-legal-042`:

```sh
npm test
```

## ADR: why this shape

### Decision

Use a small domain function, `openMatter`, with a typed input and a thin fetch client. The function owns the order of operations: user, session, sign-in message, signed-document message, then deadline message. That order is visible enough to review beside a checkout workflow.

### Options considered

Clerk would provide a hosted identity surface, but this example would then need a separate email integration for the document and follow-up messages. Supabase would combine more persistence concerns with authentication and still leave the delivery path as another boundary. Direct calls keep the example’s contract visible and use the same key and base URL for both capability groups.

### Trade-offs

The example intentionally stops at the service boundary: it does not render a browser page or store matter records. In return, the request bodies are easy to audit, writes carry a client-supplied `idempotency_key`, and the integration is runnable from a Node process without an SDK. The signed document URL is treated as an application-owned value and placed in the delivery message.

## Files that matter

`src/matter-intake.ts` is the application entry point. `src/infrai_client.ts` contains envelope decoding and retry behavior. `src/matter-intake.test.ts` protects the deadline decision rather than merely checking that a helper exists.

This is an architecture example, not a complete legal records system: production code should add its own persistence, authorization policy, and URL lifecycle around the same boundary.

## Before you deploy: Magic Link Legaltech Typescript A

Above is the happy path. The production checklist: The details below apply to Magic Link Legaltech Typescript A.

**Account & key**

**Magic Link Legaltech Typescript A:** Grab a key at the [Infrai console](https://infrai.cc) — one key and one bill across AI, email, storage and the rest, all plain REST. Billing & account docs: https://docs.infrai.cc.

**Magic Link Legaltech Typescript A: Email deliverability (required for real sending)**
- **Magic Link Legaltech Typescript A:** By default mail goes through a **shared** verified sender — fine for tests, but generic From + limited volume + shared reputation.
- **Magic Link Legaltech Typescript A:** For production, verify **your own** domain: `POST /v1/email/domain/verify` with `{"domain":"mail.yourco.com"}`, add the returned **SPF / DKIM / DMARC** DNS records, then send with `from: "you@mail.yourco.com"`.
- **Magic Link Legaltech Typescript A:** Use a dedicated subdomain and **warm it up** (ramp volume over days) to protect deliverability.

## The idea in one minute

Backend security comes down to three questions, asked on every request. Who is calling (authentication)? What may they do (authorisation)? And is this particular object theirs (object-level authorisation)? Most real breaches come from the third question being skipped. The login worked, and the endpoint `GET /invoices/1841` returned any invoice to any signed-in user.

Design for three facts: input is hostile, secrets leak, and a token will sometimes be stolen. Then make each of those events cost as little as possible.

## How it works

Authentication and authorisation happen in different places and must not be mixed. Authentication turns a credential into an identity. Authorisation decides, for each action on each resource, whether this identity may do it. OAuth 2.0 (RFC 6749) issues an access token that says what a client may do on a user's behalf. It does not say who the user is. OpenID Connect adds an ID token, a signed statement about the user's identity, on top of OAuth 2.0.

The owner check belongs in the service that owns the data, next to the query:

```text
GET /invoices/1841
1. verify the token: signature, issuer, audience, expiry, algorithm
2. subject = token.sub
3. SELECT ... FROM invoices WHERE id = 1841 AND account_id = <account of subject>
4. no row -> 404, so the response does not reveal that the invoice exists
```

A JWT is signed, not encrypted. Anyone who holds it can read its claims, and the signature only proves who issued it and that it was not changed. Pin the algorithm you expect in configuration, never accept `none`, and check `iss`, `aud` and `exp`. Revocation is the weak point: a valid JWT works until it expires. Keep lifetimes short, and check a session or a revocation list for sensitive actions.

Secrets belong in a secret manager, injected at run time. They never go into the repository, the image or a log, and they are rotated on a schedule and after any exposure.

## Choices and trade-offs

| Option | What it costs | Choose it when |
| --- | --- | --- |
| Server-side session | A lookup on each request, and state to scale | You need instant revocation and the client is a browser |
| JWT access token | Revocation waits for expiry | Many services verify tokens locally and short lifetimes are acceptable |
| OAuth 2.0 with PKCE | More moving parts in the client | A public client, such as a mobile or single-page app, signs users in |
| Client credentials | The client holds a secret that must be guarded | A service calls another service with no user present |
| Central policy engine (for example, Open Policy Agent) | One more component to run and test | Rules are complex and shared by many services |

## Where it breaks

- **Broken object-level authorisation.** A user changes `/invoices/1841` to `/invoices/1842` and reads someone else's invoice. Cause: the query filters by ID only. Fix: filter by owner in the same query, and test with two accounts.
- **SSRF through a URL feature.** An import feature fetches any URL the user gives, and the request reaches the cloud metadata address and returns credentials. Cause: the server makes requests on the user's behalf without limits. Fix: an allow list of hosts, a check of the resolved address against private ranges, and no redirects to unlisted hosts.
- **JWT accepted with the wrong algorithm.** A service trusts the `alg` header and accepts a token signed with a key it should not accept. Cause: the library takes the algorithm from the token. Fix: pin the expected algorithm in configuration.
- **A token in a log.** A debug line prints the full request, including the Authorization header. Fix: redact that header in the logging middleware, and scan logs for token patterns.
- **Old token after a password change.** The stolen token keeps working for days. Fix: a session version that changes on password reset, checked on sensitive endpoints.

## What AI gets wrong here

- It writes an endpoint that loads an object by ID and returns it. Ask it to show the query that includes the owner, and test with a second account.
- It decodes a JWT without verifying its signature, because the example used a decoder. Check that the code verifies the signature with a pinned algorithm and a known key.
- It stores the access token in localStorage without weighing script-injection risk. Check the storage choice against the threat model of the client.
- It fetches any URL "for convenience". Check every outbound request built from user input against an allow list.
- It names a library option that is deprecated or does not exist. Check the name in the library's own documentation.

## In the interview

Start by naming the assets and the actors: which data is valuable, and who should reach it. Walk one request through the three questions. For sign-in, name the flow (authorisation code with PKCE for apps), where tokens live, and how they expire and get revoked. For data, say where the owner check runs and how it is tested. If the service fetches URLs, mention SSRF and the allow list. Close with how you would notice a breach early: audit logs on access to sensitive records, and alerts on unusual volume.

## The idea in one minute

An API is a contract that other teams build against, so its hardest parts are the ones that change over time: retries, pages, errors and new fields. A good design makes the common path obvious and makes the failure path safe. The client should be able to retry a request without doing the work twice, read a list without missing rows, and tell from the status code and body what went wrong.

Start from resources, not from endpoints named after actions. A `transfer` is a thing you can create, read and list. "POST /transfers" says what happened; "POST /doTransfer" says how the code is organised.

## How it works

A safe create call carries an idempotency key, so a retry after a timeout does not move money twice. The server stores the key with the result and returns the stored result for a repeat.

```http
POST /v1/transfers HTTP/1.1
Idempotency-Key: 7c9e2f1a-3b4d-4e5f-8a6b-1d2c3e4f5a6b
Content-Type: application/json

{"from": "acc_1", "to": "acc_2", "amount": 1250, "currency": "EUR"}
```

When the business rule fails, the response uses one error shape for every endpoint. RFC 9457 defines this "problem details" format and replaces RFC 7807:

```http
HTTP/1.1 422 Unprocessable Content
Content-Type: application/problem+json

{"type": "https://api.example.com/problems/insufficient-funds",
 "title": "Insufficient funds",
 "status": 422,
 "detail": "Balance is 1000 EUR; the transfer needs 1250 EUR.",
 "instance": "/v1/transfers/req_8h2"}
```

Use the status code for the class of outcome: 201 with a `Location` header for a new resource, 204 for success with no body, 401 when the caller is not authenticated, 403 when it is authenticated but not allowed, 404 for a missing resource, 409 for a state conflict, 422 for a valid request the business rules reject, and 429 when a rate limit applies. Amounts in money APIs are usually integers in minor units, so 1250 means 12.50 EUR.

## Choices and trade-offs

| Choice | What it costs | Choose it when |
| --- | --- | --- |
| Offset pagination | Deep pages get slow, and inserts shift rows between pages | The list is small, static, or the user needs a page number |
| Cursor pagination | No page jumping, and the cursor is opaque to clients | Lists change while users read them, or they are large |
| REST over JSON | Over-fetching, and many round trips for related data | Public or partner APIs with resource-shaped data |
| GraphQL | Caching is harder, and query cost needs limits | Many clients need different shapes from one endpoint |
| gRPC with protobuf | Less browser-friendly, and the tooling is heavier | Typed, low-latency calls between your own services |
| Webhooks | Receivers must handle duplicates and downtime | Other systems must learn about events without polling |

Cursor pagination encodes the position of the last row you returned. In SQL the query uses a keyset, such as `WHERE (created_at, id) < (?, ?) ORDER BY created_at DESC, id DESC LIMIT 50`. The `id` breaks ties, so rows with the same timestamp are not skipped.

## Where it breaks

- **A retried POST creates two records.** Symptom: duplicate charges after a network timeout. Cause: the server has no memory of the first attempt. Fix: store the idempotency key with the response, scope it to the account, and expire it after a stated window.
- **Offset pages skip or repeat rows.** Symptom: a user scrolling a changing feed sees the same item twice. Cause: an insert before the offset moves every later row. Fix: cursor pagination on a stable sort key.
- **A breaking change to a shared field.** Symptom: old mobile clients crash after a release. Cause: a field was renamed or changed type. Fix: add the new field, keep the old one for a deprecation period, and announce its end with a `Sunset` header (RFC 8594).
- **Webhook receivers process events twice.** Symptom: a customer is emailed twice. Cause: delivery is at least once, so retries repeat events. Fix: give each event an id and have the receiver ignore an id it has seen.

## What AI gets wrong here

- **It returns 200 with an error in the body.** Catch it with a test per error case that asserts the status code.
- **It treats POST and PUT as interchangeable.** Under RFC 9110, PUT is idempotent and POST is not. Catch it by checking the method for each operation.
- **It uses offset pagination for every list.** Catch it with a test that inserts a row between two page requests.
- **It generates an OpenAPI file from the code and calls that the design.** Catch it by reviewing the contract before implementation, then running a contract test against the server.
- **It invents header names or RFC numbers.** Catch it by checking the RFC text for each name you plan to ship.

## In the interview

Answer in about 75 seconds in four steps. Name the resources and the operations a client needs. Describe the create path with its idempotency key. Describe one failure with the error shape and the status code. Close with compatibility: how you would add a field, and how you would retire one.

When asked to pick between REST, gRPC and GraphQL, do not name a winner first. Name the clients, the latency and the team that will maintain the contract, then choose.

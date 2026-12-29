## The idea in one minute

When a customer pays, two systems must agree. The payment provider charges the card, and your database records the order. They do not share one transaction. A request can time out after the provider has already charged the card. A webhook can arrive twice, or after a later event. The design question is whether each step can run again safely, and whether your record still matches the provider's. Three tools carry most of the work: idempotency keys, signed webhooks applied once per event, and reconciliation. Card numbers should never reach your own servers, because that brings the whole card environment into PCI DSS scope.

## How it works

One order, one attempt:

```text
1. Save order 42 as pending, and store the key "order-42-try-1" with it
2. Send create-payment with Idempotency-Key "order-42-try-1", amount 1099, currency EUR
   The request times out, but the provider already charged the card
3. Retry with the same key. The provider returns the saved result, with no second charge
4. The provider sends a signed webhook, payment_intent.succeeded, with a Stripe-Signature header
5. Your handler verifies the signature on the raw body, then in one transaction
   inserts the event id if it is new, locks order 42, and moves pending to paid
6. A duplicate delivery finds the event id and changes nothing
7. Nightly, compare the provider's payments with your orders by id and amount
```

```python
def handle_event(raw_body: bytes, signature: str) -> int:
    if not verify_signature(raw_body, signature):
        return 400
    event = json.loads(raw_body)
    with db.transaction():
        if not db.insert_if_absent("processed_events", event["id"]):
            return 200
        order = db.get_order(event["data"]["object"]["metadata"]["order_id"], lock=True)
        if event["type"] == "payment_intent.succeeded" and order.status == "pending":
            order.status = "paid"
    return 200
```

## Choices and trade-offs

| Option | What it costs | Choose it when |
| --- | --- | --- |
| Hosted checkout, a provider page or redirect | Less control of the page, and a redirect to handle | You want card data kept out of your systems |
| Embedded fields served by the provider | More front-end work, and the layout must fit the provider's fields | You need your own layout, but still must not handle card numbers |
| Your own card form that posts to your API | Full PCI DSS scope, more than 300 controls by Stripe's count | Almost never, and only with an audit plan in place |
| One idempotency key per attempt | A stored key and its saved result for each attempt | Any create or charge request that a timeout could repeat |
| Webhook as the signal that state changed | Late, repeated and unordered events you must handle | The state changes after the customer's browser has gone |
| Polling the API | Extra load and delay | A fallback when a webhook is missed |
| Nightly reconciliation | Gaps appear a day late | Always. It catches what keys and webhooks miss |

## Where it breaks

- **Double charge after a timeout.** The client retries the create call with no key, so the provider holds two attempts. Cause: the retry looks like a new request. Fix: one key per order attempt, stored before the call and reused on each retry. A reused key with a different payload must be rejected.
- **A bug stops deliveries.** A handler returns 500 for one event type. The provider retries for up to three days in live mode, then it stops retrying that event. Cause: no alert on failed deliveries. Fix: alert on failed deliveries, and fix the handler.
- **A late event moves the order backwards.** A refund event is applied after a success event, and the code sets the status from the event alone. Fix: a state guard that reads the current status, and an API read when unclear.
- **Every signature check fails.** A JSON middleware parses and writes the body again, so the HMAC no longer matches. The team disables verification, which lets anyone post a fake paid event. Fix: verify on the raw bytes.
- **Money in floats.** Amounts are stored as floats, so totals drift by a cent. Fix: integer minor units with a currency code beside each amount.
- **Refunds that are not in the ledger.** A partial refund exists at the provider but not in your records, so the order shows the full amount as kept. Fix: a refund table, checked in reconciliation.

## What AI gets wrong here

- It builds a card form that posts the card number to its own API "so we control the flow". Check which server first receives the card number. If it is yours, stop.
- It creates a new random idempotency key inside the retry loop. Check that the key is created once and sent unchanged on every retry.
- It parses the JSON and then verifies the signature against the re-serialised string. Check that the verification receives the raw bytes.
- It orders events by their created timestamp. Check the provider's rule: Stripe says not to use created to determine event order.
- It stores amounts as floats. Check that the amount is an integer in the minor unit, and that the currency is stored with it.
- It marks the order paid from the success page. Check that the paid state comes from a verified webhook or a server-side read of the payment.

## In the interview

Spend 60 to 90 seconds. Start with the risk: "A payment crosses two systems with no shared transaction, so I design for repeats and late events." Then the path: "I create one idempotency key per attempt and store it with the order. Card data goes through the provider's hosted page, so our servers stay out of most of PCI DSS." Then the event: "The webhook is verified on the raw body, recorded by its event id in the same transaction as the order change, and guarded by the current status, because delivery can repeat and arrive in any order." Then the safety net: "A nightly reconciliation matches provider records to orders by id and amount." Close with the test: "I replay duplicate and out-of-order events in the provider's test mode, force a timeout and a retry, and check that one charge exists for the order."

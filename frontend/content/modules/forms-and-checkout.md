## The idea in one minute

A form is the moment a person decides to finish or leave. Each field asks for effort and trust. A good form asks only for what it needs, names every field in visible text, checks the input at the right moment, and keeps what the person typed when something goes wrong. A payment form adds money. Card details belong on a page the payment provider hosts, and the order must be confirmed by your server, not by the page the customer sees after paying.

## How it works

Work through a checkout in this order:

```text
1. Label and type     visible <label>, input type, autocomplete token
2. Validate           browser checks first, error in text beside the field
3. Submit once        disable the button, send one idempotency key per attempt
4. Pay                send the customer to a hosted payment page
5. Confirm            webhook checkout.session.completed fulfils the order once
```

Labels come first. WCAG 3.3.2 says labels or instructions are provided when content requires input. The autocomplete attribute uses fixed tokens such as `email`, `tel` and `one-time-code`, so the browser can fill the field correctly.

Validation starts in the browser. The `required` attribute stops a form from submitting while the field is empty, and `checkValidity()` returns `false` for a field with a problem. `reportValidity()` reports the invalid fields, and it is useful with `preventDefault()` in a submit handler. Add script only for the rules the browser cannot express, and keep a server check too.

A payment submit must be safe to repeat. The client sends an idempotency key with each attempt. Stripe returns the saved response for a retry with the same key, so a lost connection does not create a second charge.

## Choices and trade-offs

| Option | What it costs | Choose it when |
| --- | --- | --- |
| Native browser validation | Messages differ between browsers, and styling is limited | Simple rules, and a fast first version |
| Custom script validation | More code to test, and it fails without script | Rules that depend on other fields or on lookups |
| Server-side validation only | Slow feedback, with a round trip for each check | Rules that need data the browser does not have, always as a second check |
| Full hosted payment page | Less design control, and you rely on the provider's page | You want card data kept out of your code, and a quick start |
| Embedded payment form | More appearance control, and more updates to follow | The payment step must match your brand on your page |
| Own card fields with Elements | The most work and the most maintenance | You need full control of the payment flow and can staff it |

Stripe compares the ongoing maintenance of these options itself: the full page needs the least, the embedded form some, and Elements the most.

## Where it breaks

- **The error is at the top, and no field says what is wrong.** A screen reader user cannot find it. Cause: the message is not tied to a field. Fix: show the message in text beside the field, mark the field as invalid, and move focus to the first invalid field.
- **The card is charged twice.** The customer taps Pay twice, or a retry runs after a lost connection. Cause: no idempotency key, and the button stays active while the request is sent. Fix: disable the button while sending, and send one key per attempt.
- **The order is missing for a paid customer.** The customer pays, then loses the connection before the success page loads. Cause: the order is created only on that page. Fix: create the order from the `checkout.session.completed` webhook, as Stripe requires. Stripe says you cannot rely on the landing page alone.
- **The typed address is lost.** A server error clears the form. Cause: the form resets on any failure. Fix: keep the values in state, and save a draft to `sessionStorage`, which lasts for one tab. Do not store card details in web storage.
- **The browser fills the wrong data.** A field has a token that does not match its meaning. Cause: the token was guessed. Fix: pick the token from the MDN list for that field, and test it in a browser that offers autofill.

## What AI gets wrong here

- It writes a placeholder as the only label, because it looks clean. Catch it by checking the accessibility tree for each field name.
- It adds a strict email pattern that rejects valid addresses. Catch it by testing an address with a plus sign and a long domain name.
- It builds card fields itself and writes the card number into state or into storage. Catch it by searching the code and the storage calls for card fields.
- It fulfils the order in the success page handler. Catch it by reading the flow, and checking that a webhook handler exists and is tested.
- It invents a Stripe parameter or event name. Catch it by opening the Stripe reference and finding the name there.
- It writes a retry loop without an idempotency key, so every retry creates a new charge. Catch it by reading the request code for a key.

## In the interview

Answer in about 60 to 90 seconds, in this order. First, the person: "The form is finished by someone who types on a phone, so every field has a visible label and the right autocomplete token." Second, the errors: "Validation runs on submit and after a field loses focus, and each message names the field and says how to fix it." Third, the money: "Card details stay on a hosted page. A payment submit sends one idempotency key, and the order comes from a webhook that is safe to run twice." Close with the trade-off you would revisit: "The hosted page is fast and safe to start, but if the brand needs the payment step on our page, I would move to an embedded form and test it with the same traffic."

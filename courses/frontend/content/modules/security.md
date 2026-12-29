## The idea in one minute

Most browser security failures reduce to one mistake: data written by someone else is treated as code, or a page trusts a request it should have questioned. Cross-site scripting puts attacker data into the page as script. Cross-site request forgery sends a request that the user did not mean to make. Clickjacking shows the user a real page inside a frame they did not choose. The frontend defence is layered: escape by default, a content security policy that limits what may run, cookies that browsers send only where they should, and a short list of third-party code you accept on purpose.

## How it works

Cross-site scripting depends on the context. The same string is harmless as text, dangerous inside an attribute, and dangerous inside a URL. Choose the sink, not the input, as the thing to check.

```html
<!-- Safe: the browser treats the value as text -->
<p id="comment"></p>
<script>
  document.getElementById("comment").textContent = userComment;
</script>
```

```text
Content-Security-Policy: default-src 'self'; script-src 'self' 'nonce-r4nd0m'; frame-ancestors 'none'
```

The header allows scripts from this origin and any script carrying the nonce, and it blocks framing by other sites.

`innerHTML` parses its input as markup. React escapes text children by default, but `dangerouslySetInnerHTML` skips that escape. React also does not sanitise the value of an `href`, so a `javascript:` URL from user input still runs when clicked.

## Choices and trade-offs

| Option | What it costs | Choose it when |
| --- | --- | --- |
| Token in `localStorage` | Any script on the origin can read it, so one XSS leaks the token | You have no server session, and you accept that XSS is a severe risk |
| `HttpOnly` cookie with `SameSite` | JavaScript cannot read it, and you need CSRF defences for requests | The app has a same-site backend, which is the common case |
| In-memory token with refresh by cookie | A page reload needs a silent refresh | The API is separate and short-lived access tokens are acceptable |
| Strict CSP with nonces or hashes | Inline scripts must be marked, and legacy code breaks | New code, or a page where you control every script |

## Where it breaks

- **A CSP blocks the app after a release.** A new inline script or a third-party tag is refused. Report-only mode shows the violations before enforcement.
- **A dependency update runs malicious code at install.** Install scripts run with the developer's permissions. Use a lockfile, install with `npm ci`, and consider disabling install scripts where the project does not need them.
- **`postMessage` trusts any sender.** A listener that acts on any message can be driven by another page. Check `event.origin` and the message shape.
- **A sanitiser is removed during a refactor.** Markdown rendered as HTML is safe only while the sanitiser sits in the pipeline. Test it with a known payload in the unit tests.
- **A third-party script reads the form.** Tag managers can run any code the owner adds. Limit them with a policy, and use subresource integrity for files you pin to a version.

## What AI gets wrong here

- It stores the JWT in `localStorage` by default, because the example is short. Ask it for the trade-off and the cookie option before it writes the code.
- It adds `'unsafe-inline'` to the CSP to make an error go away. Catch it by reading the policy header in the response, not the code.
- It renders user Markdown with a raw-HTML plugin and no sanitiser. Catch it by pasting `<img src=x onerror=alert(1)>` into the field.
- It uses `eval` or `new Function` to build templates. Catch it with a search for those calls before merge.

## In the interview

Start with the asset: what must stay private, such as a session or personal data. Then name the attack class for each risk and the control for it. For XSS the control is escaping plus a CSP. For CSRF it is `SameSite` cookies and, where needed, a token. For a browser OAuth client, say you use the authorisation code flow with PKCE and no implicit grant, as the OAuth security best practice describes. Finish with the trade-off you accept, such as a short access token that needs a refresh path.

A good closing line: "I would start the policy in report-only mode, fix what it finds, then enforce it, so the release does not break the checkout."

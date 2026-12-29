## The idea in one minute

Accessibility means that people who use a keyboard, a screen reader, a magnifier, voice control or a high-contrast setting can complete the same tasks as everyone else. In code, most of it comes down to one question: what does the browser tell the assistive technology about this element? The browser builds an accessibility tree from the HTML and its roles, names and states. If that tree is wrong, the page is wrong for those users, however good it looks.

## How it works

Start with the native element. A `<button>` already has the role "button", receives focus, responds to Enter and Space, and announces its name. A `<div>` with a click handler has none of these. Every extra ARIA attribute is a promise you must keep yourself.

```html
<!-- Wrong: no role, no focus, no keyboard support -->
<div class="btn" onclick="save()">Save</div>

<!-- Right: the browser does the work -->
<button type="button" onclick="save()">Save</button>

<!-- A status message that screen readers announce without moving focus -->
<p role="status">Saved</p>
```

The accessible name comes from the content of a button, from `aria-label`, or from a `<label>` tied to an input. When a visible label and the name differ, a voice-control user says the visible words and the control does not respond. Keep the visible text in the name.

## Choices and trade-offs

| Approach | What it costs | Choose it when |
| --- | --- | --- |
| Native HTML element | Styling takes more care, but there is nothing to maintain | Almost always. Try the element before anything else |
| ARIA role on a custom widget | You implement focus, keys and states yourself | No native element fits, such as a tree or a combobox |
| Component library | You inherit its bugs and its gaps | The library passes your tests and you read its keyboard docs |
| A native `<dialog>` with `showModal()` | Older browsers need a fallback | You need a modal, because focus and Escape come for free |

## Where it breaks

- **Focus disappears after a route change.** The old page is removed, so focus falls back to the top of the document. Move focus to the new main heading, or to the first control of the new view.
- **A modal lets keyboard focus escape into the page behind it.** Use a native dialog, or trap focus inside the dialog and return focus to the trigger when it closes.
- **A live region announces nothing.** The region must exist in the page before its text changes. Adding the region and the text in the same update is often silent.
- **Automated checks pass, and a screen reader user is blocked.** Tools such as axe find only some problems. A control can have a name and still be unusable from the keyboard.
- **Colour alone carries the error state.** Add text and an icon, so people who cannot tell the colours apart still see the error.

## What AI gets wrong here

- It adds `role="button"` to a div and forgets the keyboard. Catch it by tabbing through the page without a mouse.
- It writes `aria-label` that differs from the visible text. Catch it with voice control or by comparing the label with what is painted.
- It puts `aria-hidden="true"` on an element that can still take focus. Catch it with the accessibility panel in the browser.
- It uses a placeholder as the only label. The placeholder disappears when the user types. Catch it by checking for a real `<label>`.

## In the interview

Start with the user: "Who uses this, and with which tools?" Then say that you begin with native HTML and check the accessibility tree before you add ARIA. Name the three checks you run: keyboard only, a screen reader on the main flow, and an automated scan that you treat as the first pass, not the last. Give one concrete failure and its fix, such as the focus reset after navigation. End with the trade-off: a custom widget costs real effort, so you choose the native element when it fits.

A good closing line: "I would test the checkout with a keyboard and VoiceOver before release, because an automated scan will not tell me whether the error message is announced."

## The idea in one minute

A design system is a set of shared decisions about colour, space, type and components, plus an API that teams can use without copying code. CSS supplies the mechanism: custom properties hold the decisions, cascade layers decide which rules win as a group, and container queries let a component adapt to the box it sits in. The system itself is the API and its upgrade path. The stylesheet is only how that API is delivered.

## How it works

Good systems keep three layers apart. Raw values name a colour or a size. Semantic tokens name a purpose, such as the colour of a primary action. Components read only the semantic tokens, so a theme change edits one scope and not two hundred selectors.

```css
@layer reset, tokens, components, utilities;

@layer tokens {
  :root {
    --blue-600: oklch(50% 0.17 250);
    --color-action: var(--blue-600);
    --space-3: 0.75rem;
  }
  [data-theme="dark"] {
    --color-action: oklch(76% 0.12 245);
  }
}

@layer components {
  .card-wrap { container-type: inline-size; }
  .card { padding: var(--space-3); }
  .card__title { color: var(--color-action); }

  @container (min-width: 30rem) {
    .card { display: grid; grid-template-columns: 1fr 2fr; }
  }
}
```

The order of the `@layer` line matters. A rule in a later layer beats a rule in an earlier layer, whatever the specificity of either selector. Unlayered styles beat every layer. The container query targets `.card` because the container is its parent, `.card-wrap`. A container cannot query its own size.

## Choices and trade-offs

| Approach | What it costs | Choose it when |
| --- | --- | --- |
| Plain CSS with tokens and layers | Discipline in naming, and no build step to enforce rules | The product ships CSS directly and has few themes |
| CSS Modules | Generated class names, and global overrides need a deliberate escape | Components need local styles without a runtime |
| Utility classes | Long class lists, and the design rules live in a config file | The team wants the constraints visible in the markup |
| Runtime CSS-in-JS | Styles are computed in the browser, and server rendering needs extra setup | Variants depend heavily on runtime props and the stack already uses it |

## Where it breaks

- **A vendor stylesheet ignores your button padding.** The vendor CSS is unlayered, so it beats every layer you declared. Fix it by loading the vendor file inside its own layer, declared first, so your layers can override it.
- **A flex item refuses to shrink and overflows the card.** Its `min-width` defaults to `auto`, which is its content width. Set `min-width: 0` on the item that must shrink.
- **Token sprawl.** A system with three hundred near-identical blues gets three different blues in three products. Keep the semantic set small and review every new token.
- **A renamed token breaks consumers on a minor release.** Keep the old name as an alias for one release, mark it deprecated, and ship a codemod.

## What AI gets wrong here

- It writes hex values inside component files instead of tokens. Catch it with a lint rule that bans raw colours outside the token file.
- It adds viewport media queries to a card that appears in a narrow sidebar and a wide column. Catch it by rendering the card in both places on one test page.
- It adds `!important` and long selectors to win an argument with another rule. Catch it in the browser's cascade panel, which shows where the winning rule sits.
- It invents token names the system does not have. Catch it by comparing every `var(--...)` in the output with the token file.

## In the interview

Start with the problem: teams copy styles and drift apart. Then define the system as tokens, components and an upgrade path. Explain the mechanism in one sentence each: custom properties carry the decisions, layers fix the order, and container queries make components independent of their page. Name the trade-off: strict tokens protect consistency but slow down a team that needs a one-off. Finish with how you would version the system, deprecate a token and prove a theme change with visual regression tests on the shared components.

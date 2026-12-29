## The idea in one minute

TypeScript checks the shape of values at compile time. It is structural: two types are compatible when their members fit, not when they share a name. It then erases every annotation, so the JavaScript that runs has no types in it. A type tells you what the code expects. It does not prove what arrives from a network request, a file or a form at runtime. Most TypeScript interview questions come down to these two facts.

## How it works

The compiler tracks what it knows about a value at each point in the code. A union such as `string | undefined` is narrowed by checks the compiler understands: `typeof`, `in`, `instanceof`, equality with a literal, truthiness, and a discriminant property. After the check, the type inside the block is smaller.

```ts
type Result =
  | { status: 'ok'; data: string[] }
  | { status: 'error'; message: string }

function show(result: Result) {
  switch (result.status) {
    case 'ok':
      return result.data.join(', ')
    case 'error':
      return result.message
    default: {
      const unreachable: never = result
      return unreachable
    }
  }
}
```

If someone adds a third status and does not handle it, the `never` assignment fails to compile. That is the reason to use discriminated unions for states.

`unknown` is the safe top type. You may assign anything to it, but you must narrow it before you use it. `any` switches checking off for that value and everything it touches, so it spreads silently. `satisfies` checks that a value fits a type while keeping its own, more precise inferred type:

```ts
const routes = {
  home: '/',
  product: '/products/:id',
} satisfies Record<string, string>
```

Generics let a function keep a relation between its inputs and outputs. A constraint such as `<T extends { id: string }>` says what members `T` must have, and the return type can use `T` directly.

Types disappear at runtime. A cast with `as` tells the compiler to trust you, and nothing is checked. A response from a server needs a runtime check, usually a schema library or a hand-written guard that returns a type predicate, before it can carry a type.

## Choices and trade-offs

| Technique | What it costs | Choose it when |
| --- | --- | --- |
| Discriminated union | More cases to write and maintain | A value can be in one of a few states |
| `unknown` at a boundary | Explicit narrowing code | Data comes from outside the program |
| Generic function | Harder to read and error messages get longer | The output depends on the input's type |
| `satisfies` | Only checks, adds no runtime code | You want a literal type kept and a shape checked |
| Runtime schema validation | Code size and a parse step | Data crosses a network or storage boundary |
| `as` assertion | Removes the check and hides the risk | You know something the compiler cannot see, and you say why |

## Where it breaks

- **A type that lies about the API.** The interface says `User`, but the server sends `null` for a deleted user. Code reads `user.name` and throws. Validate the response at the boundary, and return `unknown` until you do.
- **A cast that silences an error.** `as Product` makes the compile error disappear, and a missing field appears later in the UI. Replace the cast with a guard or fix the type.
- **Index access that looks safe.** `items[0]` has type `T` unless `noUncheckedIndexedAccess` is on, so an empty array passes the compiler and fails at runtime. Enable the flag in new projects.
- **A broad union that skips checks.** A type with `string` in it makes every literal compatible, so a misspelled status compiles. Use literal unions for finite sets.

## What AI gets wrong here

- It casts to `any` or `as` to make an error go away. Ask it to fix the type or add a guard, and reject any cast without a reason in a comment.
- It defines a type for the API response and treats it as validated. A type is a claim, not a check. Look for the parse step.
- It uses `enum` where a string literal union would do, and it adds runtime code you did not need. Ask why.
- It says `interface` and `type` are interchangeable in every case. Declaration merging is a real difference, so check the project's convention.

## In the interview

Start with the compile-time and runtime split, because that is where most candidates stop too early. Then show one narrowing example and one boundary: "The type proves the code's assumptions. The schema proves the data. I would validate the API response once, at the edge, and let the rest of the code trust the narrowed type."

A good close: "I would turn on strict mode and noUncheckedIndexedAccess, replace any casts with guards, and add a test that feeds a malformed response through the boundary."

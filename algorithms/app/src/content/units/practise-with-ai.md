## The idea in one minute

An AI assistant can write a correct solution in a few seconds. That is useful for checking your work, and it is a trap for learning. If you read the answer first, the problem looks easy afterwards, and you have not practised the step that matters: finding the idea yourself.

The goal of this unit is simple. Use the assistant for the parts you cannot check alone, and keep the thinking, the first draft and the final check for yourself.

## Use the assistant as a coach, not a solver

A coach asks questions, points at a mistake and checks your reasoning. Ask for that kind of help.

**Ask for a hint, not the answer.** Give the problem, say what you have tried, and ask for one nudge:

> I have a brute force with two loops. I think I need to remember the values I have seen. Which data structure would help, and do not write the code.

**Explain your idea first.** Before you ask for anything, write two or three sentences: what you think the solution is, and why. The assistant can then check the idea rather than invent one for you.

> My idea: for each number, check whether its double is already in a Set. I think this is O(n). Is there a case where this fails?

**Ask for a counterexample.** If you think your solution is right, ask the assistant to break it:

> Find a small input where this code gives a wrong answer. Explain why.

**Ask it to grade a spoken explanation.** Say your explanation out loud, or type it as if you were speaking, and ask:

> Here is how I would explain the solution in an interview. Tell me where it is unclear, and where the complexity claim is wrong.

Notice what these prompts have in common. None of them asks for finished code. Each one asks for a question, a check or a critique.

## The order of work for one problem

Use the same order every time. The assistant comes in at fixed points, not at the start.

1. **Read the problem and write the constraints.** Write n and the largest allowed size. The constraint tells you the complexity you need.
2. **Write a brute force on paper.** Even if it is O(n²), write it. It gives you a correct reference.
3. **Find the idea alone.** Spend a fixed amount of time, for example until you have a clear idea or until you are truly stuck. If you are stuck, ask for a hint.
4. **Code it without help.** Use the editor, not the chat window.
5. **Test it on the examples and on your own edge cases.** Write down the empty input, one item, repeated values and negative values.
6. **Check it against a trusted version.** Use the brute force on random small inputs. See the template below.
7. **State the complexity and explain it out loud.** Count the loops and the extra memory.

The assistant has two places here: a hint in step 3 when you are stuck, and a critique of your explanation in step 7. Step 6 needs no assistant, because the brute force from step 2 is your own reference.

## How to check a generated solution

When an assistant gives you code, do not paste it into a judge and hope. Check it in four ways.

- **Read every line.** Can you say why each line is there? If not, stop and ask what it does.
- **Run the examples.** Passing the two examples in the statement is necessary, but it is not proof.
- **Try the edge cases.** Empty input, one item, all values equal, zero, negative numbers, the largest size.
- **Compare with a trusted slow version.** Random small inputs find the cases that you did not think of. This is the most useful check, and the template below shows it.

Then check the complexity by counting, not by timing. Count the loops, and find any hidden loop such as `includes`, `indexOf` or a `slice` inside a loop.

```js
// Random arrays of small integers, so equal values and doubles appear often
function randomArray() {
  const len = Math.floor(Math.random() * 8)
  return Array.from({ length: len }, () => Math.floor(Math.random() * 11) - 5)
}
```

The full comparison is in the unit's template. Keep the reference simple, even if it is slow. A fast version that is wrong is worse than a slow version that is right.

## When to use no AI at all

Some practice must be done alone:

- **The first attempt at a new problem.** The idea is the skill. If the assistant gives it to you, you lose the part that you need in an interview.
- **Timed practice.** A timer with no help shows where you really stand.
- **Explaining out loud.** Speak your solution to an empty room, or to a friend, before you ask for feedback.
- **Writing code from memory.** Close the chat, open a plain editor, and write a solution you solved yesterday.

A rough rule: use the assistant after you have tried, not before. If you have spent a long time stuck, ask for a hint, then close the chat and try again.

## How interviews differ on AI

Each company sets its own rules for AI use, so the rules can differ from one interview to the next. Do not guess. Ask the recruiter what is allowed before the interview, and ask again if the rules are not clear.

Plan for the stricter case. If you practise without AI, you can still use an assistant when it is allowed, and you will not depend on it when it is not. If you practise only with AI, a no-AI interview is a surprise.

In any interview, the explanation is part of the answer. Be ready to say the idea, the brute force, the faster version, the complexity and the edge cases in your own words, even if you used a tool to check your work at home.

## Common mistakes

- **Asking for the answer first.** The first prompt sets the habit. Ask for a question, a hint or a check.
- **Accepting code you cannot explain.** If you cannot explain a line, you do not own the solution yet.
- **Trusting the examples.** Two examples can pass a wrong solution. Use edge cases and a trusted reference.
- **Checking only the happy path.** Empty input, one item and repeated values are where most bugs hide.
- **Practising only with the chat open.** The skill shows when the chat is closed.
- **Copying a fast version without a reference.** If you cannot compare it with something you trust, you cannot tell whether it is right.

## What to say while solving

1. "Let me name n. The input has n items, and the constraint is n up to 10⁵."
2. "The brute force checks every pair with two loops, so O(n²) time and O(1) space."
3. "I can remember the values I have seen in a Set. Then each check is O(1) on average, and the total is O(n) time and O(n) space."
4. "Edge cases: empty input, one item, zeros, repeated values. Let me test them."
5. "I checked the fast version against the brute force on random small inputs, and they agree."

The last sentence is the point of this unit. You can use the assistant to check your work. The idea and the explanation must still be yours.

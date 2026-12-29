## The idea in one minute

A test is a claim that a change keeps a behaviour, and it is worth exactly as much as its ability to fail. A test that mocks the database, asserts that a mock was called, and still passes after the query is deleted proves nothing. The job is to pick the cheapest test that would catch the real failure, and to keep the suite fast enough that people run it before they merge.

AI writes tests quickly, and it tends to write them to pass. The suite then looks healthy while covering the paths that were easy to mock. Your review is the check that matters.

## How it works

A useful split for a backend service is by what each test touches:

```text
test type      what it proves                      typical cost        runs on
unit           logic in isolation                  milliseconds        every save
integration    code against a real database        seconds             every commit
contract       consumer and provider still agree   seconds             every commit, each side
load           latency and errors under traffic    minutes to hours   before release, in staging
```

Integration tests start the real dependency for the test run. Testcontainers starts a throwaway PostgreSQL or Kafka in Docker, so the test runs the real SQL, the real unique index and the real transaction. This matters because a mock cannot prove what the database does. A rule such as "a key is unique per customer" lives in the unique index, so only a test against the database can show that a second insert is rejected.

Contract tests check the agreement between a service and its consumer. In a consumer-driven contract, the consumer writes the requests and the fields it depends on, the provider verifies them in its own build, and neither team needs the other one running. This catches a removed field before deploy, which an ordinary provider test would miss.

Test data belongs inside each test. Build the rows the test needs with a small builder, and give each test its own identifiers, so no test depends on another test having run first. Flaky tests pass and fail on the same code. Their usual causes are shared state, real clocks, random values without a seed, test order and the network. Quarantine a flaky test that you cannot fix this week, give it an owner and a date, and do not retry it into green.

Mutation testing checks the tests themselves. A tool changes one operator in your code, such as `>` to `>=`, and runs the suite. A mutant that no test fails on marks a line the tests do not really check.

## Choices and trade-offs

| Option | What it costs | Choose it when |
| --- | --- | --- |
| Unit test | Misses wiring, SQL and serialisation errors | The logic is pure and has many cases |
| Integration test with a real dependency | Slower, and needs Docker in CI | The risk lives in SQL, constraints or a real protocol |
| Mock of a dependency | Can pass while the real system breaks | You test the caller's behaviour, not what the dependency does |
| Contract test | Needs a shared contract and a broker or a file | Two teams deploy services that call each other |
| Load test | Costs staging capacity and time | A change touches latency under load, or a limit is at risk |

## Where it breaks

- **A mocked repository passes, production fails.** The unit test mocks the repository, but production runs a query that uses a column the migration renamed. Fix: an integration test on the same engine and version, with the migrations applied.
- **Retries hide a flaky suite.** CI retries each failing test three times, and the job goes green. Over months, people stop reading red builds. Fix: turn off automatic retries for the suite, track flaky tests in a list with an owner, and fix or quarantine them.
- **Shared test data.** Test A creates a user with a fixed email address. Test B fails when it runs first, because the address is already taken. Fix: unique data for each test, and a transaction rolled back after each one.
- **Contract drift.** The provider removes a field that a consumer still reads. The provider's tests stay green, because nobody tested it against the consumer. Fix: consumer-driven contracts, published to a broker and checked in the provider's build.
- **A load test on a different environment.** Staging has one database node and no cache, so the result says little about production. Fix: write the differences into the report, and test the component most likely to be the bottleneck.

## What AI gets wrong here

- It mocks every collaborator, so each test checks that the code calls its own mock. Ask which real failure the test would catch, and remove the mock of anything that owns data.
- It writes assertions such as `assert result is not None`, or a snapshot of whatever the code returned. Check that each assertion states a behaviour from the requirement.
- It adds a sleep to fix a race. Find the event the test should wait for, and wait for that event.
- It writes the expected values by reading the code, so the bug becomes the expectation. Write the expected value from the requirement first.
- It changes a shared global, such as an environment variable or the clock, and leaves it changed. Run the suite in random order to find these.

## In the interview

Start with the risk: "What could break for the user, and where would it show up first?" Then choose the smallest test that would prove the behaviour. For a backend, say that SQL and constraints are tested against a real engine, that contracts between services are tested on both sides, and that pure logic has unit tests. Explain how the suite stays fast: parallel runs, isolated data and no real network. Treat flakiness as a cost you track, not a fact of life. If asked about AI, say that generated tests get reviewed for what they could fail on, and that the expected behaviour is written from the requirement before the code is generated.

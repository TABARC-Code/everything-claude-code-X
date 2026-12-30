---
description: Write and run Playwright end-to-end tests for a user journey
argument-hint: "<journey to test>"
---

# E2E

Journey: $ARGUMENTS

Invoke the `e2e-runner` agent. It will:

1. Use the project's existing Playwright setup and conventions. If there is none, ask before adding it.
2. Write down the journey as steps and expected results, including one unhappy path.
3. Write the test with role, label or `data-testid` locators and web-first `expect` assertions. No fixed sleeps.
4. Run it, then run it again with `--repeat-each=5` to flush out flakiness.
5. Report passes, failures, and where the trace, screenshots and HTML report are.

```bash
npx playwright test tests/e2e/search.spec.ts
npx playwright test tests/e2e/search.spec.ts --repeat-each=5
npx playwright show-report
npx playwright show-trace test-results/<folder>/trace.zip
```

## Safety

- Never point tests that create, pay or delete at production. Check the `baseURL` itself; `NODE_ENV` tells you nothing about which server you're hitting.
- Use throwaway accounts and test money.
- A flaky test is a bug. Quarantining one needs the user's yes and a written reason.

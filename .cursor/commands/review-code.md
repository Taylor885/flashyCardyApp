# Review code

Review the current changes for bugs, regressions, and missing edge cases.

## Focus on

- Logic errors and incorrect assumptions
- Missing error handling and loading/empty states
- Accessibility and keyboard/focus issues in UI changes
- Next.js App Router misuse (client/server boundaries, data fetching, caching)
- Security issues (unsafe HTML, secrets, auth gaps)

## Output format

Group findings as:

1. **Must fix**
2. **Should fix**
3. **Nice to have**

For each item, cite the file and a short explanation. If nothing looks wrong, say so and note residual risks.

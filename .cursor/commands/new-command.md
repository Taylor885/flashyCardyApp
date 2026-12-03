# Create a new custom command

Help me add a new Cursor slash command for this project.

## Steps

1. Ask me for the command name (kebab-case, e.g. `write-tests`) and what it should do.
2. Create `.cursor/commands/<name>.md` as plain Markdown (no YAML frontmatter).
3. Write clear, actionable instructions the agent should follow when I run `/<name>`.
4. Keep it focused on one workflow. Prefer short checklists over long essays.
5. Confirm the file path and show me how to invoke it: type `/` in Agent chat and pick the command.

## Format reminder

- Filename = command name (`review-code.md` → `/review-code`)
- Plain Markdown only
- Put project commands in `.cursor/commands/`
- Put personal/global commands in `~/.cursor/commands/`

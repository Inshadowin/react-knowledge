# AI Knowledge-Entry Workflow

Use the Copilot Chat prompt command `/create-knowledge-entry` to add an
indexed knowledge note. The prompt is defined in
`.github/prompts/create-knowledge-entry.prompt.md`.

## Input

Provide a title and a short explanation. You may also specify a category and
paths to example components. If category is omitted, the command chooses the
best fit; if the intended meaning or component relationship is unclear, it
should ask before creating files.

Example:

```text
/create-knowledge-entry
Title: Context as configuration
Category: concept
Summary: Use different providers to configure the same components for
editable and read-only behavior.
Examples: context/slots.tsx
```

## Entry rules

- Concepts belong in `docs/concepts/`; they explain an idea and do not need a
  component link.
- Patterns belong in `docs/patterns/`; explain when to use the pattern and link
  relevant examples when they exist.
- Example component notes belong in `docs/components/`; explain what the
  component does and link its source.
- Keep entries focused, use a descriptive kebab-case filename, and prefer
  links to source over copied implementation code.
- Add exactly one link to the appropriate category in `docs/index.md`. Keep
  the index tree readable and do not remove or rewrite unrelated entries.
- Check that every relative link resolves and do not overwrite an existing
  note without first reporting the conflict.

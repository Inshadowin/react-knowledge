---
name: create-knowledge-entry
description: Create a React knowledge note and link it in the knowledge index.
argument-hint: "Title, category, summary, and optional example component paths"
---

Create a new linked entry in this repository's knowledge base.

1. Read `docs/ai/workflow.md` and `docs/index.md`, then inspect any named
   component or related note before writing.
2. Use the supplied title, category, summary, and example paths. If category
   was not supplied, choose `concept`, `pattern`, or `component` based on the
   content. Ask a concise clarifying question if the category or example
   relationship cannot be determined.
3. Create one focused Markdown note under the matching directory:
   - `docs/concepts/` for ideas that do not require an implementation.
   - `docs/patterns/` for reusable approaches, optionally linked to examples.
   - `docs/components/` for implemented examples, with a source link and an
     explanation of their behavior.
4. Use a descriptive kebab-case filename. Do not duplicate source code; link
   to it with a relative Markdown link. Do not invent component paths or
   behavior.
5. Add a single link for the new note under the matching heading in
   `docs/index.md`, keeping the existing tree and entries intact.
6. Check the relative links you added. If the target filename already exists,
   do not overwrite it; report the conflict and ask how to proceed.

Report the created note and index entry when finished.

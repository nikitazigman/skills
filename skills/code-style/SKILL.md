---
name: code-style
description: Nikita's code style for writing and reviewing code in any language. Covers what code to write at all, naming, simple control flow, function size and order, blank-line steps, no comments or docstrings, named arguments, no meaning-changing defaults, errors as values instead of exceptions, layered architecture with repositories and dependency injection, and test layout without patching. Language notes for Python, TypeScript and SQL live in references/. Use whenever writing, refactoring or reviewing code for Nikita, before offering a diff or a commit. Triggers include "write the code", "implement", "refactor", "fix this function", "add a test", "review this code", "clean this up", "code style".
---

# Code style

Code is read far more than it is written. The reader follows it line by line, one simple statement at a time, and should never have to decode a name or unpack an expression. Every rule below serves that, in any language.

Project rules (a repo's `AGENTS.md`, `CLAUDE.md`, linters, formatters) win over this skill where they conflict. Apply these rules only to code the change adds or touches. Do not restyle code the change does not need to touch.

Examples below are in Python for readability. The rules apply the same way in any language.

## Language notes

Read the matching file before writing code in that language:

- Python: [references/python.md](references/python.md)
- TypeScript and React: [references/typescript.md](references/typescript.md)
- SQL: [references/sql.md](references/sql.md)

For any other language, follow its own idioms where they do not clash with the rules here.

## What code to write

- Write only the code a stated requirement needs. Every branch, fallback, regex and parameter traces back to the request or the plan.
- Do not handle inputs the system cannot produce today "just in case". If a case seems worth covering, mention it in one line instead of building it.
- No pass-through functions that only forward arguments. Call the target directly. A wrapper is fine when it adds a check, a default or a domain name.
- When a fix touches a flag, first ask whether the flag should exist at all. Making the right behaviour the only behaviour often beats flipping a default.
- Do not make data immutable, generic or configurable unless that solves a real problem today.
- Types that implement an interface declare it explicitly, so the type checker gives better errors.
- Prefer enums over loose string constants for a fixed set of values.

## Comments and docstrings

Write none by default, in application code, tests, fixtures and migrations. Make the code say what it does through names and structure.

Two exceptions:

- A short same-line note that helps the line read faster: `MAX_SIZE_BYTES = 1024 * 1024 * 10  # 10 MB`.
- A `DECISION:` comment that flags a choice left to the developer.

Everything else goes:

- Doc comments that restate the name, even one line long.
- Comments that explain what the next line does, why code exists, or how a value was measured. Measurements belong in the PR or the ticket.
- Comments addressed to reviewers or describing what changed. Those belong in the commit or the PR.
- Ticket or error-tracker ids in code, comments or test names.

If code seems to need a comment, rename or restructure it. If that is not possible, say so in chat. Tool-generated headers and lint pragmas are fine.

## Naming

- Every name says what the value holds. No cryptic short names: `start_index`, `end_index`, not `si`, `ei`. Common loop names that already read clearly (`row`, `cell`) are fine.
- Name values, not steps: `latest_invoice`, not `fetched`; `pending_orders`, not `since`.
- One meaning per variable. Do not reassign `text` from raw text to clean text to a line count. Give each its own name.
- Say whose and what kind: `customer_id`, not `id`; `shipped_at`, not `time`; `failed_payment_count`, not `count`. Collections of ids end in `_ids`.
- Name a parameter after the domain thing it holds, not its language role: `payment_method`, not `type` or `kind`.
- No generic terms or algorithm jargon: `report_item`, not `item`; `recent_orders`, not `tail`.
- Types and classes are nouns: `ShippedOrder`, not `Shipped`.
- Functions name the action and the target: `create_invoice`, `send_reminders`, not `create`, `extract` or `process_thing`. Methods may drop the target when it is the object itself.
- Booleans: `is_<condition>`. Fetchers: `get_<thing>`, or `find_<thing>` when it may not exist. The noun is the return type: `get_order_history` returns `OrderHistory`, and the variable holding it is `order_history`.
- Converters: `<from>_to_<target>`, or `to_<target>` when the source is implied.
- No abbreviations unless universal (`str`, `msg`, `id`). Prefer longer and explicit: `index_orders_by_id`, not `map_orders`.
- Never name anything `resolve`.
- One name per kind of object across the codebase.
- If a good name is hard to find, the function probably does too much. Raise it at planning time, or flag it with `DECISION:`.
- Public or private by what a function is, not by who calls it today. A meaningful operation on the module's concept is public and gets a test. A step of another function's implementation is private. Avoid private markers on anything else.

Follow the language's casing convention (`snake_case`, `camelCase`). The rules above are about the words, not the casing.

## Control flow and expressions

- At most 3 levels of nesting in a function body (a loop, then a condition, then a branch is the limit). Go deeper only by moving the inner part into its own function.
- Early returns, with the simple or positive case first: `if is_empty(files): return`.
- Name a long condition: `can_read_file = ...`, then `if can_read_file`.
- The changing value goes on the left: `if file.size > MAX_SIZE_BYTES`.
- No loops, inline collection building or assignments inside a condition. Compute into a named variable first.
- A plain loop instead of a nested, filtered, multi-line or indexed collection expression (comprehensions, `map`/`filter` chains, streams). Return from inside the loop. A short one-line mapping is fine.
- No `a() or b()` chains in a return or an assignment. Call each check, return if it found something, then call the next.
- No logic wrapped over several lines: conditions, chained calls, arithmetic, nested calls, ternaries. Split into named steps so each line fits. Wrapping is fine for a long argument list or a long literal list or map.
- One assignment per line. No multiple assignment and no destructuring of a single item: check the length and index.
- No unbounded loops (`while True`, `for (;;)`). Every loop has a visible bound: `for _ in range(MAX_PAGES)`.
- Create a variable right before the step that first uses it, not at the top of the function.
- Prefer exhaustive branching on an enum or a tagged union (a `match` or `switch` that the compiler checks) over membership checks against a set of values.

Before:

```python
if (matches := [f for f in files if f.path == path and not f.deleted]):
    return matches[0]
return find_in_archive(path) or find_in_cache(path)
```

After:

```python
for file in files:
    is_wanted_file = file.path == path and not file.deleted
    if is_wanted_file:
        return file

archived_file = find_archived_file(path=path)
if archived_file is not None:
    return archived_file

return find_cached_file(path=path)
```

## Functions

- Short. Split a long function into named helpers, or move it into a small class or module that owns the state.
- One level of abstraction per function. The top function reads as steps (`raw = read_skill(...)`, `title = get_skill_title(raw=raw)`, `save_skill(...)`). String, map and slicing details live in the functions below.
- Command or query, not both. `is_session_expired` only checks; `expire_session` only changes state.
- Stepdown order in a file: the high-level function first, the functions it calls below it, their callees below them. A shared callee goes below its first caller. Methods in a class follow the same order. Where the language needs declarations before use, keep the stepdown order for everything it allows.

## Blank lines: code in steps

Inside a function, group lines into logical steps: load something, build a value, call a service, handle the result. No blank lines inside a step, exactly one blank line between steps. A blank line follows every block (a condition, loop, `with`/`using`, branch or `try`) when more code follows in the same function, but not before a closing `return` or `continue` that belongs to the block.

## Parameters and calls

- Name the arguments when calling our own functions: keyword arguments, named parameters, or an options object in languages without them. This holds even with a single argument: `send_invoice(invoice=invoice, recipient=recipient)`.
- Positional is fine where the position already tells the reader what the argument is: standard-library and third-party calls, a well-known order (`date(2026, 1, 1)`), a conventional first argument (the object itself, an open transaction), or arguments with the same role (`max(a, b)`).
- Avoid parameter defaults that change meaning. A silent `exclude_archived=False` hides a decision from review and causes bugs. Make the parameter required, or remove the flag.

## Errors as values

Functions return a result type (success or failure) to say which errors a caller may get, and callers branch on it. Use the language's own form: a `Result` library, `Result<T, E>`, `(value, err)`, or a tagged union.

- Use exceptions only where a call we do not control throws, usually a third-party library. Keep the `try` around that one call and convert right there into a failure carrying a domain error and the original cause.
- Never wrap a function that already returns a result in `try`/`catch`.
- Declare a domain error type for each failure that callers handle differently. A caller that needs a retry or a fallback branches on that type.
- Assign the result to a named variable before branching on it. Make the branch exhaustive, so a new error type fails the type check.
- When an error is only passed up, one level of branching is enough.
- Do not force-unwrap a result outside tests. If a failure cannot happen, change the types so it cannot be expressed.

```python
order_result = get_order(order_id=order_id)
match order_result:
    case Success(order):
        return Success(order_to_summary(order=order))

    case Failure(error):
        return Failure(error)

    case _:
        assert_never(order_result)
```

## Architecture

- Layers with one-way dependencies: application (routes, workers, DTOs) depends on infrastructure, which depends on the domain. The domain holds business models, interfaces (repositories, ports) and domain errors, with no vendor code.
- Repositories are the only thing that stores and loads a domain object, including parts kept outside the main database. No business logic in them. They need not map one to one to tables.
- Route handlers check permissions, call a domain service and map the result to the response. They never touch repositories.
- One domain reaches another's data through that domain's service functions, never its repositories. Related domains depend in one direction only.
- A function that opens a transaction owns it and is the only one that commits. A function that must run inside a caller's transaction takes the open transaction as its first argument and never commits.
- A service function never takes a repository as a parameter. Dependencies come through dependency injection.

## Tests

- Three blocks separated by one blank line: expected (inputs, state and the expected value as a named variable, defined before anything runs), run (call the code, keep the result), compare (assert). One cycle per test where possible.
- No patching of module functions or globals. Use a real database by default and seed rows through the repositories. When a fake is needed, inject it through dependency injection. If neither works, flag it as a design problem.
- Test at the service level. Repositories do not need their own tests.
- Describe a parametrized case with its case name or id, not a comment above it.
- Imports at the top of the file, never inside a test.

```python
def test_list_folder_excludes_archived_files(uow, folder):
    seed_files(uow=uow, folder=folder, names=["a.pdf", "old.pdf"], archived=["old.pdf"])
    expected_names = ["a.pdf"]

    listing = list_folder(folder_id=folder.id)

    assert [file.name for file in listing.unwrap()] == expected_names
```

## Generated code

Never edit generated files (API clients, lock files, generated manifests). Change their source and regenerate. A change to a database model comes with a schema migration.

## Before handing code back

- Run the project's formatter, linter and type checker for the files you touched, and the tests that cover them.
- Re-read every new function against the rules: nesting, wrapped lines, names, named arguments, defaults, comments, blank-line steps, stepdown order.
- Leave changes unstaged for review unless asked otherwise.

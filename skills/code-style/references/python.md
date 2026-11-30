# Python notes

Additions to the main skill for Python code.

- Import module members, not whole modules: `from orders.services import create_order`.
- Prefer `BaseModel` (pydantic) over `TypedDict` or `dataclass`.
- Prefer `Enum` or `StrEnum` over `Literal`.
- Classes that implement a `Protocol` subclass it.
- Do not freeze models, dicts or sets unless that solves a specific problem.
- Keyword arguments for calls to our own functions. A parameter typed as a `Callable` alias only accepts positional arguments under mypy.
- No bare `*` to force keyword-only parameters. Keep an existing one.
- No trailing-underscore names (`type_`, `id_`). Pick a more specific word.
- No walrus (`:=`) or comprehension inside an `if`.
- No `(item,) = items`. Check `len(items)` and use `items[0]`.

## Results

Use the project's `Result` type (`Success` / `Failure`) with `match`:

- Make every `match` exhaustive with `case _: assert_never(value)`.
- Inside `try`, convert at once: `return Failure(FileUnreadableError(), cause=error)`.
- A caller that needs a fallback matches on the error type: `case Failure(FileEncodingError()):`.
- `.unwrap()` only in tests, or inside `case Success():` to mark the value as used.
- A `Failure` already matched once is not returned again as is; build a new one: `return Failure(error)`.

## Tests

- pytest. No `monkeypatch` or `unittest.mock.patch`.
- Describe parametrized cases with `pytest.param(..., id="what-it-covers")`.

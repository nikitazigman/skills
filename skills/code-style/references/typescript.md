# TypeScript and React notes

Additions to the main skill for TypeScript and React code.

- Use `useEffect` only to sync with an external system (an API, a browser API, a third-party library). Derive values during render and handle user actions in event handlers. See https://react.dev/learn/you-might-not-need-an-effect.
- Pass an options object to our own functions that take more than one argument, so calls read like named arguments.
- Prefer a discriminated union with an exhaustive `switch` (ending in a `never` check) over string membership checks.
- Use the project's import alias, not long `../../` chains.
- Never edit a generated API client. Change the backend schema and regenerate it.

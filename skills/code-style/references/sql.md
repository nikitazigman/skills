# SQL notes

- Upper-case keywords (`SELECT`, `FROM`, `WHERE`).
- Each clause keyword on its own line, contents indented below.
- One selected column or `ORDER BY` column per line.
- Explicit join types: `INNER JOIN`, not `JOIN`.
- `ON` and its `AND` lines indented under the joined table, so they don't read like `WHERE` conditions.
- Explicit `AS` for aliases. Alias a table only when it makes the query clearer, with a full word.
- End each statement with `;` on its own line.
- Name constraints by structure, not use case: `fk_<table>_<columns>`, `uq_<table>_<columns>`, `ck_<table>_<columns>`, `ix_<table>_<columns>`.

```sql
SELECT
    orders.id,
    customers.name
FROM orders
INNER JOIN customers
    ON customers.id = orders.customer_id
    AND customers.is_active
WHERE orders.shipped_at IS NULL
ORDER BY
    orders.created_at
;
```

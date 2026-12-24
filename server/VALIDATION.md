# Server controllers and request validation

The API keeps its existing paths and JSON response envelopes. Routes in
`src/routes/` are limited to middleware/controller wiring;
request handlers live in `src/controllers/`.

## Authentication

- `POST /api/auth/register`: requires a non-empty name (80 characters max),
  a valid email address, and a string password of at least 10 characters.
  Returns the existing `{ token, user }` response with status 201.
- `POST /api/auth/login`: requires an email address and a non-empty
  string password. Wrong credentials continue to return 401.
- `GET /api/auth/me`: still requires a valid Bearer token and returns
  `{ user }`.
- Duplicate email registrations return 409.

## Module records

- All `/api/modules` routes still require authentication.
- Module payloads are checked against `src/config/moduleDefinitions.js`.
  Missing required fields, incorrect enum values, invalid dates, and invalid
  negative/non-numeric values return 400 before database writes.
- `POST /api/modules/:module` validates the complete payload and
  continues applying configured defaults and numeric conversions.
- `PATCH /api/modules/:module/:id` checks the incoming fields first,
  then checks the merged record to preserve cross-field constraints.
- `GET /api/modules/:module` validates pagination query parameters:
  `page` is a positive integer (default 1), and `limit` is
  between 1 and 100 (default 20).
- Record IDs must be 24-character hexadecimal ObjectIds.
- DELETE remains restricted to admin and operator roles.
- Unknown modules return 404 for reads/updates/deletes and 400 for creates.

## Error shape

Validation and expected HTTP errors are returned as:

```json
{ "message": "Field-specific explanation." }
```

Unexpected server failures receive a generic 500 message to avoid leaking
database or authentication internals. Malformed JSON bodies receive status 400
without reflecting the rejected input.

## Tests

Run from `server/`:

```sh
npm ci
npm test
```

The tests use the Node.js built-in test runner. No validation or test framework
dependency was added.

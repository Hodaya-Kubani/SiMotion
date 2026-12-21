
# Data Access Layer (DAL)

## Purpose

The DAL provides controlled access to MongoDB through
domain-specific repositories using Mongoose.

## Repository Conventions

- Create a dedicated repository for each domain.
- Use the naming convention `<domain>.repository.ts`.
- Repositories are responsible for database access only.
- Business logic and business authorization belong to
  the service layer.
- Services must access persisted data through repositories
  rather than directly through Mongoose models.
- Repositories must not depend on Express Request or Response.
- Repositories must not construct HTTP responses.
- Do not introduce a generic BaseRepository abstraction.

## Session Conventions

- Repository methods that may participate in a transaction
  should accept an optional ClientSession.
- Import ClientSession as a type from mongoose.
- All operations participating in the same transaction
  must use the same ClientSession.
- When a session is provided, pass it to the relevant
  Mongoose operations.
- Repositories must not create, commit, abort, or end
  a transaction session independently.

## Transaction Conventions

- Transaction boundaries are defined by the service layer.
- Use runInTransaction from transaction.manager.ts
  to execute transactional operations.
- Allow transaction failures to propagate to the caller.
- Do not execute parallel operations within a transaction.
- Do not start nested transactions on the same session.
- Avoid irreversible external side effects inside
  transaction callbacks because retries may occur.

## Error Handling

- Repositories must propagate database failures.
- Repositories must not expose database credentials.
- HTTP error handling belongs to the server's centralized
  error-handling infrastructure.

## Scope

Issue #9 establishes the database and transaction
infrastructure and repository conventions only.

Domain-specific repositories and Mongoose models will be
implemented in their respective issues.

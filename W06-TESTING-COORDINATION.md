# W06 Team Activity: Coordinate Automated Testing Work

## Repository used for my implementation

Personal working repository: https://github.com/gabrielcalderonr2/cse341-team-project

The work in this repository is maintained independently so I can complete and submit my contribution without blocking on teammate changes. The role assignments below are a proposed coordination plan, not a claim that teammates have accepted their assignments.

## 1. Feature set ownership proposal

Our team has four members. I propose assigning the first four feature sets and deferring Feature Set 5 until the team can coordinate it.

1. **Feature Set 1 – Trips API: Gabriel Calderón**
   - Verify GET /api/trips returns all seeded trips.
   - Verify GET /api/trips/:id returns a known trip and a 404 for an unknown ID.
   - Add and maintain automated read tests.
   - Identify additional behaviors only after confirming the corresponding API routes exist.

2. **Feature Set 2 – Users API / Authentication: Gabriel Calderón (independent implementation)**
   - The current API router does not register /api/users endpoints.
   - The application does implement web authentication routes under /auth.
   - Add tests for the existing registration and login pages and their server-side input validation.
   - Do not describe these tests as Users API endpoint coverage.

3. **Feature Set 3 – Bookings API: Teammate 3 (proposed; confirmation pending)**
   - Inspect GET /api/bookings.
   - Verify that the route requires the admin role.
   - Test unauthenticated, unauthorized, and authorized responses.

4. **Feature Set 4 – Stations and Trip Relationships: Teammate 4 (proposed; confirmation pending)**
   - Test GET /api/stations and GET /api/stations/:id.
   - Verify known and unknown station IDs.
   - Review station references used by trip records.

5. **Feature Set 5 – Schedules and Trip Relationships: Deferred**
   - Defer new test ownership until the first four feature sets are covered and the team confirms capacity.

## 2. API inspection and current behavior

The API routes are registered in src/routes/api-routes.js.

### Trips API
- GET /api/trips: returns the trips collection as a JSON array.
- GET /api/trips/:id: returns one trip as JSON, or HTTP 404 with { "error": "Trip not found" }.
- GET /api/trips/:id/schedules: returns schedules for the trip.
- GET /api/trips/:id/schedules?month=1: returns schedules filtered for the requested month.

The Trips API currently exposes read routes. Pagination, keyword search, filtering, and Trips write routes are not registered in the current API router, so they are not included in the current Trips test scope.

### Other inspected routes
- GET /api/stations
- GET /api/stations/:id
- GET /api/bookings (protected by requireApiRole('admin'))
- GET /api/trains

The API route file does not register a Users API endpoint in the current implementation. User registration, login, and logout are implemented as web routes under /auth in src/routes/auth-routes.js and src/controllers/auth.js. The authentication flow uses the users and roles models and stores the authenticated user in the session. The current individual test scope covers the registration and login pages and validation responses; it does not claim coverage of a Users REST API.

## 3. Numbered Trips testing tasks and tracking

1. Test GET /api/trips returns HTTP 200, JSON content, and an array. Tracking: PR #14.
2. Test known starter trips, including alpine-panorama and coastal-breeze. Tracking: PR #14.
3. Test GET /api/trips/alpine-panorama returns the expected trip fields. Tracking: PR #14.
4. Test an unknown trip ID returns HTTP 404 and the expected error message. Tracking: PR #14.
5. After the read tests pass, inspect whether any additional implemented Trips behavior needs coverage. No issue number is assigned for this follow-up yet.

## 4. Automated testing conventions

- Test runner and assertions: Vitest.
- HTTP requests: Supertest against the Express app.
- Test location: tests/.
- Test file naming: <feature>.test.js, for example tests/trains.test.js and tests/trips.test.js.
- Test organization: describe() groups by HTTP endpoint; test() describes one expected behavior.
- Assertions: verify status codes, content type, response shape, seeded values, and error payloads.
- Use stable seeded identifiers such as alpine-panorama; avoid relying on generated MongoDB ObjectIds.
- Use the existing shared database setup rather than creating another MongoDB Memory Server instance in individual test files.
- For protected routes, use Supertest agents or the existing authentication flow to test unauthenticated, regular-user, and administrator access as applicable.
- Verify database state for write operations when those routes are implemented.

## 5. Shared test environment and ownership proposal

The repository already has shared test infrastructure:

- vitest.config.js: configures the global setup, setup file, serial test-file execution, and hook timeout.
- tests/global-setup.js: starts MongoDB Memory Server and provides MONGODB_TEST_URI.
- tests/setup.js: connects to the temporary database, clears and reseeds it before each test, and closes database connections.
- src/db/initialize.js: initializes the application collections from starter seed data.

I will maintain the shared test setup for this independent contribution. Feature-specific test files should reuse it. Changes to vitest.config.js, tests/global-setup.js, tests/setup.js, or database initialization should be coordinated and kept to one owner to avoid duplicate setup.

Automated tests must use MongoDB Memory Server and must not connect to the production database. The README describes the temporary database approach. Before finalizing, the team should also verify that the test command does not unnecessarily load .env.

## 6. Week 05 pull request review plan

### Personal working repository
The Week 05 pull requests in this repository are already merged:
- PR #11 – W05 Add Pagination to Trains API and Catalog: merged.
- PR #13 – W05 Add Search, Filtering, and Sorting to Trains: merged.

Other earlier feature pull requests #1, #2, and #8 are also closed and merged. There are no outstanding open Week 05 pull requests in this personal repository to assign for review.

### Shared team repository review work
I separately reviewed the Week 05 pull requests in the shared team repository:
- PR #49 – Trips Admin Filters & Keyword Search: review comments were addressed, but a fresh approval was still needed.
- PR #71 – Trains Pagination: review first.
- PR #73 – Trains Keyword Search, Filter & Sorting: review after PR #71 because it depends on the pagination implementation.

These shared-repository reviews are distinct from the implementation work in my personal repository.

## 7. Current individual contribution

I created branch w06/feature-set-1-trips-tests and opened PR #14, which is now ready for review:

https://github.com/gabrielcalderonr2/cse341-team-project/pull/14

The PR adds automated read tests for the Trips API. It reuses the existing Vitest, Supertest, and MongoDB Memory Server setup. The test command was also updated to run Vitest without loading the local .env file.

Local validation completed successfully: npm test passed and npm run lint passed. The PR is open and marked ready for review.


## 8. Authentication test contribution

Branch: w06/feature-set-2-auth-tests

The new tests in tests/auth.test.js cover:
- GET /auth/register returns the registration page.
- POST /auth/register rejects missing required fields.
- POST /auth/register rejects passwords shorter than eight characters.
- POST /auth/register rejects mismatched passwords.
- GET /auth/login returns the login page.
- POST /auth/login rejects missing credentials.

These tests cover existing web authentication behavior only. They do not test successful registration, successful login, logout, or a REST Users API. Those behaviors require additional setup and should be added only when the test environment can exercise them safely and reliably.

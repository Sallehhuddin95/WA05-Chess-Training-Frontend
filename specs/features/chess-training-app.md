# Chess Opening and Endgame Training Web Application

## Status

Accepted

## Goal

Provide an interactive web training workspace where chess players practice legal move play, algebraic board coordinate vision, 20 essential White and Black opening lines, and fundamental endgame techniques with locally persisted progress.

## Scope

- Interactive chessboard with FIDE legal move validation, drag-and-drop and click-to-move, pawn promotion dialog, move history navigation, board orientation flip, immediate move feedback, 100% original Muslim-friendly vector pieces (crescent moon and star King, architectural dome Bishop), and six locally persisted board color themes.
- Board Coordinate and Vision Drill with three modes — **Find Square**, **Square Color** (blindfold mental Light/Dark recall with `L`/`D` keyboard shortcuts and parity explanations), and **Name Square** (reverse mode with smart 4-choice buttons or validated 2-character keyboard input) — plus blindfold rank/file label toggle, configurable timers (30s, 60s, untimed), accuracy percentage, and streak tracking.
- Opening Repertoire Trainer containing 20 verified core openings (10 White, 10 Black) with automatic opponent line replies, coaching notes, hints, and mistake alerts.
- Endgame Fundamentals Drill covering checkmate patterns (Two Rooks, K+Q vs K, K+R vs K), pawn endgames (Direct Opposition, Key Squares), and guided classical techniques (Lucena Bridge, Philidor Third-Rank Defense, Queen vs 7th-Rank Pawn).
- Zod-validated browser persistence for completion status, accuracy scores, mastered counts, and recent session summaries.

## Out of Scope

- User accounts, server-side authentication, and cloud sync across devices.
- Online multiplayer matchmaking or remote chess engine clusters.
- Custom PGN import and opening tree authoring.

## Actors

- Chess Learner: practices drills, reviews move history, toggles perspectives/blindfold labels, and tracks mastery locally.

## Preconditions

- Application runs in a modern desktop or mobile browser with JavaScript enabled.

## Main Flow

1. User opens `/` (Training Hub) to view mastery counters, overall accuracy, and recommended next drills.
2. User navigates to `/board`, `/drills/coordinates`, `/drills/openings`, `/drills/endgames`, or `/progress`.
3. User executes moves or square clicks with immediate visual and text feedback.
4. On drill completion, progress persists to validated `localStorage` under `chess-trainer:progress:v1` and updates dashboard and progress views immediately.

## Alternate Flows

- History Review: During free play, opening drills, or endgame drills, the user steps backward or forward through played plies and returns to the active move when ready.
- Blindfold Mode: In Coordinate Drill, the user toggles off rank (`1-8`) and file (`a-h`) labels to practice pure square vision.
- Hint Recovery: When stuck in an opening or endgame drill, the user requests a hint arrow and coaching clue.

## Error and Empty States

- Empty Progress State: Shows zeroed metrics, "Not started" labels, and direct links to start practicing.
- Filtered Empty State: Opening search/side filter with no matches offers a one-click "Clear filters" action.
- Invalid Move / Invalid FEN: Rejected safely without mutating board state, displaying clear inline feedback.
- Corrupted Storage / Render Fault: Malformed `localStorage` data resets cleanly to validated defaults with a non-blocking warning banner; malformed saved board theme values fall back cleanly to `walnut`; render faults are isolated in route and section error boundaries.

## Acceptance Criteria

- REQ-001 (Ubiquitous): THE SYSTEM SHALL validate every chess move against full FIDE legal move rules through the `chess-board` engine adapter.
- REQ-002 (Event-Driven): WHEN the user selects or drags a piece THE SYSTEM SHALL highlight all legal destination squares and indicate captures distinctly.
- REQ-003 (Event-Driven): WHEN a legal move is played THE SYSTEM SHALL record move history, highlight last move squares, and support stepping first/back/forward/latest.
- REQ-004 (Event-Driven): WHEN the user toggles board orientation THE SYSTEM SHALL flip the board between White and Black perspectives.
- REQ-005 (Event-Driven): WHEN the user runs a Coordinate and Vision Drill THE SYSTEM SHALL prompt algebraic squares (`a1-h8`) and track timer, accuracy percentage, and streak.
- REQ-006 (State-Driven): WHILE blindfold mode is enabled THE SYSTEM SHALL hide all rank (`1-8`) and file (`a-h`) board labels.
- REQ-007 (Ubiquitous): THE SYSTEM SHALL provide 20 core chess openings (10 White, 10 Black) with fully legal main lines.
- REQ-008 (Event-Driven): WHEN the user drills an opening THE SYSTEM SHALL auto-play opponent replies, confirm main-line moves, alert on off-line mistakes, and show hints on request.
- REQ-009 (Event-Driven): WHEN the user drills an endgame THE SYSTEM SHALL validate checkmate, safe pawn promotion, or exact Lucena/Philidor technique while providing defensive replies, blunder alerts, and hints.
- REQ-010 (Event-Driven): WHEN a drill completes THE SYSTEM SHALL persist updated accuracy, streaks, completions, and mastery in validated browser storage.
- REQ-011 (Unwanted Behavior): IF an illegal move or invalid FEN is submitted THEN THE SYSTEM SHALL reject it cleanly with product-language feedback.
- REQ-012 (Unwanted Behavior): IF local storage is corrupted or unavailable THEN THE SYSTEM SHALL recover to safe defaults without crashing.
- REQ-013 (Ubiquitous): THE SYSTEM SHALL render all application routes (`/`, `/board`, `/drills/coordinates`, `/drills/openings`, `/drills/endgames`, `/progress`) without visible text overflowing or overlapping container borders and without horizontal viewport overflow across desktop (`1440px`, `1280px`, `1024px`), tablet (`768px`), and mobile (`390px`, `360px`) viewports.
- REQ-014 (Ubiquitous): THE SYSTEM SHALL render all six chess piece types (King, Queen, Rook, Bishop, Knight, Pawn) for both White and Black using 100% original vector SVG artwork (`viewBox="0 0 64 64"`) authored specifically for this repository with zero copied third-party SVG paths.
- REQ-015 (Ubiquitous): THE SYSTEM SHALL render a Muslim-friendly chess piece design in which the King displays a crescent moon and star finial with no cross symbol and the Bishop displays a clean architectural dome motif with no cross or Christian mitre symbol.
- REQ-016 (Event-Driven): WHEN the user selects any board color theme from the board color theme picker THE SYSTEM SHALL immediately apply that theme's light square, dark square, and coordinate label colors to all chessboards rendered in the application.
- REQ-017 (Event-Driven): WHEN the user changes the board color theme THE SYSTEM SHALL persist the selected theme in Zod-validated browser storage (`chess-trainer:board-theme:v1`) and restore it cleanly on page reload without hydration errors.
- REQ-018 (Unwanted Behavior): IF persisted board theme storage is malformed, contains an unknown theme identifier, or browser storage is unavailable THEN THE SYSTEM SHALL fall back cleanly to the default `walnut` theme without throwing errors.
- REQ-019 (Event-Driven): WHEN the user selects a drill mode (`Find Square`, `Square Color`, or `Name Square`) on `/drills/coordinates` while idle or completed THE SYSTEM SHALL switch the drill interface and evaluation behavior to that mode without resetting saved progress.
- REQ-020 (Event-Driven): WHEN the user runs a `Square Color` drill THE SYSTEM SHALL present a random algebraic square without exposing an unmasked board, evaluate Light or Dark answers (via button click or `L`/`D` keyboard shortcuts) against FIDE square color parity via `getSquareColor`, update accuracy and streak, and show parity feedback on misses.
- REQ-021 (Event-Driven): WHEN the user runs a `Name Square` (reverse) drill THE SYSTEM SHALL highlight the target square on the board without displaying its algebraic text, accept answers via either 4 unique plausible multiple-choice options (always containing the target) or direct 2-character algebraic input, and highlight wrong guesses on the board for immediate spatial feedback.
- REQ-022 (Unwanted Behavior): IF the user submits a syntactically invalid coordinate string in `Name Square` `Type` mode (anything outside `[a-h][1-8]`) THEN THE SYSTEM SHALL display a clear inline `role="alert"` validation message without recording a missed attempt or resetting the current streak.

### Scenario 1: Practice Board Legal Moves and History
- Given the user opens `/board` at the starting position
- When the user plays `e2-e4` and `e7-e5`, steps back one ply, and flips to Black
- Then the board shows the position after `1. e4` from Black's perspective and stepping forward restores `1... e5`

### Scenario 2: Blindfold Coordinate Drill
- Given the user opens `/drills/coordinates` and turns on the hide-labels switch
- When the user starts a session, clicks two target squares correctly, and misses one
- Then rank and file labels stay hidden, accuracy shows `67%`, and best streak shows `2`

### Scenario 3: Guided Opening Drill and Mastery Persistence
- Given the user opens `/drills/openings?opening=sicilian-defense`
- When White plays `1. e4` automatically, the user requests a hint, tests an off-line move, and then plays `c7-c5`
- Then the hint highlights `c7` and `c5`, the off-line move triggers a mistake alert, and `c7-c5` advances the line

### Scenario 4: Original Muslim-Friendly Pieces and Persisted Board Color Themes
- Given the user opens `/board` with the default `walnut` board theme
- When the user views the King and Bishop pieces, selects the `Emerald` board color theme, and reloads the browser
- Then the King renders a crescent moon and star finial, the Bishop renders an architectural dome motif with no cross symbols, and the board restores the `emerald` palette across reloads with zero border or viewport overflow

### Scenario 5: Square Color and Name Square Vision Modes
- Given the user opens `/drills/coordinates`
- When the user runs `Square Color` (answering Light/Dark while the board stays hidden) and `Name Square` (selecting from 4 generated choices or typing a validated algebraic coordinate for the blue highlighted square)
- Then both modes track streak and accuracy, validate invalid typed coordinates with an inline alert without resetting streak, and log mode-labeled sessions in `/progress`

## Traceability

- API: None in v1 (client-side engine and local persistence per ADR-0005)
- Database: None in v1 (`chess-trainer:progress:v1` local storage schema)
- UI: `specs/ui/chess-training-app.md`
- Acceptance: `specs/acceptance/chess-training-app.md`

## Related Specs

- UI: `specs/ui/chess-training-app.md`
- Acceptance: `specs/acceptance/chess-training-app.md`
- ADR: `docs/adr/0005-use-client-side-chess-engine-and-local-progress-storage.md`

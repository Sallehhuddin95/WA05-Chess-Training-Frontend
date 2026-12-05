# Functional Spec Delta: Chess Opening and Endgame Training Web Application

## Formal Requirements (EARS Notation)
- REQ-001 (Ubiquitous): THE SYSTEM SHALL validate every chess move against full FIDE legal move rules (including castling, en passant, pawn promotion, check, checkmate, and stalemate) through the `chess-board` engine adapter.
- REQ-002 (Event-Driven): WHEN the user selects a piece or drags a piece on the interactive chessboard THE SYSTEM SHALL highlight all legal destination squares and indicate captures distinctly.
- REQ-003 (Event-Driven): WHEN a legal move is played THE SYSTEM SHALL record the move in history, highlight the last move's origin and destination squares, and allow stepping backward, forward, to the start, or to the latest position.
- REQ-004 (Event-Driven): WHEN the user toggles board orientation THE SYSTEM SHALL flip the board between White and Black perspectives and update rank and file label ordering accordingly.
- REQ-005 (Event-Driven): WHEN the user starts a Coordinate and Vision Drill THE SYSTEM SHALL prompt target algebraic squares (a1-h8), evaluate each clicked square immediately, and update accuracy percentage, current streak, and remaining or elapsed session time.
- REQ-006 (State-Driven): WHILE blindfold coordinate mode is enabled in the Coordinate and Vision Drill THE SYSTEM SHALL hide all rank (`1-8`) and file (`a-h`) labels on the board.
- REQ-007 (Ubiquitous): THE SYSTEM SHALL provide a structured repertoire of exactly 20 core chess openings (10 played as White and 10 played as Black) whose main-line moves are all legal from the standard starting position.
- REQ-008 (Event-Driven): WHEN the user runs an Opening Repertoire drill THE SYSTEM SHALL orient the board to the opening's player side, automatically execute opponent line moves, confirm correct main-line responses, flag deviations as mistakes with a retry action, and highlight the expected move when a hint is requested.
- REQ-009 (Event-Driven): WHEN the user runs an Endgame Fundamentals drill THE SYSTEM SHALL load the target endgame FEN, evaluate progress toward the drill objective (checkmate, safe pawn promotion, or exact classical technique for Lucena and Philidor positions), play valid defensive responses, provide hints, and flag blunders such as stalemate or losing decisive material.
- REQ-010 (Event-Driven): WHEN any coordinate, opening, or endgame drill completes THE SYSTEM SHALL persist updated completion status, accuracy score, streak records, and mastery state to validated local browser storage so progress restores on subsequent visits.
- REQ-011 (Unwanted Behavior): IF the user attempts an illegal chess move or submits an invalid FEN string THEN THE SYSTEM SHALL reject the input without corrupting board state and display clear product-language feedback.
- REQ-012 (Unwanted Behavior): IF persisted local storage data is malformed or unavailable THEN THE SYSTEM SHALL recover gracefully to a clean default progress state and inform the user without crashing the interface.

## Error and Empty States
- Empty Progress State: Before completing any drill, the Training Hub and Progress page display zeroed counters, clear status badges ("Not started"), and direct action links to start each training mode.
- Filtered Empty State: When opening filters or search text match zero openings, display an empty state card with a button to clear filters.
- Invalid Move / Mistake State: Wrong opening moves, endgame blunders, and wrong coordinate clicks display non-blocking inline feedback with distinct rose styling and immediate retry or hint controls.
- Corrupted Storage / Render Error State: Corrupted `localStorage` JSON falls back to validated defaults via Zod safe parsing. Unhandled route or interactive slice failures render scoped fallback UI with a retry action per `docs/shared/error-handling.md`.

## Acceptance Criteria
### Scenario 1: Legal move validation, history navigation, and board flip
- Given the user is on the Practice Board at the starting chess position
- When the user plays `e2` to `e4` and `e7` to `e5`, steps back one ply, and flips the board to Black perspective
- Then the board displays the position after `1. e4` with rank 1 at the top, highlights `e2` and `e4` as the last move, and stepping forward restores `1... e5`

### Scenario 2: Coordinate vision drill with blindfold toggle and streak tracking
- Given the user is on the Coordinate and Vision Drill and enables the hide-coordinates toggle
- When the user starts a session, clicks the prompted algebraic square accurately twice, and clicks an incorrect square once
- Then rank and file labels remain hidden during the drill, accuracy displays `67%`, best streak records `2`, and wrong-square feedback highlights the missed attempt

### Scenario 3: Guided opening repertoire drill with opponent auto-moves and hint
- Given the user selects the Sicilian Defense (Black) from the 20-opening repertoire
- When the drill starts, the system plays `1. e4` automatically, the user requests a hint, and then executes the expected response `c7` to `c5`
- Then the board orients to Black, highlights the hinted squares `c7` and `c5`, confirms the correct move, and advances to the next opponent line move

### Scenario 4: Opening mistake alert and recovery
- Given the user is drilling the Italian Game (White) and it is White's turn to play `Bc4`
- When the user plays a legal but off-line move `Bb5`
- Then the board displays a mistake alert, reverts the off-line move, increments the mistake counter, and allows the user to play `Bc4`

### Scenario 5: Endgame fundamentals checkmate and guided technique
- Given the user opens the Endgame Fundamentals Drill
- When the user delivers checkmate in the Two Rooks Ladder Mate drill or completes the guided Lucena Bridge sequence
- Then the drill marks the endgame completed, displays the session summary with accuracy, and updates local progress mastery

### Scenario 6: Progress persistence and corrupted storage recovery
- Given the user has completed a coordinate session and mastered an opening
- When the user reloads the browser or navigates to `/progress`
- Then the saved mastery count, accuracy metrics, and recent sessions remain visible; and if stored JSON is corrupted, the app resets safely to default empty progress without throwing

# Functional Spec Delta: Square Color and Name-the-Square Board Vision Modes

## Formal Requirements (EARS Notation)
- REQ-019 (Event-Driven): WHEN the user selects a drill mode (`Find Square`, `Square Color`, or `Name Square`) on `/drills/coordinates` while idle or completed THE SYSTEM SHALL switch the drill interface and evaluation behavior to that mode without resetting saved progress.
- REQ-020 (Event-Driven): WHEN the user runs a `Square Color` drill THE SYSTEM SHALL present a random algebraic square without exposing an unmasked board, evaluate Light or Dark answers (via button click or `L`/`D` keyboard shortcuts) against FIDE square color parity via `getSquareColor`, update accuracy and streak, and show parity feedback on misses.
- REQ-021 (Event-Driven): WHEN the user runs a `Name Square` (reverse) drill THE SYSTEM SHALL highlight the target square on the board without displaying its algebraic text, accept answers via either 4 unique plausible multiple-choice options (always containing the target) or direct 2-character algebraic input, and highlight wrong guesses on the board for immediate spatial feedback.
- REQ-022 (Unwanted Behavior): IF the user submits a syntactically invalid coordinate string in `Name Square` `Type` mode (anything outside `[a-h][1-8]`) THEN THE SYSTEM SHALL display a clear inline `role="alert"` validation message without recording a missed attempt or resetting the current streak.

## Error and Empty States
- Idle Mode Preview: Before starting `Square Color`, display a concise parity primer (`a1` is Dark, `h1` is Light, `e4` is Light) styled with the user's active board colors; before starting `Name Square`, show the board ready with disabled answer controls.
- Invalid Typed Coordinate: Typing and submitting an invalid value such as `z9` or `e` displays `"Enter a valid square from a1 to h8."` via `role="alert"` without penalizing accuracy or streak.
- Completed Session Summary: All three modes display missed squares to review (or clean-run confirmation) and persist session results with the active mode label in `/progress`.

## Acceptance Criteria
### Scenario 1: Square Color blindfold mental visualization drill
- Given the user opens `/drills/coordinates` and selects `Square Color`
- When the user clicks `Start drill`, answers the prompted square's true color (`Light` or `Dark`) accurately, and then answers the next square incorrectly
- Then the chessboard stays masked while running, accuracy and streak update accurately (`100%` streak `1` -> `50%` streak `0`), and the miss feedback explains the square's true color parity

### Scenario 2: Name Square reverse drill with Choices and Type input
- Given the user opens `/drills/coordinates` and selects `Name Square`
- When the user starts a session, selects the matching coordinate from the 4 generated choices, switches to `Type` input, submits an invalid value `z9`, and then submits the highlighted square's exact coordinate
- Then the first answer increments streak to `1`, submitting `z9` renders an inline validation alert without breaking the streak, and typing the correct square increments streak to `2`

### Scenario 3: Session logging with drill mode name
- Given the user completes a `Square Color` or `Name Square` session with at least one attempt
- When the user finishes the session and visits `/progress`
- Then the recent sessions log records the completed session with its mode label and accuracy

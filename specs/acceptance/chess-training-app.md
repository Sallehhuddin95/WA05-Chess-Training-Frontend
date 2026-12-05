# Chess Opening and Endgame Training Acceptance Scenarios

## Status

Accepted

## Scope

Covers interactive chessboard validation and history, coordinate vision blindfold training, 20-opening guided repertoire drills, 8 endgame fundamental drills, and local progress persistence across desktop and mobile viewports.

## Scenarios

### Scenario: Legal move validation, history navigation, and board flip

Given the user opens `/board` at the standard starting position
When the user plays `e2` to `e4` and `e7` to `e5`, steps back one ply, and flips to Black perspective
Then the board renders the position after `1. e4` oriented for Black, highlights `e2` and `e4`, and stepping forward restores `1... e5`

### Scenario: Coordinate vision drill with blindfold toggle and streak tracking

Given the user opens `/drills/coordinates` and enables the hide-labels switch
When the user starts a session, clicks two prompted squares accurately, and misses one square
Then rank and file labels remain hidden, accuracy reads `67%`, best streak reads `2`, and wrong-square feedback highlights the miss

### Scenario: Guided opening repertoire drill with opponent auto-moves and hint

Given the user opens `/drills/openings` and selects the Sicilian Defense (Black)
When White plays `1. e4` automatically, the user clicks Hint, and executes `c7` to `c5`
Then the board is oriented to Black, highlights `c7` and `c5` with a hint arrow, confirms `c5`, and advances the drill

### Scenario: Opening off-line mistake alert and recovery

Given the user is drilling an opening on their turn
When the user plays a legal move that deviates from the opening's main line
Then the app flags the move as off-line with a rose alert, keeps the position before the deviation, increments mistakes, and lets the user play the correct move

### Scenario: Endgame fundamentals checkmate and classical technique

Given the user opens `/drills/endgames`
When the user delivers checkmate in a free-play checkmate drill or completes the guided Lucena Bridge or Philidor Defense line
Then the drill marks the endgame complete and updates local mastery progress

### Scenario: Local progress persistence and corrupted storage recovery

Given the user completes a drill or seeds saved progress in `localStorage`
When the user reloads `/progress` or recovers from malformed stored JSON
Then valid progress restores cleanly across reloads, and malformed JSON recovers safely to default empty progress without crashing

### Scenario: Zero border overlap across viewports, Muslim-friendly pieces, and persisted board color themes

Given the user visits `/`, `/board`, `/drills/coordinates`, `/drills/openings`, `/drills/endgames`, and `/progress` across desktop (`1440px`, `1280px`, `1024px`), tablet (`768px`), and mobile (`390px`, `360px`) viewports
When the user inspects the chess pieces and switches the board color theme from `Walnut` to `Emerald` and reloads
Then zero visible elements overflow container borders or the viewport, all six piece types render original `64x64` artwork with a crescent moon and star King and architectural dome Bishop (no cross symbols), and the `Emerald` board theme persists across reloads

### Scenario: Square Color blindfold recall and Name Square reverse identification

Given the user opens `/drills/coordinates`
When the user selects `Square Color`, answers Light or Dark against the active square without an unmasked board, and then switches to `Name Square` and identifies the highlighted blue square via `Choices` or validated `Type` input
Then both modes update accuracy and streak accurately, reject invalid typed inputs (e.g. `z9`) with an inline alert without breaking the streak, and render with zero border or horizontal overflow across desktop and mobile viewports

# Functional Spec Delta: Responsive Overflow Fixes, Original Muslim-Friendly Chess Pieces, and Persisted Board Color Themes

## Formal Requirements (EARS Notation)
- REQ-013 (Ubiquitous): THE SYSTEM SHALL render all application routes (`/`, `/board`, `/drills/coordinates`, `/drills/openings`, `/drills/endgames`, `/progress`) without visible text overflowing or overlapping container borders and without horizontal viewport overflow across desktop (`1440px`, `1280px`, `1024px`), tablet (`768px`), and mobile (`390px`, `360px`) viewports.
- REQ-014 (Ubiquitous): THE SYSTEM SHALL render all six chess piece types (King, Queen, Rook, Bishop, Knight, Pawn) for both White and Black using 100% original vector SVG artwork (`viewBox="0 0 64 64"`) authored specifically for this repository with zero copied third-party SVG paths.
- REQ-015 (Ubiquitous): THE SYSTEM SHALL render a Muslim-friendly chess piece design in which the King displays a crescent moon and star finial with no cross symbol and the Bishop displays a clean architectural dome motif with no cross or Christian mitre symbol.
- REQ-016 (Event-Driven): WHEN the user selects any board color theme from the board color theme picker THE SYSTEM SHALL immediately apply that theme's light square, dark square, and coordinate label colors to all chessboards rendered in the application.
- REQ-017 (Event-Driven): WHEN the user changes the board color theme THE SYSTEM SHALL persist the selected theme in Zod-validated browser storage (`chess-trainer:board-theme:v1`) and restore it cleanly on page reload without hydration errors.
- REQ-018 (Unwanted Behavior): IF persisted board theme storage is malformed, contains an unknown theme identifier, or browser storage is unavailable THEN THE SYSTEM SHALL fall back cleanly to the default `walnut` theme without throwing errors.

## Error and Empty States
- Malformed or Unknown Saved Theme: Invalid values under `chess-trainer:board-theme:v1` silently fall back to `"walnut"` via `boardThemeSchema.safeParse` without blocking board interaction.
- Unavailable Browser Storage: Theme switching still works in-memory for the active session when `localStorage` throws or is blocked.
- Long Dynamic Strings (FEN strings, opening titles, tab labels): Containers apply `min-w-0`, wrapping, or ellipsis truncation so text never pushes sibling controls or bleeds past card or viewport borders.

## Acceptance Criteria
### Scenario 1: Zero text-border overlap and horizontal overflow across all pages
- Given the user opens `/`, `/board`, `/drills/coordinates`, `/drills/openings`, `/drills/endgames`, and `/progress`
- When each route is rendered at desktop (`1440x900`, `1280x800`, `1024x768`) and mobile (`390x844`, `360x800`) viewports
- Then no metric label (`Accuracy`, `Mistakes`, `Hints`, `Moves`), FEN code box, tab list, or header item overflows its container border or extends past the viewport width

### Scenario 2: Original Muslim-friendly King and Bishop SVG artwork
- Given the user views a chessboard or pawn promotion dialog
- When White and Black chess pieces render in `ChessPieceIcon`
- Then every piece uses the original `64x64` custom artwork set, the King renders its crescent moon and star finial (`data-motif="crescent-star"`), the Bishop renders its dome spire motif (`data-motif="architectural-dome"`), and no piece contains a cross symbol

### Scenario 3: Changing and persisting board color themes
- Given the user opens `/board` or any drill page with the default `walnut` board theme
- When the user selects the `Emerald` board color theme from the theme picker and reloads the page
- Then the chessboard immediately switches to the `emerald` palette (`data-board-theme="emerald"`), saves `"emerald"` to `localStorage`, and restores `"emerald"` after reload

### Scenario 4: Corrupted board theme storage fallback
- Given browser `localStorage` contains invalid JSON or `"unknown-theme"` under `chess-trainer:board-theme:v1`
- When the application hydrates client UI state
- Then the chessboard renders safely using the default `walnut` palette without runtime errors

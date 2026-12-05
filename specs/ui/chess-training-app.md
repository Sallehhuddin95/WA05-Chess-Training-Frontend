# Chess Drill Studio UI Surface

## Status

Accepted

## Goal

Deliver a responsive, focused chess training interface across desktop and mobile viewports with clear board readability, immediate move feedback, and accessible controls.

## Entry Points

- `/` (Training Hub)
- `/board` (Interactive Practice Board)
- `/drills/coordinates` (Board Coordinate & Vision Drill)
- `/drills/openings` (Opening Repertoire Trainer, supports `?opening=<id>`)
- `/drills/endgames` (Endgame Fundamentals Drill, supports `?endgame=<id>`)
- `/progress` (Progress & Session Summary)

## Layout and Sections

- Persistent top navigation bar (`max-w-7xl`) with single-line route links, compact board color theme popover (`Walnut`, `Emerald`, `Green`, `Ocean`, `Sand`, `Slate`) with 2x2 visual color swatches persisted in browser storage, and collapsible mobile navigation drawer with inline board theme swatches.
- Drill pages use a rebalanced responsive grid (catalog sidebar `276px`, responsive square chessboard, and spacious controls/coaching panel with `min-w-0` guards) so metric tiles (`Accuracy`, `Mistakes`, `Hints`, `Moves`), FEN strings, and tab lists never touch or overlap container borders.
- Dashboard and Progress pages display KPI summary cards, mastery progress bars, tabbed checklists, and recent session logs.

## Interactive Elements

- Interactive 8x8 chessboard using original `64x64` Muslim-friendly vector pieces (crescent moon and star King, architectural dome Bishop, scalloped diadem Queen, crenellated Rook, minimalist geometric Knight, tapered Pawn), supporting click-to-move and HTML5 drag-and-drop, legal target dots/capture rings, last-move highlights, check glow, amber hint arrows, green correct flashes, rose blunder flashes with subtle shake animation, and six selectable board color themes.
- Pawn promotion modal dialog when promoting a pawn.
- Move history step buttons (`|<`, `<`, `>`, `>|`), clickable algebraic move list, flip board button, coordinate vision mode switcher (`Find Square`, `Square Color` with themed Light/Dark buttons and `L`/`D` shortcuts, `Name Square` with `Choices`/`Type` toggle and validated input), blindfold switch, timer/perspective/category filters, hint button, and local progress reset confirmation dialog.

## Loading State

- Progress queries initialize with safe empty defaults while hydrating browser storage so layouts render immediately without layout shift.

## Empty State

- Unplayed catalog items show "Not started" indicators and direct action buttons.
- Empty recent sessions list displays guidance and links to Coordinate and Opening drills.
- Empty opening search results provide a "Clear filters" button.

## Error State

- Invalid FEN input renders an inline `role="alert"` validation message.
- Corrupted `localStorage` displays a dismissible warning banner in the global banner bar.
- Route crashes are caught by `src/app/error.tsx` and `src/app/drills/error.tsx`; interactive panels are wrapped in `SectionErrorBoundary`.

## Responsive Behavior

- Desktop (`>= 1024px`, verified at `1440px`, `1280px`, `1024px`): Multi-column board + side panel layout with single-line horizontal navigation and zero text-border overlap.
- Tablet & Mobile (`< 1024px`, verified at `768px`, `390px`, `360px`, and `Pixel 7`): Collapsible navigation drawer, wrapping tab bars, truncated FEN displays, single-column stacked board (`w-full aspect-square`) and controls, and zero horizontal scroll or border overflow.

## Accessibility Notes

- Every square is a native `<button>` with descriptive `aria-label` (for example `Square e2, White Pawn`).
- Landmarks use semantic `<header>`, `<nav>`, `<main>`, `<section>`, and `<footer>` elements.
- Switches, tabs, and dialogs use Radix UI accessible primitives with keyboard focus rings.

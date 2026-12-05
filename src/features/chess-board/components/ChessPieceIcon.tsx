import type { BoardPiece } from "../types/board";

export interface ChessPieceIconProps {
  piece: BoardPiece;
  className?: string;
}

/**
 * Original "Crescent Classic" chess piece SVG set (viewBox 0 0 64 64),
 * authored from scratch specifically for Chess Drill Studio.
 * Muslim-friendly design: King bears a crescent moon and star finial,
 * and Bishop uses an architectural pointed dome motif (no cross symbols).
 */
export function ChessPieceIcon({ piece, className }: ChessPieceIconProps) {
  const isWhite = piece.color === "w";
  const bodyFill = isWhite ? "#fcfaf5" : "#1f1b18";
  const bodyStroke = isWhite ? "#1f1a17" : "#110f0d";
  const accentStroke = isWhite ? "#3f3a34" : "#ede8de";
  const ornamentFill = isWhite ? "#1f1a17" : "#ede8de";

  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      aria-hidden="true"
      focusable="false"
      data-piece-set="crescent-original-v1"
      data-piece-type={piece.type}
      data-piece-color={piece.color}
    >
      {piece.type === "p" ? (
        <g
          fill={bodyFill}
          stroke={bodyStroke}
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect x="16" y="51" width="32" height="5.5" rx="2.5" />
          <path d="M20 51 C21 47.5 23 46.5 24 46 H40 C41 46.5 43 47.5 44 51 Z" />
          <path d="M24 46 C25.5 40 27 36 27.5 31.5 H36.5 C37 36 38.5 40 40 46 Z" />
          <rect x="23.5" y="27.5" width="17" height="4.5" rx="2.25" />
          <circle cx="32" cy="19.5" r="7.5" />
          {!isWhite ? (
            <path
              d="M20.5 51 H43.5 M25.5 46 H38.5 M26 29.8 H38"
              fill="none"
              stroke={accentStroke}
              strokeWidth="1.5"
            />
          ) : null}
        </g>
      ) : null}

      {piece.type === "r" ? (
        <g
          fill={bodyFill}
          stroke={bodyStroke}
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect x="14" y="51" width="36" height="5.5" rx="2.5" />
          <path d="M18 51 L20.5 46 H43.5 L46 51 Z" />
          <path d="M21.5 46 L23 26.5 H41 L42.5 46 Z" />
          <path d="M18 22 H46 L42.5 26.5 H21.5 Z" />
          <path d="M18 22 V12.5 H24.5 V17 H29 V12.5 H35 V17 H39.5 V12.5 H46 V22 Z" />
          <path
            d="M29.5 43.5 V36.5 Q32 33 34.5 36.5 V43.5"
            fill="none"
            stroke={accentStroke}
            strokeWidth="1.7"
          />
          {!isWhite ? (
            <path
              d="M19 51 H45 M21.5 46 H42.5 M22 26.5 H42 M20 22 H44"
              fill="none"
              stroke={accentStroke}
              strokeWidth="1.5"
            />
          ) : null}
        </g>
      ) : null}

      {piece.type === "n" ? (
        <g
          fill={bodyFill}
          stroke={bodyStroke}
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect x="14" y="51" width="36" height="5.5" rx="2.5" />
          <path d="M18 51 L20.5 46.5 H43.5 L46 51 Z" />
          <path d="M20.5 46.5 C20.5 39 24.5 34.5 29.5 30.5 L21 32.5 C16.5 33.5 14 30.5 15.5 26.5 L21.5 19 C23.5 16.5 25.5 13.5 27.5 10.5 L31.5 14.5 C38 14.5 44.5 19.5 46.5 28.5 C48.2 35.8 46.2 42 43.5 46.5 Z" />
          <path
            d="M34.5 18.5 C39.5 21.5 42.5 29 41 42"
            fill="none"
            stroke={accentStroke}
            strokeWidth="1.8"
          />
          {!isWhite ? (
            <path
              d="M19 51 H45 M21.5 46.5 H42.5"
              fill="none"
              stroke={accentStroke}
              strokeWidth="1.5"
            />
          ) : null}
        </g>
      ) : null}

      {piece.type === "b" ? (
        <g
          data-motif="architectural-dome"
          fill={bodyFill}
          stroke={bodyStroke}
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect x="15" y="51" width="34" height="5.5" rx="2.5" />
          <path d="M19 51 L21.5 46.5 H42.5 L45 51 Z" />
          <path d="M22.5 46.5 C24 41.5 25 38.5 24.5 35.5 H39.5 C39 38.5 40 41.5 41.5 46.5 Z" />
          <rect x="22" y="32" width="20" height="4" rx="2" />
          <path d="M22.5 32 C18.5 26.5 21.5 19 32 13.5 C42.5 19 45.5 26.5 41.5 32 Z" />
          <circle cx="32" cy="10.2" r="3.1" />
          <path
            d="M32 19.5 L35.5 24.5 L32 29.5 L28.5 24.5 Z"
            fill={ornamentFill}
            stroke="none"
          />
          {!isWhite ? (
            <path
              d="M19.5 51 H44.5 M22.5 46.5 H41.5 M24.5 34 H39.5"
              fill="none"
              stroke={accentStroke}
              strokeWidth="1.5"
            />
          ) : null}
        </g>
      ) : null}

      {piece.type === "q" ? (
        <g
          fill={bodyFill}
          stroke={bodyStroke}
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect x="13" y="51" width="38" height="5.5" rx="2.5" />
          <path d="M17 51 L19.5 46 H44.5 L47 51 Z" />
          <path d="M19.5 46 L11.5 22.5 L21.5 31.5 L23 17.5 L29 29.5 L32 15.5 L35 29.5 L41 17.5 L42.5 31.5 L52.5 22.5 L44.5 46 Z" />
          <circle cx="11" cy="20.5" r="2.3" />
          <circle cx="22.8" cy="15.3" r="2.4" />
          <circle cx="32" cy="13.2" r="2.6" />
          <circle cx="41.2" cy="15.3" r="2.4" />
          <circle cx="53" cy="20.5" r="2.3" />
          <path
            d="M21 41.5 Q32 39 43 41.5"
            fill="none"
            stroke={accentStroke}
            strokeWidth="1.6"
          />
          <path
            d="M32 33.5 L34.6 36.8 L32 40 L29.4 36.8 Z"
            fill={ornamentFill}
            stroke="none"
          />
          {!isWhite ? (
            <path
              d="M17.5 51 H46.5 M20.5 46 H43.5"
              fill="none"
              stroke={accentStroke}
              strokeWidth="1.5"
            />
          ) : null}
        </g>
      ) : null}

      {piece.type === "k" ? (
        <g
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <g
            data-motif="crescent-star"
            fill={bodyFill}
            stroke={bodyStroke}
            strokeWidth={isWhite ? "1.9" : "1.4"}
          >
            <path d="M34.1 5.5 A6.8 6.8 0 1 0 37.2 15.5 A5.4 5.4 0 0 1 34.1 5.5 Z" />
            <polygon
              points="36.5,7.3 37.2,9.2 39.3,9.3 37.6,10.6 38.2,12.5 36.5,11.4 34.8,12.5 35.4,10.6 33.7,9.3 35.8,9.2"
              fill={isWhite ? "#1f1a17" : "#1f1b18"}
              stroke={bodyStroke}
              strokeWidth="0.6"
            />
          </g>

          <g
            fill={bodyFill}
            stroke={bodyStroke}
            strokeWidth="2.2"
          >
            <path d="M30 22.5 L30.8 18.5 H33.2 L34 22.5 Z" />
            <path d="M25 46 C23.5 35.5 25.5 25.5 32 22 C38.5 25.5 40.5 35.5 39 46 Z" />
            <path d="M18 46 C12 38 11.5 28 18 25 C23 22.8 28.5 26.5 32 32.5 C35.5 26.5 41 22.8 46 25 C52.5 28 52 38 46 46 Z" />
            <path d="M17 51 L19.5 46 H44.5 L47 51 Z" />
            <rect x="13" y="51" width="38" height="5.5" rx="2.5" />
            <path
              d="M19.5 41.5 Q32 38.5 44.5 41.5 M18 46 Q32 43.2 46 46 M16 51 Q32 49 48 51"
              fill="none"
              stroke={accentStroke}
              strokeWidth="1.5"
            />
            <path
              d="M32 34.5 V40.5"
              fill="none"
              stroke={accentStroke}
              strokeWidth="1.6"
            />
          </g>
        </g>
      ) : null}
    </svg>
  );
}

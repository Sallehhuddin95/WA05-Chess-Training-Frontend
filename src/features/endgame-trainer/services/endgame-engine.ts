import {
  applyMove,
  applySanMove,
  evaluateMaterialBalance,
  getAllLegalMoves,
  getGameStatus,
  getPieceMap,
  getSquareCoords,
  type ChessSquare,
  type MoveRecord,
  type PieceColor,
  type PromotionPiece,
} from "@/features/chess-board";
import type { EndgameDrill } from "../types/endgame";

function findKingSquare(fen: string, color: PieceColor): ChessSquare | null {
  const pieces = getPieceMap(fen);
  for (const [square, piece] of Object.entries(pieces)) {
    if (piece && piece.type === "k" && piece.color === color) {
      return square as ChessSquare;
    }
  }
  return null;
}

function centerDistance(square: ChessSquare): number {
  const { file, rank } = getSquareCoords(square);
  return Math.abs(file - 3.5) + Math.abs(rank - 3.5);
}

function manhattanDistance(a: ChessSquare, b: ChessSquare): number {
  const ca = getSquareCoords(a);
  const cb = getSquareCoords(b);
  return Math.abs(ca.file - cb.file) + Math.abs(ca.rank - cb.rank);
}

function scoreEndgamePosition(fen: string, attackingColor: PieceColor): number {
  const status = getGameStatus(fen);

  if (status.isCheckmate) {
    return status.winner === attackingColor ? 100_000 : -100_000;
  }

  if (status.isDraw || status.isStalemate) {
    return 0;
  }

  const rawMaterial = evaluateMaterialBalance(fen);
  const material = attackingColor === "w" ? rawMaterial : -rawMaterial;

  const defendingColor: PieceColor = attackingColor === "w" ? "b" : "w";
  const attackerKing = findKingSquare(fen, attackingColor);
  const defenderKing = findKingSquare(fen, defendingColor);
  const pieces = getPieceMap(fen);

  let positional = 0;

  if (defenderKing) {
    // Push defending king toward edges and corners
    positional += centerDistance(defenderKing) * 28;
  }

  if (attackerKing && defenderKing) {
    // Bring attacking king closer to enemy king
    positional += (14 - manhattanDistance(attackerKing, defenderKing)) * 12;
  }

  // Reward advancing attacker's pawns and placing attacker's king ahead of pawns
  for (const [square, piece] of Object.entries(pieces)) {
    if (!piece || piece.type !== "p" || piece.color !== attackingColor) {
      continue;
    }
    const coords = getSquareCoords(square as ChessSquare);
    const advancement = attackingColor === "w" ? coords.rank : 7 - coords.rank;
    positional += advancement * 35;

    if (attackerKing) {
      const kingCoords = getSquareCoords(attackerKing);
      const isKingAhead =
        attackingColor === "w"
          ? kingCoords.rank > coords.rank
          : kingCoords.rank < coords.rank;
      if (isKingAhead) {
        positional += 25;
      }
      positional += (7 - Math.abs(kingCoords.file - coords.file)) * 6;
    }
  }

  return material * 10 + positional;
}

function minimax(
  fen: string,
  depth: number,
  alpha: number,
  beta: number,
  isMaximizing: boolean,
  attackingColor: PieceColor,
): number {
  const status = getGameStatus(fen);
  if (depth === 0 || status.isGameOver) {
    const score = scoreEndgamePosition(fen, attackingColor);
    // Prefer faster checkmates
    if (score >= 90_000) {
      return score + depth * 100;
    }
    if (score <= -90_000) {
      return score - depth * 100;
    }
    return score;
  }

  const moves = getAllLegalMoves(fen);
  let nextAlpha = alpha;
  let nextBeta = beta;

  if (isMaximizing) {
    let best = -Infinity;
    for (const move of moves) {
      // Skip underpromotions unless needed
      if (move.promotion && move.promotion !== "q") {
        continue;
      }
      const applied = applyMove(fen, {
        from: move.from,
        to: move.to,
        promotion: move.promotion,
      });
      if (!applied.isOk) continue;

      const value = minimax(
        applied.fen,
        depth - 1,
        nextAlpha,
        nextBeta,
        false,
        attackingColor,
      );
      if (value > best) {
        best = value;
      }
      if (best > nextAlpha) {
        nextAlpha = best;
      }
      if (nextBeta <= nextAlpha) {
        break;
      }
    }
    return best;
  }

  let best = Infinity;
  for (const move of moves) {
    if (move.promotion && move.promotion !== "q") {
      continue;
    }
    const applied = applyMove(fen, {
      from: move.from,
      to: move.to,
      promotion: move.promotion,
    });
    if (!applied.isOk) continue;

    const value = minimax(
      applied.fen,
      depth - 1,
      nextAlpha,
      nextBeta,
      true,
      attackingColor,
    );
    if (value < best) {
      best = value;
    }
    if (best < nextBeta) {
      nextBeta = best;
    }
    if (nextBeta <= nextAlpha) {
      break;
    }
  }

  return best;
}

export function pickBestEndgameMove(
  fen: string,
  attackingColor: PieceColor,
  depth: number = 2,
): { from: ChessSquare; to: ChessSquare; san: string; promotion?: PromotionPiece } | null {
  const status = getGameStatus(fen);
  if (status.isGameOver) {
    return null;
  }

  const moves = getAllLegalMoves(fen);
  const isTurnMaximizing = status.turn === attackingColor;

  let bestMove = moves[0] ?? null;
  let bestScore = isTurnMaximizing ? -Infinity : Infinity;

  for (const move of moves) {
    if (move.promotion && move.promotion !== "q") {
      continue;
    }
    const applied = applyMove(fen, {
      from: move.from,
      to: move.to,
      promotion: move.promotion,
    });
    if (!applied.isOk) continue;

    const score = minimax(
      applied.fen,
      Math.max(0, depth - 1),
      -Infinity,
      Infinity,
      !isTurnMaximizing,
      attackingColor,
    );

    if (
      (isTurnMaximizing && score > bestScore) ||
      (!isTurnMaximizing && score < bestScore)
    ) {
      bestScore = score;
      bestMove = move;
    }
  }

  if (!bestMove) {
    return null;
  }

  return {
    from: bestMove.from,
    to: bestMove.to,
    san: bestMove.san,
    promotion: bestMove.promotion,
  };
}

export function getPlayerColorForEndgame(drill: EndgameDrill): PieceColor {
  return drill.playerSide === "white" ? "w" : "b";
}

export function isPlayerTurnInGuidedEndgame(
  drill: EndgameDrill,
  fen: string,
): boolean {
  const status = getGameStatus(fen);
  return status.turn === getPlayerColorForEndgame(drill);
}

export function isFreePlayEndgameWon(
  drill: EndgameDrill,
  fen: string,
): { isWon: boolean; summary: string | null } {
  const playerColor = getPlayerColorForEndgame(drill);
  const status = getGameStatus(fen);

  if (status.isCheckmate && status.winner === playerColor) {
    return {
      isWon: true,
      summary: "Checkmate delivered cleanly.",
    };
  }

  if (drill.goal === "promote-and-win") {
    const pieces = getPieceMap(fen);
    const hasPromotedMajorPiece = Object.values(pieces).some(
      (piece) =>
        piece &&
        piece.color === playerColor &&
        (piece.type === "q" || piece.type === "r"),
    );

    if (hasPromotedMajorPiece && !status.isDraw && !status.isStalemate) {
      const materialForPlayer =
        playerColor === "w"
          ? evaluateMaterialBalance(fen)
          : -evaluateMaterialBalance(fen);

      // Ensure opponent cannot capture the newly promoted piece immediately
      const defenderReply =
        status.turn !== playerColor
          ? pickBestEndgameMove(fen, playerColor, 1)
          : null;

      if (defenderReply) {
        const afterReply = applyMove(fen, defenderReply);
        if (afterReply.isOk) {
          const afterMaterial =
            playerColor === "w"
              ? evaluateMaterialBalance(afterReply.fen)
              : -evaluateMaterialBalance(afterReply.fen);
          if (afterMaterial >= 500 && !afterReply.status.isDraw) {
            return {
              isWon: true,
              summary:
                "Pawn promoted safely with a decisive winning advantage.",
            };
          }
        }
      } else if (materialForPlayer >= 500) {
        return {
          isWon: true,
          summary: "Pawn promoted safely with a decisive winning advantage.",
        };
      }
    }
  }

  return { isWon: false, summary: null };
}

export function getExpectedGuidedEndgameMove(
  drill: EndgameDrill,
  fen: string,
  plyIndex: number,
): {
  san: string;
  from: ChessSquare;
  to: ChessSquare;
  promotion?: PromotionPiece;
  coachingNote: string;
} | null {
  const step = drill.guidedLine?.[plyIndex];
  if (!step) {
    return null;
  }

  const applied = applySanMove(fen, step.san);
  if (!applied.isOk) {
    return null;
  }

  return {
    san: applied.move.san,
    from: applied.move.from,
    to: applied.move.to,
    promotion: applied.move.promotion,
    coachingNote: step.coachingNote,
  };
}

export function executeGuidedOpponentMove(
  drill: EndgameDrill,
  fen: string,
  plyIndex: number,
):
  | {
      isOk: true;
      move: MoveRecord;
      nextFen: string;
      coachingNote: string;
      isComplete: boolean;
    }
  | { isOk: false; error: string } {
  const step = drill.guidedLine?.[plyIndex];
  if (!step) {
    return { isOk: false, error: "No opponent move remaining." };
  }

  const applied = applySanMove(fen, step.san);
  if (!applied.isOk) {
    return { isOk: false, error: applied.error };
  }

  const nextPly = plyIndex + 1;
  return {
    isOk: true,
    move: { ...applied.move, ply: nextPly },
    nextFen: applied.fen,
    coachingNote: step.coachingNote,
    isComplete: nextPly >= (drill.guidedLine?.length ?? 0),
  };
}

import type { EndgameDrill } from "../types/endgame";

export const ENDGAMES_CATALOG: readonly EndgameDrill[] = [
  {
    id: "two-rooks-mate",
    title: "Two Rooks Ladder Mate",
    category: "Checkmate",
    difficulty: "Beginner",
    mode: "free-play",
    goal: "checkmate",
    playerSide: "white",
    fen: "4k3/8/8/8/8/8/R6R/4K3 w - - 0 1",
    objectiveSummary:
      "Deliver checkmate by alternating rook checks up the board (ladder technique).",
    coachingTips: [
      "Keep your rooks on adjacent files or ranks so they push the enemy king back step by step.",
      "Do not let the enemy king attack an undefended rook; swing it to the opposite edge if threatened.",
      "Your king does not even need to help when you have two rooks.",
    ],
  },
  {
    id: "queen-king-mate",
    title: "King + Queen vs. King",
    category: "Checkmate",
    difficulty: "Beginner",
    mode: "free-play",
    goal: "checkmate",
    playerSide: "white",
    fen: "8/8/4k3/8/8/2Q5/8/4K3 w - - 0 1",
    objectiveSummary:
      "Shrink the Black king's box to the edge, bring your king close, and mate without stalemating.",
    coachingTips: [
      "Place the queen a knight's jump away from the enemy king to shrink its box systematically.",
      "Always leave the enemy king at least two squares until your king arrives to deliver mate.",
      "Double-check for stalemate when the enemy king reaches a corner square.",
    ],
  },
  {
    id: "rook-king-mate",
    title: "King + Rook vs. King",
    category: "Checkmate",
    difficulty: "Intermediate",
    mode: "free-play",
    goal: "checkmate",
    playerSide: "white",
    fen: "8/8/3k4/8/8/8/2R5/4K3 w - - 0 1",
    objectiveSummary:
      "Cut off the Black king with the rook, take opposition with your king, and force mate on the edge.",
    coachingTips: [
      "Use the rook to restrict the enemy king along a rank or file.",
      "Walk your king into opposition directly facing the enemy king before giving rook check.",
      "Use a waiting rook move along its rank if the kings are off by one square.",
    ],
  },
  {
    id: "king-pawn-opposition",
    title: "King + Pawn: Direct Opposition",
    category: "Pawn Endgame",
    difficulty: "Beginner",
    mode: "free-play",
    goal: "promote-and-win",
    playerSide: "white",
    fen: "4k3/8/8/4K3/4P3/8/8/8 w - - 0 1",
    objectiveSummary:
      "Keep your king ahead of the pawn, take opposition on the 6th rank, and safely promote.",
    coachingTips: [
      "Do not push the pawn prematurely; advance your king to e6 or f6 first.",
      "Once your king reaches the 6th rank in front of the pawn, promotion is forced.",
      "Outflank the defending king toward d7 or f7 to clear the promotion square.",
    ],
  },
  {
    id: "king-pawn-key-squares",
    title: "King + Pawn: Key Squares",
    category: "Pawn Endgame",
    difficulty: "Intermediate",
    mode: "free-play",
    goal: "promote-and-win",
    playerSide: "white",
    fen: "8/3k4/8/8/3K4/3P4/8/8 w - - 0 1",
    objectiveSummary:
      "Lead with your king to occupy the key squares (c5, d5, e5) and escort the d-pawn to promotion.",
    coachingTips: [
      "For a pawn on the 3rd rank, the key squares sit two ranks ahead (c5, d5, e5).",
      "Play Kd5 immediately to seize the central key square and direct opposition.",
      "Advance the pawn only after your king has cleared the path ahead.",
    ],
  },
  {
    id: "lucena-position",
    title: "Lucena Position (Building the Bridge)",
    category: "Rook Endgame",
    difficulty: "Club",
    mode: "guided-line",
    goal: "technique",
    playerSide: "white",
    fen: "1K1k4/1P6/8/8/8/8/r7/2R5 w - - 0 1",
    objectiveSummary:
      "Execute the classic Lucena bridge to shelter your king from vertical checks and promote on b8.",
    coachingTips: [
      "Step 1: Push Black's king one extra file away with 1. Rd1+.",
      "Step 2: Lift your rook to the 4th rank (2. Rd4!) to prepare the shield.",
      "Step 3: Zigzag your king down toward the 5th rank until Rb4 blocks the checks permanently.",
    ],
    guidedLine: [
      {
        san: "Rd1+",
        coachingNote:
          "Drive Black's king away from the b-file so it cannot assist the defense.",
      },
      {
        san: "Ke7",
        coachingNote: "Black steps to e7, now cut off by two files.",
      },
      {
        san: "Rd4",
        coachingNote:
          "Key Lucena move! Lift the rook to the 4th rank to build the bridge later.",
      },
      {
        san: "Rb2",
        coachingNote:
          "Black prepares to harass your king with vertical checks along the b- and c-files.",
      },
      {
        san: "Kc7",
        coachingNote:
          "Step out from in front of your b7 pawn and threaten b8=Q immediately.",
      },
      {
        san: "Rc2+",
        coachingNote: "Black starts checking from behind along the c-file.",
      },
      {
        san: "Kb6",
        coachingNote:
          "Keep defending the b7 pawn while marching your king toward the 4th-rank bridge.",
      },
      {
        san: "Rb2+",
        coachingNote: "Black checks again on the b-file.",
      },
      {
        san: "Kc6",
        coachingNote:
          "Step to c6, keeping the b7 pawn protected while drawing closer to your rook.",
      },
      {
        san: "Rc2+",
        coachingNote: "Black gives another vertical check.",
      },
      {
        san: "Kb5",
        coachingNote:
          "Reach the 5th rank so your king can support the rook interposition on b4.",
      },
      {
        san: "Rb2+",
        coachingNote: "Black delivers one last check.",
      },
      {
        san: "Rb4",
        coachingNote:
          "Bridge complete! Your rook blocks the check safely, and b8=Q is now unstoppable.",
      },
    ],
  },
  {
    id: "philidor-position",
    title: "Philidor Position (Third-Rank Defense)",
    category: "Rook Endgame",
    difficulty: "Club",
    mode: "guided-line",
    goal: "technique",
    playerSide: "black",
    fen: "4k3/R7/8/4PK2/8/8/8/1r6 b - - 0 1",
    objectiveSummary:
      "Hold the draw as Black by blocking White's king on the 6th rank, then checking from behind.",
    coachingTips: [
      "Step 1: Place your rook on the 6th rank (Black's 3rd rank) to deny White's king the e6 and f6 squares.",
      "Step 2: As soon as White pushes e6, drop your rook all the way to the 1st rank.",
      "Step 3: Deliver checks from behind; White's king has no square to hide.",
    ],
    guidedLine: [
      {
        san: "Rb6",
        coachingNote:
          "Occupy your 3rd rank (6th rank) so White's king cannot advance past the pawn.",
      },
      {
        san: "e6",
        coachingNote:
          "White pushes the pawn forward because the king is blocked out of e6 and f6.",
      },
      {
        san: "Rb1",
        coachingNote:
          "Drop immediately to the 1st rank! Now White's king has zero shelter from rear checks.",
      },
      {
        san: "Kf6",
        coachingNote: "White threatens Ra8# checkmate.",
      },
      {
        san: "Rf1+",
        coachingNote:
          "Check from behind to stop checkmate and drive White's king away.",
      },
      {
        san: "Ke5",
        coachingNote: "White tries to step away from the checks.",
      },
      {
        san: "Re1+",
        coachingNote:
          "Keep checking from behind. White cannot make progress: textbook Philidor draw!",
      },
    ],
  },
  {
    id: "queen-vs-seventh-rank-pawn",
    title: "Queen vs. 7th-Rank Central Pawn",
    category: "Queen Endgame",
    difficulty: "Intermediate",
    mode: "guided-line",
    goal: "technique",
    playerSide: "white",
    fen: "8/8/8/K7/8/7Q/3pk3/8 w - - 0 1",
    objectiveSummary:
      "Force Black's king onto d1 in front of its own pawn with checks so your king can approach and win the pawn.",
    coachingTips: [
      "Give checks to prevent promotion and herd the enemy king toward d1.",
      "Whenever Black's king blocks its own pawn on d1, gain a free tempo to bring your king closer.",
      "Repeat until your king attacks and captures the pawn.",
    ],
    guidedLine: [
      {
        san: "Qg4+",
        coachingNote: "Check immediately to stop d1=Q and start herding the king.",
      },
      {
        san: "Ke1",
        coachingNote: "Black stays next to the promotion square.",
      },
      {
        san: "Qe4+",
        coachingNote: "Force Black's king to block its own pawn on d1.",
      },
      {
        san: "Kd1",
        coachingNote: "Black steps onto d1, temporarily blocking promotion.",
      },
      {
        san: "Kb4",
        coachingNote: "Use the free tempo to march your king closer to the pawn.",
      },
      {
        san: "Kc1",
        coachingNote: "Black clears d1 to re-threaten promotion.",
      },
      {
        san: "Qc4+",
        coachingNote: "Check on the c-file to push Black's king back onto d1.",
      },
      {
        san: "Kd1",
        coachingNote: "Black blocks the pawn again.",
      },
      {
        san: "Kc3",
        coachingNote: "Bring your king right up to attack the d2 pawn.",
      },
      {
        san: "Ke1",
        coachingNote: "Black steps out trying to guard d2.",
      },
      {
        san: "Qe4+",
        coachingNote: "Deflect Black's king away from defending the d2 pawn.",
      },
      {
        san: "Kf2",
        coachingNote: "Black's king is forced off the pawn.",
      },
      {
        san: "Kxd2",
        coachingNote: "Capture the pawn cleanly. The K+Q vs K endgame is an easy win.",
      },
    ],
  },
] as const;

export function getEndgameById(endgameId: string): EndgameDrill | undefined {
  return ENDGAMES_CATALOG.find((item) => item.id === endgameId);
}

export function getEndgameProgressRefs() {
  return ENDGAMES_CATALOG.map((endgame) => ({
    id: endgame.id,
    title: endgame.title,
    subtitle: endgame.objectiveSummary,
    tag: endgame.category,
  }));
}

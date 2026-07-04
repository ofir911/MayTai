interface Guess {
  homeScore: number;
  awayScore: number;
}

interface Result {
  homeScore: number;
  awayScore: number;
}

function outcome(homeScore: number, awayScore: number): "home" | "away" | "draw" {
  if (homeScore > awayScore) return "home";
  if (homeScore < awayScore) return "away";
  return "draw";
}

/** 3 points for an exact score, 1 point for the correct outcome (win/draw/loss), 0 otherwise. */
export function scorePrediction(guess: Guess, result: Result): number {
  if (guess.homeScore === result.homeScore && guess.awayScore === result.awayScore) {
    return 3;
  }
  if (outcome(guess.homeScore, guess.awayScore) === outcome(result.homeScore, result.awayScore)) {
    return 1;
  }
  return 0;
}

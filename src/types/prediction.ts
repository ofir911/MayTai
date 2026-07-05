export interface PredictionDTO {
  id: string;
  matchId: string;
  homeScore: number;
  awayScore: number;
  points: number | null;
}

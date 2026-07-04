import type { Stage } from "@/lib/scores/types";

const STAGE_LABELS: Record<Stage, string> = {
  GROUP: "שלב הבתים",
  ROUND_OF_32: "שלב ה-32",
  ROUND_OF_16: "שמינית גמר",
  QUARTER_FINAL: "רבע גמר",
  SEMI_FINAL: "חצי גמר",
  THIRD_PLACE: "משחק על מקום שלישי",
  FINAL: "הגמר",
};

export function stageLabel(stage: Stage): string {
  return STAGE_LABELS[stage] ?? stage;
}

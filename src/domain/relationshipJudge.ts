import type { RelationshipStatement, RelationStatus } from "./types.ts";

export function judgeStatement(
  statement: RelationshipStatement,
  decision: RelationStatus,
  evidencePointIds: string[],
) {
  return decision === statement.status
    && statement.requiredPointIds.every((pointId) => evidencePointIds.includes(pointId));
}

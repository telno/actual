/**
 * Someone whose accounts are tracked in the budget. Stored in the budget
 * file and unrelated to `UserEntity`, which is a login on the sync server.
 */
export type BudgetUserEntity = {
  id: string;
  name: string;
  sort_order: number;
  tombstone?: boolean;
};

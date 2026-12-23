import { createApp } from '#server/app';
import * as db from '#server/db';
import { mutator } from '#server/mutators';
import { undoable } from '#server/undo';
import type { BudgetUserEntity } from '#types/models';

export type BudgetUsersHandlers = {
  'budget-users-get': typeof getBudgetUsers;
  'budget-user-create': typeof createBudgetUser;
  'budget-user-update': typeof updateBudgetUser;
  'budget-user-delete': typeof deleteBudgetUser;
};

export const app = createApp<BudgetUsersHandlers>();
app.method('budget-users-get', getBudgetUsers);
app.method('budget-user-create', mutator(undoable(createBudgetUser)));
app.method('budget-user-update', mutator(undoable(updateBudgetUser)));
app.method('budget-user-delete', mutator(undoable(deleteBudgetUser)));

async function getBudgetUsers(): Promise<BudgetUserEntity[]> {
  const users = await db.getBudgetUsers();
  return users.map(user => ({
    id: user.id,
    name: user.name,
    sort_order: user.sort_order,
  }));
}

async function createBudgetUser({
  name,
}: Pick<BudgetUserEntity, 'name'>): Promise<BudgetUserEntity['id']> {
  return db.insertBudgetUser({ name });
}

async function updateBudgetUser({
  id,
  name,
}: Pick<BudgetUserEntity, 'id' | 'name'>): Promise<void> {
  await db.updateBudgetUser({ id, name });
}

async function deleteBudgetUser({
  id,
}: Pick<BudgetUserEntity, 'id'>): Promise<BudgetUserEntity['id']> {
  await db.deleteBudgetUser({ id });
  return id;
}

import { app as accountsApp } from '#server/accounts/app';
import { app } from '#server/budget-users/app';
import * as db from '#server/db';
import { loadMappings } from '#server/db/mappings';
import { ensureLocalSchema } from '#server/local-schema';
import { SHARED_USER_ID } from '#shared/accounts';

beforeEach(async () => {
  await global.emptyDatabase()();
  await loadMappings();
});

async function getAccount(id: string) {
  const accounts = await accountsApp.handlers['accounts-get']();
  return accounts.find(account => account.id === id);
}

describe('budget users app', () => {
  it('creates, renames and lists users in creation order', async () => {
    const samId = await app.handlers['budget-user-create']({ name: ' Sam ' });
    const alexId = await app.handlers['budget-user-create']({ name: 'Alex' });
    await app.handlers['budget-user-update']({ id: alexId, name: 'Alexis' });

    const users = await app.handlers['budget-users-get']();
    expect(users.map(({ id, name }) => ({ id, name }))).toEqual([
      { id: samId, name: 'Sam' },
      { id: alexId, name: 'Alexis' },
    ]);
  });

  it('rejects empty and duplicate names', async () => {
    const id = await app.handlers['budget-user-create']({ name: 'Sam' });
    const otherId = await app.handlers['budget-user-create']({ name: 'Alex' });

    await expect(
      app.handlers['budget-user-create']({ name: '  ' }),
    ).rejects.toThrow(/required/);
    await expect(
      app.handlers['budget-user-create']({ name: 'sam' }),
    ).rejects.toThrow(/already exists/);
    await expect(
      app.handlers['budget-user-update']({ id: otherId, name: 'SAM' }),
    ).rejects.toThrow(/already exists/);

    // Changing only the case of its own name is fine
    await app.handlers['budget-user-update']({ id, name: 'SAM' });
  });

  it('clears the owner of accounts owned by a deleted user only', async () => {
    const samId = await app.handlers['budget-user-create']({ name: 'Sam' });
    const alexId = await app.handlers['budget-user-create']({ name: 'Alex' });
    const owners = { acct1: samId, acct2: alexId, acct3: SHARED_USER_ID };
    for (const [id, user_id] of Object.entries(owners)) {
      await db.insertAccount({ id, name: id });
      await accountsApp.handlers['account-update']({ id, user_id });
    }

    await app.handlers['budget-user-delete']({ id: samId });

    const users = await app.handlers['budget-users-get']();
    expect(users.map(user => user.id)).toEqual([alexId]);
    expect((await getAccount('acct1'))?.user_id).toBeNull();
    expect((await getAccount('acct2'))?.user_id).toBe(alexId);
    expect((await getAccount('acct3'))?.user_id).toBe(SHARED_USER_ID);
  });
});

describe('account owner and type', () => {
  it('are unset by default, and are kept by unrelated updates', async () => {
    await db.insertAccount({ id: 'acct1', name: 'Checking' });
    expect(await getAccount('acct1')).toMatchObject({
      user_id: null,
      type: null,
    });

    await accountsApp.handlers['account-update']({
      id: 'acct1',
      user_id: SHARED_USER_ID,
      type: 'cash',
    });
    await accountsApp.handlers['account-update']({
      id: 'acct1',
      name: 'Renamed',
    });
    expect(await getAccount('acct1')).toMatchObject({
      name: 'Renamed',
      user_id: SHARED_USER_ID,
      type: 'cash',
    });

    await accountsApp.handlers['account-update']({
      id: 'acct1',
      user_id: null,
      type: null,
    });
    expect(await getAccount('acct1')).toMatchObject({
      user_id: null,
      type: null,
    });
  });

  it('rejects an unknown type', async () => {
    await db.insertAccount({ id: 'acct1', name: 'Checking' });
    await expect(
      accountsApp.handlers['account-update']({
        id: 'acct1',
        // @ts-expect-error not a valid type
        type: 'piggy-bank',
      }),
    ).rejects.toThrow(/Unknown account type/);
  });
});

describe('ensureLocalSchema', () => {
  it('keeps existing data and leaves no migration behind', async () => {
    const id = await app.handlers['budget-user-create']({ name: 'Sam' });
    ensureLocalSchema(db.getDatabase()!);

    const users = await app.handlers['budget-users-get']();
    expect(users.map(user => user.id)).toEqual([id]);
  });
});

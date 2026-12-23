import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { Button } from '@actual-app/components/button';
import { InitialFocus } from '@actual-app/components/initial-focus';
import { Input } from '@actual-app/components/input';
import { theme } from '@actual-app/components/theme';
import { spacing } from '@actual-app/components/tokens';
import { View } from '@actual-app/components/view';
import type { BudgetUserEntity } from '@actual-app/core/types/models';

import {
  useCreateBudgetUserMutation,
  useDeleteBudgetUserMutation,
  useUpdateBudgetUserMutation,
} from '#budget-users';
import { useBudgetUsers } from '#hooks/useBudgetUsers';
import { pushModal } from '#modals/modalsSlice';
import { useDispatch } from '#redux';

import { SettingsGroup } from './SettingsGroup';
import { SettingsRow } from './SettingsRow';

// A name field on a page about users looks like a login form to password
// managers, which then cover it with their own suggestions
const noAutofillProps = {
  autoComplete: 'off',
  'data-1p-ignore': true,
  'data-bwignore': true,
  'data-lpignore': 'true',
};

function findUserByName(
  users: BudgetUserEntity[],
  name: string,
  exceptId?: BudgetUserEntity['id'],
) {
  const normalized = name.trim().toUpperCase();
  return users.find(
    user => user.id !== exceptId && user.name.toUpperCase() === normalized,
  );
}

function DuplicateNameError({ name }: { name: string }) {
  return (
    <View role="alert" style={{ color: theme.errorText }}>
      <Trans>{{ name }} already exists.</Trans>
    </View>
  );
}

type BudgetUserRowProps = {
  user: BudgetUserEntity;
  users: BudgetUserEntity[];
};

function BudgetUserRow({ user, users }: BudgetUserRowProps) {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const { mutate: updateUser } = useUpdateBudgetUserMutation();
  const { mutate: deleteUser } = useDeleteBudgetUserMutation();
  const [isEditing, setIsEditing] = useState(false);
  const [editedName, setEditedName] = useState('');
  const duplicate = findUserByName(users, editedName, user.id);

  const onStartEditing = () => {
    setEditedName(user.name);
    setIsEditing(true);
  };

  const onRename = () => {
    if (duplicate) {
      return;
    }
    const trimmed = editedName.trim();
    if (!trimmed || trimmed === user.name) {
      setIsEditing(false);
      return;
    }
    updateUser(
      { id: user.id, name: trimmed },
      { onSuccess: () => setIsEditing(false) },
    );
  };

  const onDelete = () => {
    dispatch(
      pushModal({
        modal: {
          name: 'confirm-delete',
          options: {
            message: t(
              'Are you sure you want to delete the user "{{name}}"? Their accounts will be kept but no longer have a user.',
              { name: user.name },
            ),
            onConfirm: () => deleteUser({ id: user.id }),
          },
        },
      }),
    );
  };

  if (isEditing) {
    return (
      <SettingsRow
        title={
          <InitialFocus>
            <Input
              {...noAutofillProps}
              aria-label={t('Name')}
              value={editedName}
              onChangeValue={setEditedName}
              onEnter={onRename}
              onEscape={() => setIsEditing(false)}
              onBlur={() => setIsEditing(false)}
            />
          </InitialFocus>
        }
        description={duplicate && <DuplicateNameError name={duplicate.name} />}
      />
    );
  }

  return (
    <SettingsRow
      title={user.name}
      control={
        <View style={{ flexDirection: 'row', gap: spacing.sm }}>
          <Button
            aria-label={t('Rename {{name}}', { name: user.name })}
            onPress={onStartEditing}
          >
            <Trans>Rename</Trans>
          </Button>
          <Button
            aria-label={t('Delete {{name}}', { name: user.name })}
            onPress={onDelete}
          >
            <Trans>Delete</Trans>
          </Button>
        </View>
      }
    />
  );
}

export function BudgetUsers() {
  const { t } = useTranslation();
  const { data: users = [] } = useBudgetUsers();
  const { mutate: createUser, isPending } = useCreateBudgetUserMutation();
  const [newName, setNewName] = useState('');
  const duplicate = findUserByName(users, newName);
  const canAdd = newName.trim() !== '' && !duplicate && !isPending;

  const onAdd = () => {
    if (canAdd) {
      createUser({ name: newName }, { onSuccess: () => setNewName('') });
    }
  };

  return (
    <SettingsGroup
      title={t('People in this budget')}
      description={t(
        "Each account can belong to one of these users, or be shared by all of them. Set this from the account's menu.",
      )}
    >
      {users.map(user => (
        <BudgetUserRow key={user.id} user={user} users={users} />
      ))}
      <SettingsRow
        title={
          <Input
            {...noAutofillProps}
            aria-label={t('Add a person')}
            placeholder={t('Add a person')}
            value={newName}
            onChangeValue={setNewName}
            onEnter={onAdd}
          />
        }
        description={duplicate && <DuplicateNameError name={duplicate.name} />}
        control={
          <Button variant="primary" isDisabled={!canAdd} onPress={onAdd}>
            <Trans>Add</Trans>
          </Button>
        }
      />
    </SettingsGroup>
  );
}

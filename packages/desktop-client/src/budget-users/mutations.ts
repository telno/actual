import { useTranslation } from 'react-i18next';

import { send } from '@actual-app/core/platform/client/connection';
import type { BudgetUserEntity } from '@actual-app/core/types/models';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { v4 as uuidv4 } from 'uuid';

import { accountQueries } from '#accounts';
import { addNotification } from '#notifications/notificationsSlice';
import { useDispatch } from '#redux';

import { budgetUserQueries } from './queries';

function useErrorNotification() {
  const dispatch = useDispatch();

  return (message: string, error: Error) => {
    console.error(message, error);
    dispatch(
      addNotification({
        notification: {
          id: uuidv4(),
          type: 'error',
          message,
          pre: error.message,
        },
      }),
    );
  };
}

export function useCreateBudgetUserMutation() {
  const queryClient = useQueryClient();
  const notifyError = useErrorNotification();
  const { t } = useTranslation();

  return useMutation({
    mutationFn: ({ name }: Pick<BudgetUserEntity, 'name'>) =>
      send('budget-user-create', { name }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: budgetUserQueries.lists() }),
    onError: error =>
      notifyError(
        t('There was an error creating the user. Please try again.'),
        error,
      ),
  });
}

export function useUpdateBudgetUserMutation() {
  const queryClient = useQueryClient();
  const notifyError = useErrorNotification();
  const { t } = useTranslation();

  return useMutation({
    mutationFn: ({ id, name }: Pick<BudgetUserEntity, 'id' | 'name'>) =>
      send('budget-user-update', { id, name }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: budgetUserQueries.lists() }),
    onError: error =>
      notifyError(
        t('There was an error updating the user. Please try again.'),
        error,
      ),
  });
}

export function useDeleteBudgetUserMutation() {
  const queryClient = useQueryClient();
  const notifyError = useErrorNotification();
  const { t } = useTranslation();

  return useMutation({
    mutationFn: ({ id }: Pick<BudgetUserEntity, 'id'>) =>
      send('budget-user-delete', { id }),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: budgetUserQueries.lists() }),
        queryClient.invalidateQueries({ queryKey: accountQueries.lists() }),
      ]);
    },
    onError: error =>
      notifyError(
        t('There was an error deleting the user. Please try again.'),
        error,
      ),
  });
}

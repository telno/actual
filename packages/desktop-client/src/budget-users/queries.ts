import { send } from '@actual-app/core/platform/client/connection';
import type { BudgetUserEntity } from '@actual-app/core/types/models';
import { queryOptions } from '@tanstack/react-query';

export const budgetUserQueries = {
  all: () => ['budget-users'],
  lists: () => [...budgetUserQueries.all(), 'lists'],
  list: () =>
    queryOptions<BudgetUserEntity[]>({
      queryKey: [...budgetUserQueries.lists()],
      queryFn: () => send('budget-users-get'),
      placeholderData: [],
      // Manually invalidated when users change
      staleTime: Infinity,
    }),
};

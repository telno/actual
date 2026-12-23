import { useQuery } from '@tanstack/react-query';

import { budgetUserQueries } from '#budget-users';

export function useBudgetUsers() {
  return useQuery(budgetUserQueries.list());
}

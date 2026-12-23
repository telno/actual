import { useTranslation } from 'react-i18next';

import { SHARED_USER_ID } from '@actual-app/core/shared/accounts';
import type { AccountType } from '@actual-app/core/shared/accounts';
import type { AccountEntity } from '@actual-app/core/types/models';

import { useBudgetUsers } from './useBudgetUsers';

export function useAccountTypeLabels(): Record<AccountType, string> {
  const { t } = useTranslation();

  return {
    cash: t('Cash'),
    investment: t('Investment'),
    asset: t('Asset'),
    'credit-card': t('Credit card'),
    loan: t('Loan'),
    mortgage: t('Mortgage'),
    liability: t('Liability'),
  };
}

/** The display names of an account's user and type, or null where unset */
export function useAccountDetailLabels(
  account?: Pick<AccountEntity, 'type' | 'user_id'>,
): { user: string | null; type: string | null } {
  const { t } = useTranslation();
  const typeLabels = useAccountTypeLabels();
  const { data: users = [] } = useBudgetUsers();

  return {
    user:
      account?.user_id === SHARED_USER_ID
        ? t('Shared')
        : (users.find(user => user.id === account?.user_id)?.name ?? null),
    type: account?.type ? typeLabels[account.type] : null,
  };
}

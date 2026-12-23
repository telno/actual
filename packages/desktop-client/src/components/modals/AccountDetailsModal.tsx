import { useTranslation } from 'react-i18next';

import { Menu } from '@actual-app/components/menu';
import { Select } from '@actual-app/components/select';
import type { SelectOption } from '@actual-app/components/select';
import { spacing } from '@actual-app/components/tokens';
import { View } from '@actual-app/components/view';
import {
  ACCOUNT_TYPES,
  isAccountType,
  SHARED_USER_ID,
} from '@actual-app/core/shared/accounts';

import { useUpdateAccountMutation } from '#accounts';
import {
  Modal,
  ModalCloseButton,
  ModalHeader,
  ModalTitle,
} from '#components/common/Modal';
import { FormField, FormLabel } from '#components/forms';
import { useAccount } from '#hooks/useAccount';
import { useAccountTypeLabels } from '#hooks/useAccountDetailLabels';
import { useBudgetUsers } from '#hooks/useBudgetUsers';
import type { Modal as ModalType } from '#modals/modalsSlice';

type AccountDetailsModalProps = Extract<
  ModalType,
  { name: 'account-details' }
>['options'];

// Select works with strings, so "not set" needs one of its own
const UNSET = '';

export function AccountDetailsModal({ accountId }: AccountDetailsModalProps) {
  const { t } = useTranslation();
  const account = useAccount(accountId);
  const { data: users = [] } = useBudgetUsers();
  const typeLabels = useAccountTypeLabels();
  const { mutate: updateAccount } = useUpdateAccountMutation();

  if (!account) {
    return null;
  }

  const userOptions: SelectOption[] = [
    [UNSET, t('Not set')],
    [SHARED_USER_ID, t('Shared')],
  ];
  if (users.length > 0) {
    userOptions.push(
      Menu.line,
      ...users.map((user): SelectOption => [user.id, user.name]),
    );
  }
  const typeOptions: SelectOption[] = [
    [UNSET, t('Not set')],
    Menu.line,
    ...ACCOUNT_TYPES.map((type): SelectOption => [type, typeLabels[type]]),
  ];

  return (
    <Modal name="account-details">
      {({ state }) => (
        <>
          <ModalHeader
            title={<ModalTitle title={account.name} shrinkOnOverflow />}
            rightContent={<ModalCloseButton onPress={() => state.close()} />}
          />
          <View style={{ gap: spacing.lg }}>
            <FormField>
              <FormLabel title={t('User')} htmlFor="account-user" />
              <Select
                id="account-user"
                options={userOptions}
                value={account.user_id ?? UNSET}
                defaultLabel={t('Not set')}
                onChange={value =>
                  updateAccount({
                    account: { id: account.id, user_id: value || null },
                  })
                }
              />
            </FormField>
            <FormField>
              <FormLabel title={t('Type')} htmlFor="account-type" />
              <Select
                id="account-type"
                options={typeOptions}
                value={account.type ?? UNSET}
                defaultLabel={t('Not set')}
                onChange={value =>
                  updateAccount({
                    account: {
                      id: account.id,
                      type: isAccountType(value) ? value : null,
                    },
                  })
                }
              />
            </FormField>
          </View>
        </>
      )}
    </Modal>
  );
}

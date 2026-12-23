export const ACCOUNT_TYPES = [
  'cash',
  'investment',
  'asset',
  'credit-card',
  'loan',
  'mortgage',
  'liability',
] as const;

export type AccountType = (typeof ACCOUNT_TYPES)[number];

export function isAccountType(value: unknown): value is AccountType {
  return ACCOUNT_TYPES.some(type => type === value);
}

/** The `user_id` of an account that belongs to every user equally */
export const SHARED_USER_ID = 'shared';

import type { UserRole } from '@/lib/types/domain';

export type Permission =
  | 'manage_business_settings'
  | 'manage_reward_rules'
  | 'manage_staff'
  | 'manage_payment_settings'
  | 'view_audit_logs'
  | 'export_reports'
  | 'view_all_customers'
  | 'view_bills'
  | 'initiate_payment_qr'
  | 'validate_coupon'
  | 'reserve_coupon'
  | 'redeem_coupon'
  | 'view_own_data'
  | 'scratch_own_coupon';

const ROLE_PERMISSIONS: Record<UserRole, ReadonlySet<Permission>> = {
  OWNER: new Set<Permission>([
    'manage_business_settings',
    'manage_reward_rules',
    'manage_staff',
    'manage_payment_settings',
    'view_audit_logs',
    'export_reports',
    'view_all_customers',
    'view_bills',
    'initiate_payment_qr',
    'validate_coupon',
    'reserve_coupon',
    'redeem_coupon',
    'view_own_data',
    'scratch_own_coupon',
  ]),
  MANAGER: new Set<Permission>([
    'export_reports',
    'view_all_customers',
    'view_bills',
    'initiate_payment_qr',
    'validate_coupon',
    'reserve_coupon',
    'redeem_coupon',
  ]),
  CASHIER: new Set<Permission>([
    'view_all_customers',
    'view_bills',
    'initiate_payment_qr',
    'validate_coupon',
    'reserve_coupon',
    'redeem_coupon',
  ]),
  CUSTOMER: new Set<Permission>(['view_own_data', 'scratch_own_coupon']),
};

export function hasPermission(role: UserRole, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role]?.has(permission) ?? false;
}

export function assertPermission(role: UserRole, permission: Permission): void {
  if (!hasPermission(role, permission)) {
    throw new Error(`FORBIDDEN: Role ${role} lacks permission ${permission}`);
  }
}

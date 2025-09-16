export enum AdminRole {
  SUPER_ADMIN = 'super_admin',
  ADMIN = 'admin',
  MODERATOR = 'moderator',
  SUPPORT = 'support',
  ANALYST = 'analyst'
}

export enum Permission {
  // User Management
  VIEW_USERS = 'view_users',
  EDIT_USERS = 'edit_users',
  DELETE_USERS = 'delete_users',
  BLOCK_USERS = 'block_users',
  MANAGE_USER_ROLES = 'manage_user_roles',
  
  // Content Management
  VIEW_ADS = 'view_ads',
  APPROVE_ADS = 'approve_ads',
  REJECT_ADS = 'reject_ads',
  EDIT_ADS = 'edit_ads',
  DELETE_ADS = 'delete_ads',
  MANAGE_CATEGORIES = 'manage_categories',
  
  // System Management
  VIEW_ANALYTICS = 'view_analytics',
  MANAGE_SETTINGS = 'manage_settings',
  VIEW_LOGS = 'view_logs',
  MANAGE_BACKUPS = 'manage_backups',
  SYSTEM_MAINTENANCE = 'system_maintenance',
  
  // Financial Management
  VIEW_REVENUE = 'view_revenue',
  MANAGE_PAYMENTS = 'manage_payments',
  EXPORT_DATA = 'export_data',
  
  // Communication
  SEND_NOTIFICATIONS = 'send_notifications',
  MANAGE_ANNOUNCEMENTS = 'manage_announcements',
  VIEW_SUPPORT_TICKETS = 'view_support_tickets',
  
  // Security
  MANAGE_SECURITY = 'manage_security',
  VIEW_AUDIT_LOGS = 'view_audit_logs',
  MANAGE_API_KEYS = 'manage_api_keys'
}

export const ROLE_PERMISSIONS: Record<AdminRole, Permission[]> = {
  [AdminRole.SUPER_ADMIN]: Object.values(Permission),
  
  [AdminRole.ADMIN]: [
    Permission.VIEW_USERS,
    Permission.EDIT_USERS,
    Permission.BLOCK_USERS,
    Permission.VIEW_ADS,
    Permission.APPROVE_ADS,
    Permission.REJECT_ADS,
    Permission.EDIT_ADS,
    Permission.DELETE_ADS,
    Permission.MANAGE_CATEGORIES,
    Permission.VIEW_ANALYTICS,
    Permission.VIEW_LOGS,
    Permission.VIEW_REVENUE,
    Permission.SEND_NOTIFICATIONS,
    Permission.VIEW_SUPPORT_TICKETS,
    Permission.VIEW_AUDIT_LOGS
  ],
  
  [AdminRole.MODERATOR]: [
    Permission.VIEW_USERS,
    Permission.VIEW_ADS,
    Permission.APPROVE_ADS,
    Permission.REJECT_ADS,
    Permission.EDIT_ADS,
    Permission.MANAGE_CATEGORIES,
    Permission.VIEW_ANALYTICS,
    Permission.SEND_NOTIFICATIONS,
    Permission.VIEW_SUPPORT_TICKETS
  ],
  
  [AdminRole.SUPPORT]: [
    Permission.VIEW_USERS,
    Permission.EDIT_USERS,
    Permission.VIEW_ADS,
    Permission.VIEW_ANALYTICS,
    Permission.VIEW_SUPPORT_TICKETS
  ],
  
  [AdminRole.ANALYST]: [
    Permission.VIEW_USERS,
    Permission.VIEW_ADS,
    Permission.VIEW_ANALYTICS,
    Permission.VIEW_LOGS,
    Permission.VIEW_REVENUE,
    Permission.EXPORT_DATA
  ]
};

export interface AdminUser {
  id: string;
  username: string;
  email: string;
  role: AdminRole;
  permissions: Permission[];
  isActive: boolean;
  lastLogin?: Date;
  createdAt: Date;
  updatedAt: Date;
  profile: {
    firstName: string;
    lastName: string;
    avatar?: string;
    phone?: string;
    department?: string;
  };
  security: {
    twoFactorEnabled: boolean;
    lastPasswordChange: Date;
    failedLoginAttempts: number;
    lockedUntil?: Date;
  };
}

export class PermissionManager {
  static hasPermission(user: AdminUser, permission: Permission): boolean {
    if (!user.isActive) return false;
    if (user.security.lockedUntil && user.security.lockedUntil > new Date()) return false;
    return user.permissions.includes(permission);
  }
  
  static hasAnyPermission(user: AdminUser, permissions: Permission[]): boolean {
    return permissions.some(permission => this.hasPermission(user, permission));
  }
  
  static hasAllPermissions(user: AdminUser, permissions: Permission[]): boolean {
    return permissions.every(permission => this.hasPermission(user, permission));
  }
  
  static canAccessRoute(user: AdminUser, route: string): boolean {
    const routePermissions: Record<string, Permission[]> = {
      '/admin': [Permission.VIEW_ANALYTICS],
      '/admin/users': [Permission.VIEW_USERS],
      '/admin/ads': [Permission.VIEW_ADS],
      '/admin/analytics': [Permission.VIEW_ANALYTICS],
      '/admin/settings': [Permission.MANAGE_SETTINGS],
      '/admin/logs': [Permission.VIEW_LOGS],
      '/admin/security': [Permission.MANAGE_SECURITY]
    };
    
    const requiredPermissions = routePermissions[route] || [];
    return this.hasAnyPermission(user, requiredPermissions);
  }
}

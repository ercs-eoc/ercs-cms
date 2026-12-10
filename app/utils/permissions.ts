import {
    type AdminAreaFilter,
    AdminAreaLevel,
    UserRole,
} from '#generated/types/graphql';
import type {
    RouteConfig,
    RouteKeys,
} from '#root/config/routes';

export const SUPER_ADMIN_ROLES: UserRole[] = [
    UserRole.SuperAdmin,
];

export const ADMIN_ROLES: UserRole[] = [
    UserRole.SuperAdmin,
    UserRole.RegionalAdmin,
];

export const PMER_ROLES: UserRole[] = [
    ...ADMIN_ROLES,
    UserRole.PmerUser,
];

const REGIONAL_ROLES: UserRole[] = [
    UserRole.RegionalAdmin,
    UserRole.RegionalUser,
];

export function hasRole(role: UserRole | null | undefined, roles: UserRole[]) {
    return !!role && roles.includes(role);
}

export function isRegionalRole(role: UserRole | null | undefined) {
    return hasRole(role, REGIONAL_ROLES);
}

export function canAccessRoute(
    route: Pick<RouteConfig, 'visibility' | 'allowedRoles'>,
    role: UserRole | null | undefined,
) {
    if (route.visibility !== 'is-authenticated') {
        return true;
    }
    return hasRole(role, route.allowedRoles ?? ADMIN_ROLES);
}

export function getDefaultRoute(role: UserRole | null | undefined): RouteKeys {
    if (role === UserRole.PmerUser) {
        return 'pmer';
    }
    if (role === UserRole.RegionalAdmin) {
        return 'ourWorks';
    }
    return 'home';
}

// NOTE: Super Admin can also tag content at the national (country) level,
// so country is offered alongside regions where enabled
export function getAdminAreaFilters(
    level: AdminAreaLevel,
    withCountry: boolean | undefined,
    role: UserRole | null | undefined,
): AdminAreaFilter {
    if (withCountry && level === AdminAreaLevel.Region && role === UserRole.SuperAdmin) {
        return { level, OR: { level: AdminAreaLevel.Country } };
    }
    return { level };
}

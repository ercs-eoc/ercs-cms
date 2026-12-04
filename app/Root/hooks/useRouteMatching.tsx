import { use } from 'react';
import { generatePath } from 'react-router';

import UserContext from '#contexts/UserContext';
import type { RouteKeys } from '#root/config/routes';
import routes from '#root/config/routes';
import { canAccessRoute } from '#utils/permissions';

export interface Attrs {
    [key: string]: string | undefined;
}

function useRouteMatching(routeKey: RouteKeys, attrs?: Attrs) {
    const { authenticated, user } = use(UserContext);

    const to = routes[routeKey];

    if (!to) {
        return undefined;
    }

    const {
        visibility,
        path,
    } = to;

    if (visibility === 'is-not-authenticated' && authenticated) {
        return undefined;
    }

    if (visibility === 'is-authenticated' && !authenticated) {
        return undefined;
    }

    if (!canAccessRoute(to, user?.role)) {
        return undefined;
    }

    return {
        to: generatePath(path ?? '/', { ...attrs }),
    };
}

export default useRouteMatching;

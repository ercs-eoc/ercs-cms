import { useMemo } from 'react';
import { listToMap } from '@togglecorp/fujs';

import {
    AdminAreaLevel,
    useAdminAreasQuery,
} from '#generated/types/graphql';
import type {
    REGION_LEVEL,
    WOREDA_LEVEL,
    ZONE_LEVEL,
} from '#utils/common';

export default function useRegionMap(
    level: REGION_LEVEL | ZONE_LEVEL | WOREDA_LEVEL,
) {
    const [{ data }] = useAdminAreasQuery({
        variables: {
            // NOTE: Records can also be tagged with the country (national level)
            filters: level === AdminAreaLevel.Region
                ? { level, OR: { level: AdminAreaLevel.Country } }
                : { level },
        },
    });

    return useMemo(() => (
        listToMap(
            data?.adminAreas?.results,
            (region) => region.id,
            (region) => region.name,
        ) ?? {}
    ), [data]);
}

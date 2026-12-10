import {
    use,
    useCallback,
    useMemo,
    useState,
} from 'react';
import {
    SearchMultiSelectInput,
    type SearchMultiSelectInputProps,
} from '@ifrc-go/ui';
import { unique } from '@togglecorp/fujs';
import { useClient } from 'urql';

import UserContext from '#contexts/UserContext';
import {
    AdminAreaLevel,
    AdminAreasDocument,
    type AdminAreasQuery,
    type AdminAreasQueryVariables,
    useAdminAreasQuery,
} from '#generated/types/graphql';
import {
    idSelector,
    nameSelector,
    type REGION_LEVEL,
    type WOREDA_LEVEL,
    type ZONE_LEVEL,
} from '#utils/common';
import {
    getAdminAreaFilters,
    isRegionalRole,
} from '#utils/permissions';

export type AdminAreaItem = NonNullable<NonNullable<AdminAreasQuery['adminAreas']>['results']>[number];

type Def = { containerClassName?: string; };
type RegionSearchMultiSelectInputProps<NAME> = SearchMultiSelectInputProps<
    string,
    NAME,
    AdminAreaItem,
    Def,
    'onSearchValueChange' | 'searchOptions' | 'optionsPending'
    | 'keySelector' | 'labelSelector' | 'totalOptionsCount' | 'onShowDropdownChange'
    | 'selectedOnTop'
> & {
    level: REGION_LEVEL | ZONE_LEVEL | WOREDA_LEVEL;
    withCountry?: boolean;
};

function RegionSearchMultiSelectInput<const NAME>(
    props: RegionSearchMultiSelectInputProps<NAME>,
) {
    const {
        className,
        name,
        value,
        onChange,
        onOptionsChange,
        level = AdminAreaLevel.Region,
        disabled,
        readOnly,
        withCountry,
        ...otherProps
    } = props;

    const { user } = use(UserContext);
    const [opened, setOpened] = useState(false);
    const client = useClient();

    const variables = useMemo(() => ({
        filters: getAdminAreaFilters(level, withCountry, user?.role),
    }), [level, withCountry, user?.role]);

    const [{ data: adminAreasData, fetching }] = useAdminAreasQuery({
        pause: !opened,
        variables,
    });

    const regionOptions = useMemo(
        () => adminAreasData?.adminAreas?.results ?? [],
        [adminAreasData?.adminAreas?.results],
    );

    const handleSelectAllClick = useCallback(async () => {
        // NOTE: options are fetched lazily on dropdown open, so fetch here
        // when select all is clicked before the dropdown was ever opened
        const options = regionOptions.length > 0
            ? regionOptions
            : ((await client.query<AdminAreasQuery, AdminAreasQueryVariables>(
                AdminAreasDocument,
                variables,
            ).toPromise()).data?.adminAreas?.results ?? []);

        const allIds = options.map(idSelector);
        if (allIds.length > 0) {
            onChange(allIds, name);
            if (onOptionsChange) {
                onOptionsChange((existingOptions) => {
                    const safeOptions = existingOptions ?? [];
                    return unique([...safeOptions, ...options], idSelector);
                });
            }
        }
    }, [regionOptions, client, variables, onChange, name, onOptionsChange]);

    // NOTE: Regional roles only see data from their own region,
    // so filtering by region is meaningless for them
    if (level === AdminAreaLevel.Region && isRegionalRole(user?.role)) {
        return null;
    }

    return (
        <SearchMultiSelectInput
            // eslint-disable-next-line react/jsx-props-no-spreading
            {...otherProps}
            className={className}
            name={name}
            value={value}
            onChange={onChange}
            onOptionsChange={onOptionsChange}
            searchOptions={regionOptions}
            keySelector={idSelector}
            labelSelector={nameSelector}
            onShowDropdownChange={setOpened}
            optionsPending={fetching}
            totalOptionsCount={regionOptions.length}
            disabled={disabled}
            readOnly={readOnly}
            selectedOnTop={false}
            onSelectAllButtonClick={handleSelectAllClick}
        />
    );
}

export default RegionSearchMultiSelectInput;

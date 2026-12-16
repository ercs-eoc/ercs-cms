import {
    use,
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
} from 'react';
import {
    SearchMultiSelectInput,
    type SearchMultiSelectInputProps,
} from '@ifrc-go/ui';
import { unique } from '@togglecorp/fujs';

import UserContext from '#contexts/UserContext';
import {
    AdminAreaLevel,
    type AdminAreasQuery,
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
    const [selectAllRequested, setSelectAllRequested] = useState(false);
    const [searchText, setSearchText] = useState<string | undefined>();
    const selectAllPendingRef = useRef(false);

    const variables = useMemo(() => ({
        filters: getAdminAreaFilters(level, withCountry, user?.role),
    }), [level, withCountry, user?.role]);

    const [{ data: adminAreasData, fetching }] = useAdminAreasQuery({
        // NOTE: options are fetched lazily on dropdown open or on select all
        pause: !opened && !selectAllRequested,
        variables,
    });

    const regionOptions = useMemo(() => {
        const search = searchText?.trim().toLowerCase() ?? '';
        return (adminAreasData?.adminAreas?.results ?? [])
            .filter((item) => item.name.toLowerCase().includes(search));
    }, [adminAreasData?.adminAreas?.results, searchText]);

    const selectAll = useCallback(() => {
        const allIds = regionOptions.map(idSelector);
        if (allIds.length > 0) {
            onChange(allIds, name);
            if (onOptionsChange) {
                onOptionsChange((existingOptions) => {
                    const safeOptions = existingOptions ?? [];
                    return unique([...safeOptions, ...regionOptions], idSelector);
                });
            }
        }
    }, [regionOptions, onChange, name, onOptionsChange]);

    // NOTE: select all clicked before options were loaded, apply once they arrive
    useEffect(() => {
        if (selectAllPendingRef.current && adminAreasData) {
            selectAllPendingRef.current = false;
            selectAll();
        }
    }, [adminAreasData, selectAll]);

    const handleSelectAllClick = useCallback(() => {
        if (adminAreasData) {
            selectAll();
        } else {
            selectAllPendingRef.current = true;
            setSelectAllRequested(true);
        }
    }, [adminAreasData, selectAll]);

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
            onSearchValueChange={setSearchText}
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

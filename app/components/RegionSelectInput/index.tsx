import {
    use,
    useEffect,
    useMemo,
} from 'react';
import { SelectInput } from '@ifrc-go/ui';

import UserContext from '#contexts/UserContext';
import {
    AdminAreaLevel,
    useAdminAreasQuery,
    UserRole,
} from '#generated/types/graphql';
import {
    idSelector,
    nameSelector,
    type REGION_LEVEL,
    type WOREDA_LEVEL,
    type ZONE_LEVEL,
} from '#utils/common';

export interface Props<NAME extends string | undefined> {
    className?: string;
    name: NAME;
    value: string | undefined | null;
    onChange: (value: string | undefined, name: NAME) => void;
    placeholder?: string;
    error?: string;
    disabled?: boolean;
    level: REGION_LEVEL | ZONE_LEVEL | WOREDA_LEVEL;
    scoped?: boolean;
}

function RegionSelectInput<NAME extends string | undefined>(props: Props<NAME>) {
    const {
        className,
        name,
        value,
        onChange,
        placeholder,
        error,
        disabled,
        level = AdminAreaLevel.Region,
        scoped,
    } = props;

    const { user } = use(UserContext);
    const lockedRegion = scoped && user?.role === UserRole.RegionalAdmin
        ? user.regionId
        : undefined;

    useEffect(() => {
        if (lockedRegion && !value) {
            onChange(lockedRegion, name);
        }
    }, [lockedRegion, value, onChange, name]);

    const [{ data: adminAreasData }] = useAdminAreasQuery({
        variables: {
            filters: {
                level,
            },
        },
    });

    const regionOptions = useMemo(() => (
        adminAreasData?.adminAreas?.results ?? []
    ), [adminAreasData?.adminAreas?.results]);

    return (
        <SelectInput
            className={className}
            name={name}
            placeholder={placeholder}
            value={value}
            onChange={onChange}
            options={regionOptions}
            keySelector={idSelector}
            labelSelector={nameSelector}
            nonClearable={false}
            error={error}
            disabled={disabled || !!lockedRegion}
        />
    );
}

export default RegionSelectInput;

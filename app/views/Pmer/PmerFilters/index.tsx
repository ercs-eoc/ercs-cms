import {
    Button,
    SelectInput,
    TextInput,
} from '@ifrc-go/ui';
import { type EntriesAsList } from '@togglecorp/toggle-form';

import RegionSelectInput from '#components/RegionSelectInput';
import {
    AdminAreaLevel,
    type PmerOptionsQuery,
} from '#generated/types/graphql';
import {
    idSelector,
    nameSelector,
} from '#utils/common';

import type { PmerFilterType } from '..';

type CategoryOption = PmerOptionsQuery['pmerCategories']['results'][number];
type ReportTypeOption = PmerOptionsQuery['pmerDocumentTypes']['results'][number];

export interface Props {
    value: PmerFilterType;
    onChange: (...args: EntriesAsList<PmerFilterType>) => void;
    onReset: () => void;
    filtered: boolean;
    categoryOptions: CategoryOption[] | undefined;
    reportTypeOptions: ReportTypeOption[] | undefined;
}

function PmerFilters({
    value,
    onChange,
    onReset,
    filtered,
    categoryOptions,
    reportTypeOptions,
}: Props) {
    return (
        <>
            <TextInput
                name="search"
                placeholder="Search by title, project and department"
                value={value.search}
                onChange={onChange}
            />
            <RegionSelectInput
                name="region"
                placeholder="Region"
                level={AdminAreaLevel.Region}
                value={value.region}
                onChange={onChange}
            />
            <SelectInput
                name="category"
                placeholder="Report Category"
                value={value.category}
                onChange={onChange}
                options={categoryOptions}
                keySelector={idSelector}
                labelSelector={nameSelector}
            />
            <SelectInput
                name="reportType"
                placeholder="Report Type"
                value={value.reportType}
                onChange={onChange}
                options={reportTypeOptions}
                keySelector={idSelector}
                labelSelector={nameSelector}
            />

            <Button
                name={undefined}
                onClick={onReset}
                title="Reset"
                disabled={!filtered}
            >
                Reset
            </Button>
        </>
    );
}

export default PmerFilters;

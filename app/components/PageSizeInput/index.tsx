import { SelectInput } from '@ifrc-go/ui';

import {
    keySelector,
    labelSelector,
} from '#utils/common';

const pageSizes = [10, 25, 50, 100];
const pageSizeOptions = pageSizes.map((size) => ({
    key: size,
    label: `${size} rows`,
}));

interface Props {
    itemsCount: number;
    value: number;
    onChange: (value: number) => void;
}

function PageSizeInput(props: Props) {
    const {
        itemsCount,
        value,
        onChange,
    } = props;

    // NOTE: hide along with the pager when everything fits on the smallest page,
    // but stay visible on bigger sizes so users can switch back
    if (itemsCount <= pageSizes[0]) {
        return null;
    }

    return (
        <SelectInput
            name={undefined}
            value={value}
            onChange={onChange}
            options={pageSizeOptions}
            keySelector={keySelector}
            labelSelector={labelSelector}
            nonClearable
        />
    );
}

export default PageSizeInput;

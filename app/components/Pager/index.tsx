import { useEffect } from 'react';
import {
    Pager as IfrcPager,
    type PagerProps,
} from '@ifrc-go/ui';

function Pager(props: PagerProps) {
    const {
        activePage,
        itemsCount,
        maxItemsPerPage,
        onActivePageChange,
    } = props;

    const lastPage = Math.ceil(itemsCount / maxItemsPerPage);

    useEffect(() => {
        if (itemsCount > 0 && activePage > lastPage) {
            onActivePageChange(lastPage);
        }
    }, [itemsCount, activePage, lastPage, onActivePageChange]);

    // eslint-disable-next-line react/jsx-props-no-spreading
    return <IfrcPager {...props} />;
}

export default Pager;

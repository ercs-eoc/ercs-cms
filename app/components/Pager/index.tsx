import { useEffect } from 'react';
import {
    Pager as IfrcPager,
    type PagerProps,
} from '@ifrc-go/ui';

interface Props extends PagerProps {
    // NOTE: urql marks cached data as stale while it is being refetched
    stale: boolean;
}

function Pager(props: Props) {
    const {
        stale,
        ...pagerProps
    } = props;

    const {
        activePage,
        itemsCount,
        maxItemsPerPage,
        onActivePageChange,
    } = pagerProps;

    const lastPage = Math.ceil(itemsCount / maxItemsPerPage);

    useEffect(() => {
        // NOTE: stale itemsCount can be outdated, so wait for the fresh one before redirecting
        if (!stale && itemsCount > 0 && activePage > lastPage) {
            onActivePageChange(lastPage);
        }
    }, [stale, itemsCount, activePage, lastPage, onActivePageChange]);

    // eslint-disable-next-line react/jsx-props-no-spreading
    return <IfrcPager {...pagerProps} />;
}

export default Pager;

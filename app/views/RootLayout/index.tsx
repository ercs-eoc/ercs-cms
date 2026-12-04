import {
    use,
    useEffect,
} from 'react';
import { Outlet } from 'react-router';
import { isDefined } from '@togglecorp/fujs';
import { gql } from 'urql';

import PreloadMessage from '#components/PreloadMessage';
import { api } from '#config';
import UserContext from '#contexts/UserContext';
import { useMeQuery } from '#generated/types/graphql';

import styles from './styles.module.css';

// NOTE: Primes the CSRF cookie before the first mutation. The graphql route is
// currently csrf_exempt on the backend, so this is a no-op until that changes.
const fetchHealth = fetch(`${api}/health-check/?format=json`, {
    method: 'GET',
    credentials: 'include',
})
    .then((res) => res.json());

export const ME_QUERY = gql`
    query Me {
        me {
            role
            regionId
            canAccessCms
            mfaEnabled
            isActive
            id
            fullName
            email
            createdAt
        }
    }
`;

function RootLayout() {
    use(fetchHealth);
    const { authenticated, setUser } = use(UserContext);
    const [{ fetching, data }] = useMeQuery();
    const me = data?.me?.canAccessCms ? data.me : undefined;

    useEffect(() => {
        if (fetching) {
            return;
        }
        if (isDefined(me)) {
            setUser(me);
        }
    }, [fetching, me, setUser]);

    if (fetching || (isDefined(me) && !authenticated)) {
        return (
            <PreloadMessage>
                Checking user session..
            </PreloadMessage>
        );
    }

    return (
        <div className={styles.root}>
            <Outlet />
        </div>
    );
}

export default RootLayout;

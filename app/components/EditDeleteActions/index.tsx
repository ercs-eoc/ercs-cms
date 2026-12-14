import {
    type ReactNode,
    use,
    useCallback,
    useState,
} from 'react';
import {
    DeleteBinLineIcon,
    EditTwoLineIcon,
} from '@ifrc-go/icons';
import {
    Button,
    ListView,
    Modal,
    TableActions,
} from '@ifrc-go/ui';
import { isDefined } from '@togglecorp/fujs';

import UserContext from '#contexts/UserContext';
import useRouting, { type RoutesMap } from '#hooks/useRouting';
import {
    ADMIN_ROLES,
    hasRole,
    SUPER_ADMIN_ROLES,
} from '#utils/permissions';

export interface Props {
    id: string;
    member?: string;
    dashboard?: string;
    onDelete: (id: string) => void;
    itemTitle: string;
    to: keyof RoutesMap;
    deleteMode?: 'delete' | 'deactivate';
    deleteHeading?: string;
    deleteMessage?: ReactNode;
    withoutDelete?: boolean;
    superAdminOnly?: boolean;
}

const deleteCopy = {
    delete: {
        actionLabel: 'Delete',
        heading: 'Delete item?',
        message: (title: string) => `Are you sure you want to delete "${title}"? This action cannot be undone.`,
    },
    deactivate: {
        actionLabel: 'Deactivate',
        heading: 'Deactivate user?',
        message: (title: string) => `Are you sure you want to deactivate "${title}"? They will lose access, and you can reactivate them later.`,
    },
};

function EditDeleteActions(props: Props) {
    const {
        id,
        onDelete,
        itemTitle,
        to,
        member,
        dashboard,
        deleteMode = 'delete',
        deleteHeading,
        deleteMessage,
        withoutDelete,
        superAdminOnly,
    } = props;

    const { user } = use(UserContext);

    const copy = deleteCopy[deleteMode];

    const navigate = useRouting();

    const [showDeleteModal, setShowDeleteModal] = useState(false);

    const deleteId = dashboard ?? member ?? id;

    const handleEditClick = useCallback(() => {
        if (isDefined(dashboard)) {
            navigate(to, { id, dashboard });
        } else if (isDefined(member)) {
            navigate(to, { id, member });
        } else {
            navigate(to, { id });
        }
    }, [navigate, to, id, member, dashboard]);

    const handleDeleteClick = useCallback(() => {
        setShowDeleteModal(true);
    }, []);

    const handleDeleteCancel = useCallback(() => {
        setShowDeleteModal(false);
    }, []);

    const handleDeleteConfirm = useCallback(() => {
        setShowDeleteModal(false);
        onDelete(deleteId);
    }, [onDelete, deleteId]);

    const canDelete = !withoutDelete && hasRole(user?.role, ADMIN_ROLES);
    // NOTE: Backend also rejects these writes for non Super Admin users
    const restricted = superAdminOnly && !hasRole(user?.role, SUPER_ADMIN_ROLES);
    const restrictedTitle = 'Only Super Admin can manage this record';

    return (
        <TableActions>
            <Button
                name={undefined}
                onClick={handleEditClick}
                title={restricted ? restrictedTitle : 'Edit'}
                styleVariant="action"
                disabled={restricted}
            >
                <EditTwoLineIcon />
            </Button>
            {canDelete && (
                <Button
                    name={undefined}
                    onClick={handleDeleteClick}
                    title={restricted ? restrictedTitle : copy.actionLabel}
                    styleVariant="action"
                    disabled={restricted}
                >
                    <DeleteBinLineIcon />
                </Button>
            )}
            {showDeleteModal && (
                <Modal
                    heading={deleteHeading ?? copy.heading}
                    size="sm"
                    onClose={handleDeleteCancel}
                    closeOnEscape
                    footerActions={(
                        <ListView spacing="sm">
                            <Button
                                name={undefined}
                                onClick={handleDeleteCancel}
                            >
                                Cancel
                            </Button>
                            <Button
                                name={undefined}
                                styleVariant="filled"
                                onClick={handleDeleteConfirm}
                            >
                                {copy.actionLabel}
                            </Button>
                        </ListView>
                    )}
                >
                    {deleteMessage ?? copy.message(itemTitle || 'this item')}
                </Modal>
            )}
        </TableActions>
    );
}

export default EditDeleteActions;

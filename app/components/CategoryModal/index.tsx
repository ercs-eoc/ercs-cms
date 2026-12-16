import {
    use,
    useCallback,
    useMemo,
    useState,
} from 'react';
import {
    CloseLineIcon,
    DeleteBinLineIcon,
    EditTwoLineIcon,
} from '@ifrc-go/icons';
import {
    Button,
    IconButton,
    InlineLayout,
    ListView,
    Modal,
    Table,
    TextInput,
} from '@ifrc-go/ui';
import {
    createElementColumn,
    createStringColumn,
} from '@ifrc-go/ui/utils';
import {
    isDefined,
    isNotDefined,
} from '@togglecorp/fujs';
import {
    type AnyVariables,
    type CombinedError,
    type DocumentInput,
    type TypedDocumentNode,
    useMutation,
    useQuery,
} from 'urql';

import Pager from '#components/Pager';
import UserContext from '#contexts/UserContext';
import {
    CreatePmerCategoryDocument,
    type CreatePmerCategoryMutation,
    type CreatePmerCategoryMutationVariables,
    CreatePmerDocumentTypeDocument,
    type CreatePmerDocumentTypeMutation,
    type CreatePmerDocumentTypeMutationVariables,
    CreateThematicAreaDocument,
    type CreateThematicAreaMutation,
    type CreateThematicAreaMutationVariables,
    DeletePmerCategoryDocument,
    type DeletePmerCategoryMutation,
    type DeletePmerCategoryMutationVariables,
    DeletePmerDocumentTypeDocument,
    type DeletePmerDocumentTypeMutation,
    type DeletePmerDocumentTypeMutationVariables,
    DeleteThematicAreaDocument,
    type DeleteThematicAreaMutation,
    type DeleteThematicAreaMutationVariables,
    PmerCategoryItemsDocument,
    type PmerCategoryItemsQuery,
    type PmerCategoryItemsQueryVariables,
    PmerDocumentTypeItemsDocument,
    type PmerDocumentTypeItemsQuery,
    type PmerDocumentTypeItemsQueryVariables,
    ThematicAreaItemsDocument,
    type ThematicAreaItemsQuery,
    type ThematicAreaItemsQueryVariables,
    UpdatePmerCategoryDocument,
    type UpdatePmerCategoryMutation,
    type UpdatePmerCategoryMutationVariables,
    UpdatePmerDocumentTypeDocument,
    type UpdatePmerDocumentTypeMutation,
    type UpdatePmerDocumentTypeMutationVariables,
    UpdateThematicAreaDocument,
    type UpdateThematicAreaMutation,
    type UpdateThematicAreaMutationVariables,
} from '#generated/types/graphql';
import useAlert from '#hooks/useAlert';
import useFilterState from '#hooks/useFilterState';
import {
    errorMessage,
    getErrorMessage,
    idSelector,
    type ServerError,
} from '#utils/common';
import {
    hasRole,
    SUPER_ADMIN_ROLES,
} from '#utils/permissions';

function typed<Result, Variables extends AnyVariables>(doc: DocumentInput) {
    return doc as TypedDocumentNode<Result, Variables>;
}

type CategoryItem = ThematicAreaItemsQuery['items']['results'][number];

interface VariantConfig {
    heading: string;
    label: string;
    deleteWarning: string;
    list: TypedDocumentNode<ThematicAreaItemsQuery, ThematicAreaItemsQueryVariables>;
    create: TypedDocumentNode<CreateThematicAreaMutation, CreateThematicAreaMutationVariables>;
    update: TypedDocumentNode<UpdateThematicAreaMutation, UpdateThematicAreaMutationVariables>;
    remove: TypedDocumentNode<DeleteThematicAreaMutation, DeleteThematicAreaMutationVariables>;
}

const variants = {
    thematicArea: {
        heading: 'Categories',
        label: 'category',
        deleteWarning: 'will also delete every report that uses it',
        list: typed<ThematicAreaItemsQuery, ThematicAreaItemsQueryVariables>(
            ThematicAreaItemsDocument,
        ),
        create: typed<CreateThematicAreaMutation, CreateThematicAreaMutationVariables>(
            CreateThematicAreaDocument,
        ),
        update: typed<UpdateThematicAreaMutation, UpdateThematicAreaMutationVariables>(
            UpdateThematicAreaDocument,
        ),
        remove: typed<DeleteThematicAreaMutation, DeleteThematicAreaMutationVariables>(
            DeleteThematicAreaDocument,
        ),
    },
    pmerCategory: {
        heading: 'Report Categories',
        label: 'category',
        deleteWarning: 'is not allowed while any PMER report uses it',
        list: typed<PmerCategoryItemsQuery, PmerCategoryItemsQueryVariables>(
            PmerCategoryItemsDocument,
        ),
        create: typed<CreatePmerCategoryMutation, CreatePmerCategoryMutationVariables>(
            CreatePmerCategoryDocument,
        ),
        update: typed<UpdatePmerCategoryMutation, UpdatePmerCategoryMutationVariables>(
            UpdatePmerCategoryDocument,
        ),
        remove: typed<DeletePmerCategoryMutation, DeletePmerCategoryMutationVariables>(
            DeletePmerCategoryDocument,
        ),
    },
    pmerDocumentType: {
        heading: 'Report Types',
        label: 'report type',
        deleteWarning: 'is not allowed while any PMER report uses it',
        list: typed<PmerDocumentTypeItemsQuery, PmerDocumentTypeItemsQueryVariables>(
            PmerDocumentTypeItemsDocument,
        ),
        create: typed<CreatePmerDocumentTypeMutation, CreatePmerDocumentTypeMutationVariables>(
            CreatePmerDocumentTypeDocument,
        ),
        update: typed<UpdatePmerDocumentTypeMutation, UpdatePmerDocumentTypeMutationVariables>(
            UpdatePmerDocumentTypeDocument,
        ),
        remove: typed<DeletePmerDocumentTypeMutation, DeletePmerDocumentTypeMutationVariables>(
            DeletePmerDocumentTypeDocument,
        ),
    },
} satisfies Record<string, VariantConfig>;

interface CategoryFilterType {
    search: string | undefined;
}

const defaultFilter: CategoryFilterType = {
    search: undefined,
};

interface CategoryActionsProps {
    id: string;
    label: string;
    onEdit: (id: string) => void;
    onDelete: (id: string) => void;
    disabled: boolean;
}

function CategoryActions(props: CategoryActionsProps) {
    const {
        id,
        label,
        onEdit,
        onDelete,
        disabled,
    } = props;

    return (
        <InlineLayout
            after={(
                <ListView
                    layout="inline"
                    spacing="sm"
                >
                    <Button
                        name={id}
                        aria-label={`Edit ${label}`}
                        title={`Edit ${label}`}
                        styleVariant="transparent"
                        colorVariant="text"
                        spacing="3xs"
                        onClick={onEdit}
                        disabled={disabled}
                    >
                        <EditTwoLineIcon />
                    </Button>
                    <Button
                        name={id}
                        aria-label={`Delete ${label}`}
                        title={`Delete ${label}`}
                        styleVariant="transparent"
                        colorVariant="text"
                        spacing="3xs"
                        onClick={onDelete}
                        disabled={disabled}
                    >
                        <DeleteBinLineIcon />
                    </Button>
                </ListView>
            )}
        />
    );
}

export interface Props {
    variant: keyof typeof variants;
    onClose: () => void;
}

function CategoryModal(props: Props) {
    const {
        variant,
        onClose,
    } = props;

    const config: VariantConfig = variants[variant];
    const { label } = config;
    const capitalizedLabel = label.charAt(0).toUpperCase() + label.slice(1);

    const alert = useAlert();
    const { user } = use(UserContext);
    // NOTE: Backend allows category create/update/delete for Super Admin only
    const canManage = hasRole(user?.role, SUPER_ADMIN_ROLES);

    const {
        rawFilter,
        filter,
        filtered,
        setFilterField,
        page,
        setPage,
        limit,
        offset,
    } = useFilterState({
        filter: defaultFilter,
    });

    const [categoryName, setCategoryName] = useState<string | undefined>();
    const [editingId, setEditingId] = useState<string | undefined>();
    const [deletingId, setDeletingId] = useState<string | undefined>();

    const [{
        fetching, data, error, stale,
    }] = useQuery({
        query: config.list,
        variables: {
            pagination: { limit, offset },
            filters: { search: filter.search || undefined },
        },
    });
    const [{ fetching: createPending }, createItem] = useMutation(config.create);
    const [{ fetching: updatePending }, updateItem] = useMutation(config.update);
    const [{ fetching: deletePending }, deleteItem] = useMutation(config.remove);

    const categories = data?.items?.results;
    const actionPending = createPending || updatePending || deletePending;

    const handleResult = useCallback((
        result: { ok?: boolean | null; errors?: unknown } | null | undefined,
        successMessage: string,
        mutationError?: CombinedError,
    ) => {
        if (!result?.ok) {
            alert.show(
                getErrorMessage(mutationError, result?.errors as ServerError[] | null),
                { variant: 'danger' },
            );
            return;
        }
        setCategoryName(undefined);
        setEditingId(undefined);
        alert.show(successMessage, { variant: 'success' });
    }, [alert]);

    const handleCreate = useCallback(() => {
        const name = categoryName?.trim();
        if (!name) {
            return;
        }
        createItem({ data: { name } }).then((resp) => {
            handleResult(resp.data?.response, `${capitalizedLabel} "${name}" added successfully`, resp.error);
        }).catch(() => {
            alert.show(errorMessage, { variant: 'danger' });
        });
    }, [categoryName, createItem, handleResult, alert, capitalizedLabel]);

    const handleUpdate = useCallback(() => {
        const name = categoryName?.trim();
        if (!name || isNotDefined(editingId)) {
            return;
        }
        updateItem({ id: editingId, data: { name } }).then((resp) => {
            handleResult(resp.data?.response, `${capitalizedLabel} "${name}" updated successfully`, resp.error);
        }).catch(() => {
            alert.show(errorMessage, { variant: 'danger' });
        });
    }, [categoryName, editingId, updateItem, handleResult, alert, capitalizedLabel]);

    const handleEdit = useCallback((id: string) => {
        setEditingId(id);
        setCategoryName(categories?.find((item) => item.id === id)?.name);
    }, [categories]);

    const handleCancelEdit = useCallback(() => {
        setEditingId(undefined);
        setCategoryName(undefined);
    }, []);

    const handleDeleteClick = useCallback((id: string) => {
        setDeletingId(id);
    }, []);

    const handleDeleteCancel = useCallback(() => {
        setDeletingId(undefined);
    }, []);

    const handleDeleteConfirm = useCallback(() => {
        if (isNotDefined(deletingId)) {
            return;
        }
        const name = categories?.find((item) => item.id === deletingId)?.name;
        setDeletingId(undefined);
        deleteItem({ id: deletingId }).then((resp) => {
            handleResult(
                resp.data?.response,
                `${capitalizedLabel} "${name}" deleted successfully`,
                resp.error,
            );
        }).catch(() => {
            alert.show(errorMessage, { variant: 'danger' });
        });
    }, [deletingId, deleteItem, handleResult, alert, categories, capitalizedLabel]);

    const columns = useMemo(() => [
        createStringColumn<CategoryItem, string | number>(
            'name',
            'Name',
            (item) => item.name,
        ),
        canManage ? createElementColumn<CategoryItem, string | number, CategoryActionsProps>(
            'actions',
            '',
            CategoryActions,
            (_, datum) => ({
                id: datum.id,
                label,
                onEdit: handleEdit,
                onDelete: handleDeleteClick,
                disabled: actionPending,
            }),
            { columnWidth: 100 },
        ) : undefined,
    ].filter(isDefined), [handleEdit, handleDeleteClick, actionPending, label, canManage]);

    const isEditing = isDefined(editingId);

    return (
        <Modal
            heading={config.heading}
            size="sm"
            onClose={onClose}
            footer={canManage && (
                <InlineLayout
                    spacing="sm"
                    after={(
                        <Button
                            name={undefined}
                            styleVariant="filled"
                            disabled={isNotDefined(categoryName) || actionPending}
                            onClick={isEditing ? handleUpdate : handleCreate}
                        >
                            {isEditing ? 'Update' : 'Add'}
                        </Button>
                    )}
                >
                    <TextInput
                        name="categoryName"
                        placeholder={isEditing ? `Edit ${label} name` : `Add new ${label}`}
                        value={categoryName}
                        onChange={setCategoryName}
                        actions={isEditing && (
                            <IconButton
                                name={undefined}
                                ariaLabel="Cancel edit"
                                title="Cancel edit"
                                variant="tertiary"
                                onClick={handleCancelEdit}
                            >
                                <CloseLineIcon />
                            </IconButton>
                        )}
                    />
                </InlineLayout>
            )}
        >
            <ListView layout="block">
                <TextInput
                    name="search"
                    placeholder={`Search ${label}`}
                    value={rawFilter.search}
                    onChange={setFilterField}
                />
                <Table
                    data={categories}
                    keySelector={idSelector}
                    columns={columns}
                    pending={fetching}
                    errored={isDefined(error)}
                    filtered={filtered}
                />
                <Pager
                    activePage={page}
                    itemsCount={data?.items?.totalCount ?? 0}
                    maxItemsPerPage={limit}
                    onActivePageChange={setPage}
                    stale={stale}
                />
            </ListView>
            {isDefined(deletingId) && (
                <Modal
                    heading={`Delete ${label}?`}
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
                                Delete
                            </Button>
                        </ListView>
                    )}
                >
                    {`Deleting "${categories?.find((item) => item.id === deletingId)?.name || `this ${label}`}" ${config.deleteWarning}. This action cannot be undone. Are you sure?`}
                </Modal>
            )}
        </Modal>
    );
}

export default CategoryModal;

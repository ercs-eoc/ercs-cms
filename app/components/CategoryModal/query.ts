/* eslint-disable @typescript-eslint/no-unused-vars */
import { gql } from 'urql';

const THEMATIC_AREAS = gql`
    query ThematicAreas($pagination: OffsetPaginationInput, $filters: ThematicAreaFilter) {
        thematicAreas(pagination: $pagination, filters: $filters) {
            totalCount
            results {
                id
                name
                createdAt
                updatedAt
            }
        }
    }
`;

const THEMATIC_AREA_ITEMS = gql`
    query ThematicAreaItems($pagination: OffsetPaginationInput, $filters: ThematicAreaFilter) {
        items: thematicAreas(pagination: $pagination, filters: $filters) {
            totalCount
            results {
                id
                name
            }
        }
    }
`;

const CREATE_THEMATIC_AREA = gql`
    mutation CreateThematicArea($data: ThematicAreaInput!) {
        response: createThematicArea(data: $data) {
            ... on ThematicAreaTypeMutationResponseType {
                errors
                ok
                result {
                    id
                    name
                }
            }
        }
    }
`;

const UPDATE_THEMATIC_AREA = gql`
    mutation UpdateThematicArea($id: ID!, $data: ThematicAreaInput!) {
        response: updateThematicArea(id: $id, data: $data) {
            ... on ThematicAreaTypeMutationResponseType {
                errors
                ok
                result {
                    id
                    name
                }
            }
        }
    }
`;

const DELETE_THEMATIC_AREA = gql`
    mutation DeleteThematicArea($id: ID!) {
        response: deleteThematicArea(id: $id) {
            errors
            ok
        }
    }
`;

const PMER_CATEGORY_ITEMS = gql`
    query PmerCategoryItems($pagination: OffsetPaginationInput, $filters: PmerCategoryFilter) {
        items: pmerCategories(pagination: $pagination, filters: $filters) {
            totalCount
            results {
                id
                name
            }
        }
    }
`;

const CREATE_PMER_CATEGORY = gql`
    mutation CreatePmerCategory($data: PmerCategoryInput!) {
        response: createPmerCategory(data: $data) {
            ... on PmerCategoryTypeMutationResponseType {
                errors
                ok
                result {
                    id
                    name
                }
            }
        }
    }
`;

const UPDATE_PMER_CATEGORY = gql`
    mutation UpdatePmerCategory($id: ID!, $data: PmerCategoryInput!) {
        response: updatePmerCategory(id: $id, data: $data) {
            ... on PmerCategoryTypeMutationResponseType {
                errors
                ok
                result {
                    id
                    name
                }
            }
        }
    }
`;

const DELETE_PMER_CATEGORY = gql`
    mutation DeletePmerCategory($id: ID!) {
        response: deletePmerCategory(id: $id) {
            errors
            ok
        }
    }
`;

const PMER_DOCUMENT_TYPE_ITEMS = gql`
    query PmerDocumentTypeItems($pagination: OffsetPaginationInput, $filters: PmerDocumentTypeFilter) {
        items: pmerDocumentTypes(pagination: $pagination, filters: $filters) {
            totalCount
            results {
                id
                name
            }
        }
    }
`;

const CREATE_PMER_DOCUMENT_TYPE = gql`
    mutation CreatePmerDocumentType($data: PmerDocumentTypeInput!) {
        response: createPmerDocumentType(data: $data) {
            ... on PmerDocumentTypeTypeMutationResponseType {
                errors
                ok
                result {
                    id
                    name
                }
            }
        }
    }
`;

const UPDATE_PMER_DOCUMENT_TYPE = gql`
    mutation UpdatePmerDocumentType($id: ID!, $data: PmerDocumentTypeInput!) {
        response: updatePmerDocumentType(id: $id, data: $data) {
            ... on PmerDocumentTypeTypeMutationResponseType {
                errors
                ok
                result {
                    id
                    name
                }
            }
        }
    }
`;

const DELETE_PMER_DOCUMENT_TYPE = gql`
    mutation DeletePmerDocumentType($id: ID!) {
        response: deletePmerDocumentType(id: $id) {
            errors
            ok
        }
    }
`;

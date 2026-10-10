import React, {
    useMemo,
    useState,
} from 'react';

import useUsers from '../hooks/useUsers';

import { useAuth } from '../../../contexts/AuthContext.tsx';
import { useEntreprise } from '../../../contexts/EntrepriseContext.tsx';
import { useCasa } from '../../../contexts/CasaContext';

import type {
    UtilisateurDTO,
    UserFormData,
} from '../types/user';
import UserForm from '../hooks/UserForm';
import UserTable from '../hooks/UserTable';

const Users: React.FC = () => {

    const { isSuperAdmin } = useAuth();
    const { casaId } = useCasa();
    const {
        entreprises,
        entrepriseActuelle,
        loadEntreprises,
        loading: entreprisesLoading,
    } = useEntreprise();

    const {
        users,
        roles,

        loading,
        rolesLoading,

        error,

        editingUser,

        page,
        totalPages,
        totalElements,

        getInitialFormData,

        createUser,
        updateUser,
        deleteUser,

        startEditing,
        stopEditing,

        goToPage,

        search,
        searchUsers,
    } = useUsers({
        pageSize: 20,
    });

    const [showForm, setShowForm] =
        useState(false);

    const [formLoading, setFormLoading] =
        useState(false);

    const [deleteLoading, setDeleteLoading] =
        useState(false);

    /* ========================================================
     * CREATE
     * ======================================================== */

    const handleCreate = () => {
        stopEditing();
        if (isSuperAdmin()) {
            void loadEntreprises();
        }
        setShowForm(true);
    };

    /* ========================================================
     * EDIT
     * ======================================================== */

    const handleEdit = (
        user: UtilisateurDTO
    ) => {
        if (isSuperAdmin()) {
            void loadEntreprises();
        }
        startEditing(user);
        setShowForm(true);
    };

    /* ========================================================
     * CANCEL
     * ======================================================== */

    const handleCancel = () => {
        stopEditing();
        setShowForm(false);
    };

    /* ========================================================
     * SUBMIT
     * ======================================================== */

    const handleSubmit = async (
        formData: UserFormData
    ) => {

        try {
            setFormLoading(true);

            if (editingUser) {

                await updateUser(
                    editingUser.id,
                    formData
                );

            } else {

                await createUser(
                    formData
                );
            }

            handleCancel();

        } catch (err) {

            console.error(
                'Erreur enregistrement utilisateur:',
                err
            );

        } finally {
            setFormLoading(false);
        }
    };

    /* ========================================================
     * DELETE
     * ======================================================== */

    const handleDelete = async (
        user: UtilisateurDTO
    ) => {

        const confirmed =
            window.confirm(
                `Voulez-vous vraiment supprimer l'utilisateur "${user.username}" ?`
            );

        if (!confirmed) {
            return;
        }

        try {

            setDeleteLoading(true);

            await deleteUser(
                user.id
            );

        } catch (err) {

            console.error(
                'Erreur suppression utilisateur:',
                err
            );

        } finally {
            setDeleteLoading(false);
        }
    };

    /* ========================================================
     * FORM
     * ======================================================== */

    const formInitialData = useMemo(
        () =>
            getInitialFormData(
                editingUser,
                casaId ??
                    entrepriseActuelle?.id ??
                    null
            ),
        [
            getInitialFormData,
            editingUser,
            casaId,
            entrepriseActuelle?.id,
        ]
    );

    if (showForm) {
        return (
            <div className="p-6">

                <div className="mb-6">

                    <h1 className="text-2xl font-semibold">
                        {editingUser
                            ? 'Modifier un utilisateur'
                            : 'Nouvel utilisateur'}
                    </h1>

                    <p className="text-gray-500 mt-1">
                        {editingUser
                            ? 'Modifiez les informations et les rôles de l’utilisateur.'
                            : 'Créez un nouvel utilisateur et attribuez-lui ses rôles.'}
                    </p>

                </div>

                <div className="max-w-3xl bg-white rounded-lg border p-6">

                    <UserForm
                        key={editingUser?.id ?? 'new'}
                        user={editingUser}
                        roles={roles}
                        rolesLoading={rolesLoading}
                        casas={entreprises}
                        casasLoading={entreprisesLoading}
                        isSuperAdmin={isSuperAdmin()}
                        initialData={formInitialData}
                        onSubmit={handleSubmit}
                        onCancel={handleCancel}
                        loading={formLoading}
                    />

                </div>

            </div>
        );
    }

    /* ========================================================
     * LIST
     * ======================================================== */

    return (
        <div className="p-6">

            {/* ==================================================
             * HEADER
             * ================================================== */}

            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">

                <div>

                    <h1 className="text-2xl font-semibold">
                        Utilisateurs
                    </h1>

                    <p className="text-gray-500">
                        Gestion des utilisateurs et de leurs rôles.
                    </p>

                </div>

                <button
                    type="button"
                    onClick={handleCreate}
                    className="px-4 py-2 rounded bg-blue-600 text-white"
                >
                    + Nouvel utilisateur
                </button>

            </div>

            {/* ==================================================
             * SEARCH
             * ================================================== */}

            <div className="mb-4">

                <input
                    type="search"
                    value={search}
                    onChange={(event) =>
                        searchUsers(
                            event.target.value
                        )
                    }
                    placeholder="Rechercher un utilisateur..."
                    className="w-full md:w-96 border rounded px-3 py-2"
                />

            </div>

            {/* ==================================================
             * ERROR
             * ================================================== */}

            {error && (
                <div className="mb-4 p-3 rounded bg-red-50 text-red-600">
                    {error}
                </div>
            )}

            {/* ==================================================
             * TABLE
             * ================================================== */}

            <div className="bg-white rounded-lg border">

                <UserTable
                    users={users}
                    loading={
                        loading ||
                        deleteLoading
                    }
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                />

            </div>

            {/* ==================================================
             * PAGINATION
             * ================================================== */}

            {totalPages > 0 && (
                <div className="flex items-center justify-between mt-4">

                    <div className="text-sm text-gray-500">
                        {totalElements} utilisateur(s)
                    </div>

                    <div className="flex items-center gap-2">

                        <button
                            type="button"
                            disabled={page === 0}
                            onClick={() =>
                                goToPage(
                                    page - 1
                                )
                            }
                            className="px-3 py-1 rounded border disabled:opacity-50"
                        >
                            Précédent
                        </button>

                        <span className="text-sm">
                            Page {page + 1} / {totalPages}
                        </span>

                        <button
                            type="button"
                            disabled={
                                page >=
                                totalPages - 1
                            }
                            onClick={() =>
                                goToPage(
                                    page + 1
                                )
                            }
                            className="px-3 py-1 rounded border disabled:opacity-50"
                        >
                            Suivant
                        </button>

                    </div>

                </div>
            )}

        </div>
    );
};

export default Users;
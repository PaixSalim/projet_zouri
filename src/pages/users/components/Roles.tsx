import React, {
    useState,
} from 'react';

import useRoles from '../hooks/useRoles';

import RoleTable
    from '../hooks/RoleTable';

import type {
    RoleDTO,
    RoleFormData,
} from '../types/user';
import RoleForm from './RoleForm';

const Roles: React.FC = () => {

    const {
        roles,
        permissions,

        loading,
        loadingPermissions,

        loadPermissions,

        error,

        editingRole,

        getInitialFormData,

        createRole,
        updateRole,
        deleteRole,

        startEditing,
        stopEditing,
    } = useRoles();

    const [showForm, setShowForm] =
        useState(false);

    const [formLoading, setFormLoading] =
        useState(false);

    /* ========================================================
     * CREATE
     * ======================================================== */

    const handleCreate = () => {

        stopEditing();

        setShowForm(true);
    };

    /* ========================================================
     * EDIT
     * ======================================================== */

    const handleEdit = (
        role: RoleDTO
    ) => {

        startEditing(role);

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
        formData: RoleFormData
    ) => {

        try {

            setFormLoading(true);

            if (editingRole) {
                if (editingRole.id == null) {
                    return;
                }

                const roleId = editingRole.id;

                await updateRole(
                    roleId,
                    formData
                );

            } else {

                await createRole(
                    formData
                );
            }

            handleCancel();

        } catch (err) {

            console.error(
                'Erreur enregistrement rôle:',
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
        role: RoleDTO
    ) => {

        const confirmed =
            window.confirm(
                `Voulez-vous vraiment supprimer le rôle "${role.libelleRole}" ?`
            );

        if (!confirmed) {
            return;
        }

        if (role.id == null) {
            return;
        }

        const roleId = role.id;

        try {

            await deleteRole(
                roleId
            );

        } catch (err) {

            console.error(
                'Erreur suppression rôle:',
                err
            );
        }
    };

    /* ========================================================
     * FORM
     * ======================================================== */

    if (showForm) {

        return (
            <div className="p-6">

                <div className="mb-6">

                    <h1 className="text-2xl font-semibold">
                        {editingRole
                            ? 'Modifier un rôle'
                            : 'Nouveau rôle'}
                    </h1>

                    <p className="text-gray-500 mt-1">
                        Configurez le rôle et les permissions
                        qui lui sont associées.
                    </p>

                </div>

                <div className="bg-white rounded-lg border p-6">

                    <RoleForm
                        role={
                            editingRole
                        }
                        permissions={
                            permissions
                        }
                        permissionsLoading={
                            loadingPermissions
                        }
                        initialData={
                            getInitialFormData(
                                editingRole
                            )
                        }
                        onSubmit={
                            handleSubmit
                        }
                        onCancel={
                            handleCancel
                        }
                        loading={
                            formLoading
                        }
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
                        Rôles
                    </h1>

                    <p className="text-gray-500">
                        Gestion des rôles et de leurs permissions.
                    </p>

                </div>

                <button
                    type="button"
                    onClick={
                        handleCreate
                    }
                    className="px-4 py-2 rounded bg-blue-600 text-white"
                >
                    + Nouveau rôle
                </button>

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

                <RoleTable
                    roles={roles}
                    loading={loading}
                    onEdit={
                        handleEdit
                    }
                    onDelete={
                        handleDelete
                    }
                />

            </div>

        </div>
    );
};

export default Roles;
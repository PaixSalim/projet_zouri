import React, {
    FormEvent,
    useEffect,
    useState,
} from 'react';

import PermissionSelector
    from './PermissionSelector';

import type {
    PermissionDTO,
    RoleDTO,
    RoleFormData,
} from '../types/user';

interface RoleFormProps {
    role?: RoleDTO | null;

    permissions: PermissionDTO[];

    permissionsLoading?: boolean;

    initialData: RoleFormData;

    onSubmit: (
        data: RoleFormData
    ) => Promise<void>;

    onCancel: () => void;

    loading?: boolean;
}

const RoleForm: React.FC<RoleFormProps> = ({
    role,
    permissions,
    permissionsLoading = false,
    initialData,
    onSubmit,
    onCancel,
    loading = false,
}) => {

    const [formData, setFormData] =
        useState<RoleFormData>(
            initialData
        );

    const [error, setError] =
        useState<string | null>(
            null
        );

    useEffect(() => {

        setFormData(
            initialData
        );

        setError(null);

    }, [initialData]);

    const handleSubmit = async (
        event: FormEvent
    ) => {

        event.preventDefault();

        if (
            !formData.libelleRole.trim()
        ) {
            setError(
                'Le nom du rôle est obligatoire.'
            );

            return;
        }

        if (
            formData.libelleRole.trim().length < 2
        ) {
            setError(
                'Le nom du rôle doit contenir au moins 2 caractères.'
            );

            return;
        }

        setError(null);

        await onSubmit({
            ...formData,
            libelleRole:
                formData.libelleRole.trim(),
        });
    };

    return (
        <form
            onSubmit={handleSubmit}
            className="space-y-6"
        >

            {/* ==================================================
             * LIBELLE
             * ================================================== */}

            <div>

                <label className="block mb-1 font-medium">
                    Nom du rôle *
                </label>

                <input
                    type="text"
                    value={
                        formData.libelleRole
                    }
                    disabled={loading}
                    maxLength={100}
                    required
                    onChange={(event) =>
                        setFormData(
                            (current) => ({
                                ...current,
                                libelleRole:
                                    event.target.value,
                            })
                        )
                    }
                    className="w-full border rounded px-3 py-2"
                    placeholder="Ex. Gestionnaire Stock"
                />

            </div>

            {/* ==================================================
             * PERMISSIONS
             * ================================================== */}

            <div>

                <div className="mb-2">

                    <label className="font-medium">
                        Permissions
                    </label>

                    <p className="text-sm text-gray-500">
                        Sélectionnez les permissions accordées
                        à ce rôle.
                    </p>

                </div>

                {permissionsLoading ? (

                    <div className="p-4 text-gray-500">
                        Chargement des permissions...
                    </div>

                ) : (

                    <PermissionSelector
                        permissions={
                            permissions
                        }
                        value={
                            formData.permissionIds
                        }
                        onChange={(
                            permissionIds
                        ) =>
                            setFormData(
                                (current) => ({
                                    ...current,
                                    permissionIds,
                                })
                            )
                        }
                        disabled={
                            loading
                        }
                    />

                )}

            </div>

            {/* ==================================================
             * ERROR
             * ================================================== */}

            {error && (
                <div className="p-3 rounded bg-red-50 text-red-600">
                    {error}
                </div>
            )}

            {/* ==================================================
             * ACTIONS
             * ================================================== */}

            <div className="flex justify-end gap-3">

                <button
                    type="button"
                    onClick={onCancel}
                    disabled={loading}
                    className="px-4 py-2 rounded border"
                >
                    Annuler
                </button>

                <button
                    type="submit"
                    disabled={
                        loading ||
                        permissionsLoading
                    }
                    className="px-4 py-2 rounded bg-blue-600 text-white"
                >
                    {loading
                        ? 'Enregistrement...'
                        : role
                            ? 'Modifier le rôle'
                            : 'Créer le rôle'}
                </button>

            </div>

        </form>
    );
};

export default RoleForm;
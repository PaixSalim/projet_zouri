import React from 'react';

import type {
    RoleDTO,
} from '../types/user';

interface RoleTableProps {
    roles: RoleDTO[];

    loading: boolean;

    onEdit: (
        role: RoleDTO
    ) => void;

    onDelete: (
        role: RoleDTO
    ) => void;
}

const RoleTable: React.FC<RoleTableProps> = ({
    roles,
    loading,
    onEdit,
    onDelete,
}) => {

    if (loading) {
        return (
            <div className="p-6 text-center">
                Chargement des rôles...
            </div>
        );
    }

    if (roles.length === 0) {
        return (
            <div className="p-6 text-center text-gray-500">
                Aucun rôle trouvé.
            </div>
        );
    }

    return (
        <div className="overflow-x-auto">

            <table className="w-full text-sm">

                <thead>

                    <tr className="border-b">

                        <th className="text-left p-3">
                            Rôle
                        </th>

                        <th className="text-left p-3">
                            Permissions
                        </th>

                        <th className="text-left p-3">
                            Casa
                        </th>

                        <th className="text-right p-3">
                            Actions
                        </th>

                    </tr>

                </thead>

                <tbody>

                    {roles.map(
                        (role) => (

                            <tr
                                key={role.id}
                                className="border-b hover:bg-gray-50"
                            >

                                <td className="p-3">

                                    <div className="font-medium">
                                        {
                                            role.libelleRole
                                        }
                                    </div>

                                </td>

                                <td className="p-3">

                                    <div className="flex flex-wrap gap-1">

                                        {role.permissions?.map(
                                            (
                                                permission
                                            ) => (

                                                <span
                                                    key={
                                                        permission.id
                                                    }
                                                    className="px-2 py-1 text-xs rounded bg-gray-100"
                                                    title={
                                                        permission.description ??
                                                        ''
                                                    }
                                                >
                                                    {
                                                        permission.codePermission
                                                    }
                                                </span>

                                            )
                                        )}

                                        {(!role.permissions ||
                                            role.permissions.length ===
                                                0) && (
                                            <span className="text-gray-400">
                                                Aucune
                                            </span>
                                        )}

                                    </div>

                                </td>

                                <td className="p-3">

                                    {role.casaId
                                        ? `Casa #${role.casaId}`
                                        : 'Global'}

                                </td>

                                <td className="p-3">

                                    <div className="flex justify-end gap-2">

                                        <button
                                            type="button"
                                            onClick={() =>
                                                onEdit(
                                                    role
                                                )
                                            }
                                            className="px-3 py-1 rounded border"
                                        >
                                            Modifier
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() =>
                                                onDelete(
                                                    role
                                                )
                                            }
                                            className="px-3 py-1 rounded border text-red-600"
                                        >
                                            Supprimer
                                        </button>

                                    </div>

                                </td>

                            </tr>

                        )
                    )}

                </tbody>

            </table>

        </div>
    );
};

export default RoleTable;
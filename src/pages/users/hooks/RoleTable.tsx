import React, { useEffect, useMemo, useState } from 'react';

import Pagination from '../../../components/Pagination.tsx';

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

const PAGE_SIZE = 10;

const RoleTable: React.FC<RoleTableProps> = ({
    roles,
    loading,
    onEdit,
    onDelete,
}) => {

    const [page, setPage] = useState(1);

    useEffect(() => {
        setPage(1);
    }, [roles]);

    const totalPages = Math.max(
        1,
        Math.ceil(roles.length / PAGE_SIZE)
    );

    const paginatedRoles = useMemo(
        () =>
            roles.slice(
                (page - 1) * PAGE_SIZE,
                page * PAGE_SIZE
            ),
        [roles, page]
    );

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
        <div>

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

                        {paginatedRoles.map((role) => (

                            <tr
                                key={role.id}
                                className="border-b hover:bg-gray-50"
                            >

                                <td className="p-3">

                                    <div className="font-medium">
                                        {role.libelleRole}
                                    </div>

                                </td>

                                <td className="p-3">

                                    <div className="flex flex-wrap gap-1">

                                        {role.permissions?.map(
                                            (permission) => (
                                                <span
                                                    key={permission.id}
                                                    title={permission.description ?? ''}
                                                    className="px-2 py-1 text-xs rounded bg-gray-100"
                                                >
                                                    {permission.codePermission}
                                                </span>
                                            )
                                        )}

                                    </div>

                                </td>

                                <td className="p-3">
                                    {role.casaId ? `Maison #${role.casaId}` : 'Globale'}
                                </td>

                                <td className="p-3">

                                    <div className="flex justify-end gap-2">

                                        <button
                                            type="button"
                                            onClick={() => onEdit(role)}
                                            className="px-2 py-1 text-xs bg-blue-50 text-blue-600 hover:bg-blue-100 rounded"
                                        >
                                            Modifier
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => onDelete(role)}
                                            className="px-2 py-1 text-xs bg-red-50 text-red-600 hover:bg-red-100 rounded"
                                        >
                                            Supprimer
                                        </button>

                                    </div>

                                </td>

                            </tr>

                        ))}

                    </tbody>

                </table>

            </div>

            <Pagination
                currentPage={page}
                totalPages={totalPages}
                onPageChange={setPage}
                totalItems={roles.length}
                pageSize={PAGE_SIZE}
            />

        </div>
    );
};

export default RoleTable;

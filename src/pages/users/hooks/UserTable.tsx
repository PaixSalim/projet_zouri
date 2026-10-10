import React from 'react';

import type {
    UtilisateurDTO,
} from '../types/user';

interface UserTableProps {
    users: UtilisateurDTO[];
    loading: boolean;

    onEdit: (
        user: UtilisateurDTO
    ) => void;

    onDelete: (
        user: UtilisateurDTO
    ) => void;
}

const UserTable: React.FC<UserTableProps> = ({
    users,
    loading,
    onEdit,
    onDelete,
}) => {

    if (loading) {
        return (
            <div className="p-6 text-center">
                Chargement des utilisateurs...
            </div>
        );
    }

    if (users.length === 0) {
        return (
            <div className="p-6 text-center text-gray-500">
                Aucun utilisateur trouvé.
            </div>
        );
    }

    return (
        <div className="overflow-x-auto">

            <table className="w-full text-sm">

                <thead>
                    <tr className="border-b">

                        <th className="text-left p-3">
                            Utilisateur
                        </th>

                        <th className="text-left p-3">
                            Email
                        </th>

                        <th className="text-left p-3">
                            Téléphone
                        </th>

                        <th className="text-left p-3">
                            Poste
                        </th>

                        <th className="text-left p-3">
                            Maison
                        </th>

                        <th className="text-left p-3">
                            Rôles
                        </th>

                        <th className="text-left p-3">
                            Statut
                        </th>

                        <th className="text-right p-3">
                            Actions
                        </th>

                    </tr>
                </thead>

                <tbody>

                    {users.map((user) => (

                        <tr
                            key={user.id}
                            className="border-b hover:bg-gray-50"
                        >

                            <td className="p-3">

                                <div className="font-medium">
                                    {user.nom || user.username}
                                </div>

                                {user.nom && (
                                    <div className="text-xs text-gray-500">
                                        @{user.username}
                                    </div>
                                )}

                            </td>

                            <td className="p-3">
                                {user.email}
                            </td>

                            <td className="p-3">
                                {user.tel || '-'}
                            </td>

                            <td className="p-3">
                                {user.poste || '-'}
                            </td>

                            <td className="p-3">
                                {user.casa?.intituleCasa ||
                                    user.codeCasa ||
                                    '-'}
                            </td>

                            <td className="p-3">

                                <div className="flex flex-wrap gap-1">

                                    {user.roles?.map(
                                        (role) => (
                                            <span
                                                key={role.id}
                                                className="px-2 py-1 text-xs rounded bg-gray-100"
                                            >
                                                {role.libelleRole}
                                            </span>
                                        )
                                    )}

                                </div>

                            </td>

                            <td className="p-3">

                                {user.actif ? (
                                    <span className="text-green-600">
                                        Actif
                                    </span>
                                ) : (
                                    <span className="text-red-600">
                                        Inactif
                                    </span>
                                )}

                            </td>

                            <td className="p-3">

                                <div className="flex justify-end gap-2">

                                    <button
                                        type="button"
                                        onClick={() => onEdit(user)}
                                        className="px-2 py-1 text-xs bg-blue-50 text-blue-600 hover:bg-blue-100 rounded"
                                    >
                                        Modifier
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => onDelete(user)}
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
    );
};

export default UserTable;

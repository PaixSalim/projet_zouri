import React, {
    useMemo,
} from 'react';

import type {
    PermissionDTO,
} from '../../users/types/user';

interface PermissionSelectorProps {
    permissions: PermissionDTO[];
    value: number[];
    onChange: (
        value: number[]
    ) => void;
    disabled?: boolean;
}

const PermissionSelector: React.FC<
    PermissionSelectorProps
> = ({
    permissions,
    value,
    onChange,
    disabled = false,
}) => {

    /* ========================================================
     * GROUP BY MODULE
     * ======================================================== */

    const groupedPermissions =
        useMemo(() => {

            const groups =
                new Map<
                    string,
                    PermissionDTO[]
                >();

            permissions.forEach(
                (permission) => {

                    const module =
                        permission.module ||
                        'Autres';

                    if (!groups.has(module)) {
                        groups.set(
                            module,
                            []
                        );
                    }

                    groups
                        .get(module)!
                        .push(permission);
                }
            );

            return Array.from(
                groups.entries()
            );

        }, [permissions]);

    /* ========================================================
     * TOGGLE
     * ======================================================== */

    const togglePermission = (
        permissionId: number
    ) => {

        if (value.includes(permissionId)) {

            onChange(
                value.filter(
                    (id) =>
                        id !== permissionId
                )
            );

        } else {

            onChange([
                ...value,
                permissionId,
            ]);
        }
    };

    /* ========================================================
     * TOGGLE MODULE
     * ======================================================== */

    const toggleModule = (
        modulePermissions: PermissionDTO[]
    ) => {

        const moduleIds =
            modulePermissions.map(
                (permission) =>
                    permission.id
            );

        const allSelected =
            moduleIds.every(
                (id) =>
                    value.includes(id)
            );

        if (allSelected) {

            onChange(
                value.filter(
                    (id) =>
                        !moduleIds.includes(id)
                )
            );

        } else {

            onChange(
                Array.from(
                    new Set([
                        ...value,
                        ...moduleIds,
                    ])
                )
            );
        }
    };

    /* ========================================================
     * EMPTY
     * ======================================================== */

    if (permissions.length === 0) {
        return (
            <p className="text-sm text-gray-500">
                Aucune permission disponible.
            </p>
        );
    }

    /* ========================================================
     * RENDER
     * ======================================================== */

    return (
        <div className="space-y-4">

            {groupedPermissions.map(
                ([
                    module,
                    modulePermissions,
                ]) => {

                    const moduleIds =
                        modulePermissions.map(
                            (permission) =>
                                permission.id
                        );

                    const allSelected =
                        moduleIds.length > 0 &&
                        moduleIds.every(
                            (id) =>
                                value.includes(id)
                        );

                    return (
                        <div
                            key={module}
                            className="border rounded-lg"
                        >

                            {/* MODULE HEADER */}

                            <div className="flex items-center justify-between px-4 py-3 border-b bg-gray-50">

                                <span className="font-medium">
                                    {module}
                                </span>

                                <button
                                    type="button"
                                    disabled={disabled}
                                    onClick={() =>
                                        toggleModule(
                                            modulePermissions
                                        )
                                    }
                                    className="text-sm text-blue-600"
                                >
                                    {allSelected
                                        ? 'Tout désélectionner'
                                        : 'Tout sélectionner'}
                                </button>

                            </div>

                            {/* PERMISSIONS */}

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 p-4">

                                {modulePermissions.map(
                                    (permission) => (

                                        <label
                                            key={
                                                permission.id
                                            }
                                            className={`
                                                flex items-start gap-3
                                                p-2 rounded
                                                ${
                                                    disabled
                                                        ? 'opacity-50'
                                                        : 'cursor-pointer hover:bg-gray-50'
                                                }
                                            `}
                                        >

                                            <input
                                                type="checkbox"
                                                checked={value.includes(
                                                    permission.id
                                                )}
                                                disabled={
                                                    disabled
                                                }
                                                onChange={() =>
                                                    togglePermission(
                                                        permission.id
                                                    )
                                                }
                                            />

                                            <div>

                                                <div className="font-medium text-sm">
                                                    {
                                                        permission.codePermission
                                                    }
                                                </div>

                                                {permission.description && (
                                                    <div className="text-xs text-gray-500">
                                                        {
                                                            permission.description
                                                        }
                                                    </div>
                                                )}

                                            </div>

                                        </label>
                                    )
                                )}

                            </div>

                        </div>
                    );
                }
            )}

        </div>
    );
};

export default PermissionSelector;
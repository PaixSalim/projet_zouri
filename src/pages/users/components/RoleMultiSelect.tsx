import React from 'react';

import type { RoleDTO } from '../types/user';

interface RoleMultiSelectProps {
    roles: RoleDTO[];
    value: number[];
    onChange: (value: number[]) => void;
    disabled?: boolean;
    error?: string;
}

const RoleMultiSelect: React.FC<RoleMultiSelectProps> = ({
    roles,
    value,
    onChange,
    disabled = false,
    error,
}) => {

    const handleChange = (roleId: number) => {
        if (value.includes(roleId)) {
            onChange(
                value.filter((id) => id !== roleId)
            );
        } else {
            onChange([
                ...value,
                roleId,
            ]);
        }
    };

    return (
        <div className="space-y-2">

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">

                {roles.map((role) => {
                    if (role.id == null) {
                        return null;
                    }

                    const roleId = role.id;

                    return (
                        <label
                            key={roleId}
                            className={`
                                flex items-center gap-2
                                p-2 rounded border
                                cursor-pointer
                                ${
                                    disabled
                                        ? 'opacity-50 cursor-not-allowed'
                                        : ''
                                }
                            `}
                        >
                            <input
                                type="checkbox"
                                checked={value.includes(roleId)}
                                disabled={disabled}
                                onChange={() =>
                                    handleChange(roleId)
                                }
                            />

                            <span>
                                {role.libelleRole}
                            </span>
                        </label>
                    );
                })}

            </div>

            {roles.length === 0 && (
                <p className="text-sm text-gray-500">
                    Aucun rôle disponible.
                </p>
            )}

            {error && (
                <p className="text-sm text-red-500">
                    {error}
                </p>
            )}
        </div>
    );
};

export default RoleMultiSelect;
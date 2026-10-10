import { z } from 'zod';

/* ============================================================
 * CREATE
 * ============================================================ */

export const utilisateurCreateSchema = z.object({
    nom: z
        .string()
        .max(100, 'Le nom ne doit pas dépasser 100 caractères')
        .optional()
        .or(z.literal('')),

    username: z
        .string()
        .min(3, 'Le nom utilisateur doit contenir au moins 3 caractères')
        .max(50, 'Le nom utilisateur ne doit pas dépasser 50 caractères'),

    email: z
        .string()
        .email('Adresse email invalide'),

    password: z
        .string()
        .min(8, 'Le mot de passe doit contenir au moins 8 caractères'),

    tel: z
        .string()
        .max(20, 'Le téléphone ne doit pas dépasser 20 caractères')
        .optional()
        .or(z.literal('')),

    poste: z
        .string()
        .max(50, 'Le poste ne doit pas dépasser 50 caractères')
        .optional()
        .or(z.literal('')),

    roleIds: z
        .array(z.number())
        .default([]),

    casaId: z
        .number()
        .nullable()
        .optional(),
});

/* ============================================================
 * UPDATE
 * ============================================================ */

export const utilisateurUpdateSchema = z.object({
    nom: z
        .string()
        .max(100, 'Le nom ne doit pas dépasser 100 caractères')
        .optional()
        .or(z.literal('')),

    username: z
        .string()
        .min(3, 'Le nom utilisateur doit contenir au moins 3 caractères')
        .max(50, 'Le nom utilisateur ne doit pas dépasser 50 caractères'),

    email: z
        .string()
        .email('Adresse email invalide'),

    tel: z
        .string()
        .max(20, 'Le téléphone ne doit pas dépasser 20 caractères')
        .optional()
        .or(z.literal('')),

    poste: z
        .string()
        .max(50, 'Le poste ne doit pas dépasser 50 caractères')
        .optional()
        .or(z.literal('')),

    roleIds: z
        .array(z.number())
        .default([]),

    casaId: z
        .number()
        .nullable()
        .optional(),
});

//Role schema

export const roleDtoSchema = z.object({

    libelleRole: z
        .string()
        .trim()
        .min(
            2,
            'Le nom du rôle doit contenir au moins 2 caractères.'
        )
        .max(
            100,
            'Le nom du rôle ne doit pas dépasser 100 caractères.'
        ),

    permissionIds: z
        .array(z.number())
        .default([]),
});
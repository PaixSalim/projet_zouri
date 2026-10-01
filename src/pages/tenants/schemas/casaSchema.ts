// schemas/casaSchema.ts
import { z } from 'zod';

// Schéma pour CasaConfig
export const casaConfigSchema = z.object({
    devise: z.string().min(1, "La devise est obligatoire").max(3, "La devise doit faire 3 caractères max"),
    langue: z.enum(['fr', 'en', 'es', 'pt'] as const, { error: "Langue non valide. Valeurs autorisées : fr, en, es, pt" }),
    fuseauHoraire: z.string().min(1, "Le fuseau horaire est obligatoire"),
    couleurPrincipale: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "La couleur principale doit être au format #RRGGBB"),
    couleurSecondaire: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "La couleur secondaire doit être au format #RRGGBB"),
    formatDate: z.enum(['dd/MM/yyyy', 'MM/dd/yyyy', 'yyyy-MM-dd', 'dd.MM.yyyy'] as const, { error: "Format de date non valide" }),
    exerciceDebutMois: z.number().min(1, "Le mois doit être entre 1 et 12").max(12, "Le mois doit être entre 1 et 12"),
    separateurDecimal: z.string().max(1, "Le séparateur décimal doit être un seul caractère"),
    separateurMillier: z.string().max(1, "Le séparateur milliers doit être un seul caractère"),
});

// Schéma pour CasaDTO (création/modification)
export const casaSchema = z.object({
    intituleCasa: z.string()
        .min(1, "L'intitulé de l'entreprise est obligatoire")
        .max(100, "L'intitulé ne doit pas dépasser 100 caractères"),
    codeCasa: z.string()
        .max(20, "Le code ne doit pas dépasser 20 caractères")
        .optional(),
    telCasa: z.string()
        .regex(/^[0-9+() -]+$/, "Le téléphone doit contenir uniquement des chiffres, +, -, (, ) ou un espace")
        .max(20, "Le téléphone ne doit pas dépasser 20 caractères")
        .optional()
        .or(z.literal('')),
    mailCasa: z.string()
        .email("L'email doit être valide")
        .max(100, "L'email ne doit pas dépasser 100 caractères")
        .optional()
        .or(z.literal('')),
    adresseCasa: z.string()
        .max(200, "L'adresse ne doit pas dépasser 200 caractères")
        .optional()
        .or(z.literal('')),
    steWeb: z.string()
        .url("L'URL du site web doit être valide")
        .max(255, "L'URL ne doit pas dépasser 255 caractères")
        .optional()
        .or(z.literal('')),
    ville: z.string()
        .max(50, "La ville ne doit pas dépasser 50 caractères")
        .optional()
        .or(z.literal('')),
    pays: z.string()
        .max(50, "Le pays ne doit pas dépasser 50 caractères")
        .optional()
        .or(z.literal('')),
    description: z.string()
        .max(500, "La description ne doit pas dépasser 500 caractères")
        .optional()
        .or(z.literal('')),
    nif: z.string()
        .max(60, "Le NIF ne doit pas dépasser 60 caractères")
        .optional()
        .or(z.literal('')),
    rccm: z.string()
        .max(60, "Le RCCM ne doit pas dépasser 60 caractères")
        .optional()
        .or(z.literal('')),
    idNat: z.string()
        .max(60, "L'ID National ne doit pas dépasser 60 caractères")
        .optional()
        .or(z.literal('')),
    plan: z.enum(['TRIAL', 'STARTER', 'STANDARD', 'PREMIUM', 'ENTREPRISE'] as const, { error: "Le plan doit être l'un des suivants : TRIAL, STARTER, STANDARD, PREMIUM, ENTREPRISE" }).optional(),
    config: casaConfigSchema.optional(),
});

// Schéma pour TenantProvisioningRequest
export const tenantProvisioningSchema = z.object({
    intituleCasa: z.string()
        .min(1, "L'intitulé de l'entreprise est obligatoire")
        .max(100, "L'intitulé ne doit pas dépasser 100 caractères"),
    adminNom: z.string()
        .min(1, "Le nom de l'administrateur est obligatoire")
        .max(100, "Le nom ne doit pas dépasser 100 caractères"),
    adminUsername: z.string()
        .min(1, "Le nom d'utilisateur est obligatoire")
        .max(50, "Le nom d'utilisateur ne doit pas dépasser 50 caractères"),
    adminEmail: z.string()
        .email("L'email doit être valide")
        .max(100, "L'email ne doit pas dépasser 100 caractères"),
    mailCasa: z.string()
        .email("L'email doit être valide")
        .max(100, "L'email ne doit pas dépasser 100 caractères")
        .optional()
        .or(z.literal('')),
    telCasa: z.string()
        .regex(/^[0-9+() -]+$/, "Le téléphone doit contenir uniquement des chiffres, +, -, (, ) ou un espace")
        .max(20, "Le téléphone ne doit pas dépasser 20 caractères")
        .optional()
        .or(z.literal('')),
    adresseCasa: z.string()
        .max(200, "L'adresse ne doit pas dépasser 200 caractères")
        .optional()
        .or(z.literal('')),
});

// Schéma pour SelfRegistrationRequest
export const selfRegistrationSchema = tenantProvisioningSchema.extend({
    adminPassword: z.string()
        .min(8, "Le mot de passe doit contenir au moins 8 caractères")
        .max(100, "Le mot de passe ne doit pas dépasser 100 caractères"),
});

// Types inférés
export type CasaFormData = z.infer<typeof casaSchema>;
export type TenantProvisioningFormData = z.infer<typeof tenantProvisioningSchema>;
export type SelfRegistrationFormData = z.infer<typeof selfRegistrationSchema>;
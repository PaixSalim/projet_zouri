// schemas/categorieSchema.ts
import { z } from 'zod';

// Schéma pour CategorieCreateRequest
export const categorieCreateSchema = z.object({
  codeCategorie: z.string()
    .min(2, "Le code doit faire au moins 2 caractères")
    .max(20, "Le code ne doit pas dépasser 20 caractères")
    .regex(
      /^[A-Z0-9_-]+$/,
      "Le code ne doit contenir que des majuscules, chiffres, tirets et underscores"
    )
    .optional(),
  designation: z.string()
    .min(2, "La désignation doit faire au moins 2 caractères")
    .max(150, "La désignation ne doit pas dépasser 150 caractères"),
  description: z.string().max(500, "La description ne doit pas dépasser 500 caractères").optional(),
  parentId: z.number().nullable().optional(),
});

// Schéma pour CategorieUpdateRequest
export const categorieUpdateSchema = z.object({
  designation: z.string()
    .min(2, "La désignation doit faire au moins 2 caractères")
    .max(150, "La désignation ne doit pas dépasser 150 caractères")
    .optional(),
  description: z.string().max(500, "La description ne doit pas dépasser 500 caractères").optional(),
  parentId: z.number().nullable().optional(),
});

// Types inférés
export type CategorieCreateFormData = z.infer<typeof categorieCreateSchema>;
export type CategorieUpdateFormData = z.infer<typeof categorieUpdateSchema>;
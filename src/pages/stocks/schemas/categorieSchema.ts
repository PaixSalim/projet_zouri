import { z } from 'zod';

export const categorieCreateSchema = z.object({
  codeCategorie: z
    .string()
    .min(2, 'Le code doit faire au moins 2 caractères')
    .max(20, 'Le code ne doit pas dépasser 20 caractères')
    .regex(
      /^[A-Z0-9_-]+$/,
      'Le code ne doit contenir que des majuscules, chiffres, tirets et underscores'
    ),
  designation: z
    .string()
    .min(2, 'La désignation doit faire au moins 2 caractères')
    .max(150, 'La désignation ne doit pas dépasser 150 caractères'),
});

export const categorieUpdateSchema = z.object({
  codeCategorie: z
    .string()
    .min(2, 'Le code doit faire au moins 2 caractères')
    .max(20, 'Le code ne doit pas dépasser 20 caractères')
    .regex(
      /^[A-Z0-9_-]+$/,
      'Le code ne doit contenir que des majuscules, chiffres, tirets et underscores'
    )
    .optional(),
  designation: z
    .string()
    .min(2, 'La désignation doit faire au moins 2 caractères')
    .max(150, 'La désignation ne doit pas dépasser 150 caractères')
    .optional(),
});

export type CategorieCreateFormData = z.infer<typeof categorieCreateSchema>;
export type CategorieUpdateFormData = z.infer<typeof categorieUpdateSchema>;
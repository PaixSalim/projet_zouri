import React, { useState, useCallback, useEffect, useMemo } from 'react';
import { categorieService } from '../services/categorieService';
import {
  CategorieDTO,
  CategorieFormData,
  CategorieTreeNode,
} from '../types/categorie';
import { categorieCreateSchema, categorieUpdateSchema } from '../schemas/categorieSchema';
import { useCasa } from '../../../contexts/CasaContext';
import { z } from 'zod';
import CategorySelect from '../components/CategorySelect';
import type { FormField } from '../components/Form';
import { useAuth } from '../../../contexts/AuthContext.tsx';
import { useToast } from '../../../contexts/ToastContext.tsx';

// Interface pour les props du hook
interface UseCategoriesProps {
  casaId?: number | null;
}

export const useCategories = ({ casaId: propCasaId }: UseCategoriesProps = {}) => {
  // Récupération du contexte Casa (non utilisé pour le filtrage, mais pour les vérifications UI)
  const { casaId: contextCasaId, casa } = useCasa();
  const toast = useToast();

  // États
  const [categories, setCategories] = useState<CategorieDTO[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [showForm, setShowForm] = useState<boolean>(false);
  const [editingCategorie, setEditingCategorie] = useState<CategorieFormData | null>(null);
  const [confirm, setConfirm] = useState<{ open: boolean; item: CategorieDTO | null }>({
    open: false,
    item: null,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const { user } = useAuth();
  const isSuperAdmin = user?.superAdmin === true;

  // Charger les catégories
  const loadCategories = useCallback(async () => {
    try {
        setLoading(true);

        const data = isSuperAdmin
            ? await categorieService.findAllCategorie()
            : await categorieService.findAll();

        setCategories(data || []);

    } catch (error) {
        const errorMessage =
            (error as Error).message ||
            'Impossible de charger les catégories';

        toast.error(errorMessage);
        setCategories([]);
    } finally {
        setLoading(false);
    }
}, [toast, isSuperAdmin]);

  // Charger les catégories au montage
  useEffect(() => {
    loadCategories();
  }, [loadCategories, contextCasaId]);

  // Convertir en arborescence
  const treeData = useMemo<CategorieTreeNode[]>(() => {
    const buildTree = (items: CategorieDTO[], parentId: number | null = null): CategorieTreeNode[] => {
      return items
        .filter((item) => item.parentId === parentId)
        .map((item) => ({
          ...item,
          children: buildTree(items, item.id),
        }));
    };
    return buildTree(categories);
  }, [categories]);

  // Validation du formulaire
  const validateForm = useCallback((data: CategorieFormData, isUpdate: boolean): boolean => {
    try {
      const schema = isUpdate ? categorieUpdateSchema : categorieCreateSchema;
      schema.parse(data);
      setErrors({});
      return true;
    } catch (error) {
      if (error instanceof z.ZodError) {
        const newErrors: Record<string, string> = {};
        error.issues.forEach((err) => {
          if (err.path.length > 0) {
            const fieldName = err.path[0];
            if (fieldName !== undefined) {
              newErrors[String(fieldName)] = err.message;
            }
          }
        });
        setErrors(newErrors);
      }
      return false;
    }
  }, []);

  // Gestion du formulaire
  const handleCreate = useCallback(() => {
    setEditingCategorie(null);
    setShowForm(true);
    setErrors({});
  }, []);

  const handleEdit = useCallback((categorie: CategorieDTO) => {
    setEditingCategorie({
      id: categorie.id,
      codeCategorie: categorie.codeCategorie,
      designation: categorie.designation,
      description: categorie.description || '',
      parentId: categorie.parentId || null,
    });
    setShowForm(true);
    setErrors({});
  }, []);

  const handleDelete = useCallback((categorie: CategorieDTO) => {
    setConfirm({ open: true, item: categorie });
  }, []);

  // Suppression confirmée
  const handleConfirmDelete = useCallback(async () => {
    if (!confirm.item?.id) return;

    try {
      await categorieService.delete(confirm.item.id);
      toast.success(`Catégorie "${confirm.item.designation}" supprimée`);
      await loadCategories();
    } catch (error) {
      const errorMessage = (error as Error).message || 'Erreur lors de la suppression de la catégorie';
      toast.error(errorMessage);
    } finally {
      setConfirm({ open: false, item: null });
    }
  }, [confirm.item, loadCategories, toast]);

  // Soumission du formulaire
  const handleFormSubmit = useCallback(
    async (formData: CategorieFormData) => {
      const isUpdate = !!editingCategorie?.id;

      if (!validateForm(formData, isUpdate)) {
        return;
      }

      try {
        if (isUpdate && editingCategorie.id) {
          await categorieService.update(editingCategorie.id, {
            designation: formData.designation,
            description: formData.description,
            parentId: formData.parentId,
          });
          toast.success('Catégorie mise à jour avec succès');
        } else {
          await categorieService.create({
            designation: formData.designation,
            description: formData.description,
            parentId: formData.parentId,
          });
          toast.success('Catégorie créée avec succès');
        }

        setShowForm(false);
        setEditingCategorie(null);
        await loadCategories();
      } catch (error) {
        const errorMessage = (error as Error).message || "Erreur lors de l'enregistrement de la catégorie";
        toast.error(errorMessage);
      }
    },
    [editingCategorie, loadCategories, toast, validateForm]
  );

  const handleFormCancel = useCallback(() => {
    setShowForm(false);
    setEditingCategorie(null);
    setErrors({});
  }, []);

  // Filtrer les catégories pour le sélecteur de parent (éviter les boucles)
  const availableParentCategories = useMemo(() => {
    const editingCategoryId = editingCategorie?.id;
    if (!editingCategoryId) return categories;

    return categories.filter(cat => {
      if (cat.id === editingCategoryId) return false;

      const isSubCategory = (category: CategorieDTO, parentId: number): boolean => {
        if (category.parentId === parentId) return true;
        if (category.id === parentId) return false;

        const parent = categories.find(c => c.id === category.parentId);
        if (!parent) return false;

        return isSubCategory(parent, parentId);
      };

      return !isSubCategory(cat, editingCategoryId);
    });
  }, [categories, editingCategorie?.id]);

  // Champs du formulaire
  const formFields = useMemo<FormField[]>(() => [
    {
      name: 'codeCategorie',
      label: 'Code catégorie',
      type: 'text',
      required: true,
      placeholder: 'Ex: CAT-001',
      //disabled: !!editingCategorie?.id,
      disabled: true,
      disabledHelpText: 'Le code ne peut pas être modifié après la création',
      error: errors.codeCategorie,
      helpText: 'Majuscules, chiffres, tirets et underscores uniquement (2-20 caractères)',
    },
    {
      name: 'designation',
      label: 'Désignation',
      type: 'text',
      required: true,
      placeholder: 'Ex: Électronique',
      error: errors.designation,
    },
    {
      name: 'description',
      label: 'Description',
      type: 'textarea',
      required: false,
      placeholder: 'Description de la catégorie...',
      error: errors.description,
    },
    {
      name: 'parentId',
      label: 'Catégorie parente',
      type: 'custom',
      required: false,
      render: (props: { value: unknown; onChange: (value: unknown) => void }) => (
        <CategorySelect
          categories={availableParentCategories}
          value={typeof props.value === 'number' ? props.value : null}
          onChange={(value) => props.onChange(value)}
          excludeId={editingCategorie?.id}
          disabled={availableParentCategories.length === 0}
        />
      ),
      error: errors.parentId,
    },
  ], [availableParentCategories, editingCategorie?.id, errors]);

  return {
    // États
    categories,
    treeData,
    loading,
    showForm,
    editingCategorie,
    confirm,
    setConfirm,
    errors,
    // Fonctions
    loadCategories,
    handleCreate,
    handleEdit,
    handleDelete,
    handleConfirmDelete,
    handleFormSubmit,
    handleFormCancel,
    // Données pour les composants
    formFields,
    // Utilitaires
    availableParentCategories,
  };
};
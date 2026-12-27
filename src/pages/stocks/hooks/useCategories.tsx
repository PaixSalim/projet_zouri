import { getApiErrorMessage } from '../../../utils/apiError';
import React, { useState, useCallback, useEffect, useMemo } from 'react';
import { categorieService } from '../services/categorieService';
import {
  CategorieDTO,
  CategorieFormData,
} from '../types/categorie';
import {
  categorieCreateSchema,
  categorieUpdateSchema,
} from '../schemas/categorieSchema';
import { useCasa } from '../../../hooks/useCasa.ts';
import { z } from 'zod';
import type { FormField } from '../../../components/Form';
import { useAuth } from '../../../contexts/AuthContext.tsx';
import { useToast } from '../../../contexts/ToastContext.tsx';

interface UseCategoriesProps {
  casaId?: number | null;
}

export const useCategories = ({ casaId: propCasaId }: UseCategoriesProps = {}) => {
  const { casaId: contextCasaId } = useCasa();
  const toast = useToast();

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

  const loadCategories = useCallback(async () => {
    try {
      setLoading(true);

      let data: CategorieDTO[];

      if (contextCasaId == null) {
        data = [];
      } else if (isSuperAdmin) {
        data = await categorieService.findByCasa(contextCasaId);
      } else {
        data = await categorieService.findAll();
      }

      setCategories(data || []);
    } catch (error) {
      const errorMessage =
        getApiErrorMessage(error, '') ||
        'Impossible de charger les catégories';

      toast.error(errorMessage);
      setCategories([]);
    } finally {
      setLoading(false);
    }
  }, [contextCasaId, toast, isSuperAdmin]);

  useEffect(() => {
    void loadCategories();
  }, [contextCasaId, propCasaId, loadCategories]);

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

  const handleCreate = useCallback(() => {
    if (contextCasaId == null) {
      toast.warning('Sélectionnez une entreprise avant de créer une catégorie');
      return;
    }

    setEditingCategorie(null);
    setShowForm(true);
    setErrors({});
  }, [contextCasaId, toast]);

  const handleEdit = useCallback((categorie: CategorieDTO) => {
    setEditingCategorie({
      id: categorie.id,
      codeCategorie: categorie.codeCategorie,
      designation: categorie.designation,
    });
    setShowForm(true);
    setErrors({});
  }, []);

  const handleDelete = useCallback((categorie: CategorieDTO) => {
    setConfirm({ open: true, item: categorie });
  }, []);

  const handleConfirmDelete = useCallback(async () => {
    if (!confirm.item?.id) return;

    try {
      await categorieService.delete(confirm.item.id);
      toast.success(`Catégorie "${confirm.item.designation}" supprimée`);
      await loadCategories();
    } catch (error) {
      const errorMessage = getApiErrorMessage(error, '') || 'Erreur lors de la suppression de la catégorie';
      toast.error(errorMessage);
    } finally {
      setConfirm({ open: false, item: null });
    }
  }, [confirm.item, loadCategories, toast]);

  const handleFormSubmit = useCallback(
    async (formData: CategorieFormData) => {
      const isUpdate = !!editingCategorie?.id;

      if (!validateForm(formData, isUpdate)) {
        return;
      }

      try {
        if (isUpdate && editingCategorie.id) {
          await categorieService.update(editingCategorie.id, {
            codeCategorie: formData.codeCategorie,
            designation: formData.designation,
          });
          toast.success('Catégorie mise à jour avec succès');
        } else {
          await categorieService.create({
            codeCategorie: formData.codeCategorie,
            designation: formData.designation,
          });
          toast.success('Catégorie créée avec succès');
        }

        setShowForm(false);
        setEditingCategorie(null);
        await loadCategories();
      } catch (error) {
        const errorMessage = getApiErrorMessage(error, '') || "Erreur lors de l'enregistrement de la catégorie";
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

  const formFields = useMemo<FormField[]>(() => [
    {
      name: 'codeCategorie',
      label: 'Code catégorie',
      type: 'text',
      required: true,
      placeholder: 'Ex: CAT-001',
      disabled: !!editingCategorie?.id,
      error: errors.codeCategorie,
    },
    {
      name: 'designation',
      label: 'Désignation',
      type: 'text',
      required: true,
      placeholder: 'Ex: Électronique',
      error: errors.designation,
    },
  ], [editingCategorie?.id, errors]);

  return {
    categories,
    loading,
    showForm,
    editingCategorie,
    confirm,
    setConfirm,
    errors,
    loadCategories,
    handleCreate,
    handleEdit,
    handleDelete,
    handleConfirmDelete,
    handleFormSubmit,
    handleFormCancel,
    formFields,
  };
};
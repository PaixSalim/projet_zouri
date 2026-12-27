import { getApiErrorMessage } from '../../../utils/apiError';
import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { useToast } from '../../../contexts/ToastContext.tsx';
import { useCasa } from '../../../contexts/CasaContext.tsx';
import { useAuth } from '../../../contexts/AuthContext.tsx';

import { produitService } from '../services/produitService';
import { categorieService } from '../services/categorieService';
import { taxeService } from '../../finances/services/taxeService';

import type { FormField } from '../../../components/Form';

import CategorySelect from '../components/CategorySelect';

import type {
  ProduitCreateRequest,
  ProduitDTO,
  ProduitFormData,
  ProduitUpdateRequest,
} from '../types/produit';

import type { CategorieDTO } from '../types/categorie';
import type { TaxeDTO } from '../../finances/types/finance';

interface UseProduitsProps {
  casaId?: number | null;
}

const round2 = (value: number): number => Math.round(value * 100) / 100;

export const useProduits = ({
  casaId: propCasaId,
}: UseProduitsProps = {}) => {
  const {
    casaId: contextCasaId,
  } = useCasa();

  const toast = useToast();

  const { user } = useAuth();

  const isSuperAdmin = user?.superAdmin === true;

  const [produits, setProduits] = useState<ProduitDTO[]>([]);

  const [categories, setCategories] = useState<CategorieDTO[]>([]);

  const [taxes, setTaxes] = useState<TaxeDTO[]>([]);

  const [loading, setLoading] = useState<boolean>(false);

  const [loadingCats, setLoadingCats] =
    useState<boolean>(false);

  const [showForm, setShowForm] =
    useState<boolean>(false);

  const [editingProduit, setEditingProduit] =
    useState<ProduitFormData | null>(null);

  const [confirm, setConfirm] = useState<{
    open: boolean;
    item: ProduitDTO | null;
  }>({
    open: false,
    item: null,
  });

  const sansEntreprise =
    isSuperAdmin && (propCasaId ?? contextCasaId) == null;

  const loadProduits = useCallback(async () => {
    // Superadmin sans entreprise choisie : le serveur refuserait la demande (409).
    if (sansEntreprise) {
      setProduits([]);
      return;
    }

    try {
      setLoading(true);

      const data = isSuperAdmin
        ? await produitService.findAllProduits()
        : (await produitService.findAll()).content;

      setProduits(data || []);
    } catch (error) {
      console.error(
        'Erreur lors du chargement des produits:',
        error
      );

      toast.error(
        getApiErrorMessage(error, '') ||
        'Impossible de charger les produits'
      );

      setProduits([]);
    } finally {
      setLoading(false);
    }
  }, [toast, isSuperAdmin, sansEntreprise]);

  const loadCategories = useCallback(async () => {
    try {
      setLoadingCats(true);

      const selectedCasaId =
        propCasaId ?? contextCasaId;

      if (selectedCasaId) {
        const data =
          await categorieService.findByCasa(
            selectedCasaId
          );

        setCategories(data || []);

        return;
      }

      const data = isSuperAdmin
        ? await categorieService.findAllCategorie()
        : await categorieService.findAll();

      setCategories(data || []);
    } catch (error) {
      console.error(
        'Erreur lors du chargement des catégories:',
        error
      );

      setCategories([]);
    } finally {
      setLoadingCats(false);
    }
  }, [
    contextCasaId,
    isSuperAdmin,
    propCasaId,
  ]);

  const loadTaxes = useCallback(async () => {
    try {
      setTaxes((await taxeService.findAll()) || []);
    } catch (error) {
      console.error(
        'Erreur lors du chargement des taxes:',
        error
      );

      setTaxes([]);
    }
  }, []);

  useEffect(() => {
    loadProduits();
    loadCategories();
    loadTaxes();
  }, [
    contextCasaId,
    loadProduits,
    loadCategories,
    loadTaxes,
  ]);

  const handleCreate = useCallback(() => {
    setEditingProduit(null);
    setShowForm(true);
  }, []);

  const handleEdit = useCallback(
    (produit: ProduitDTO) => {
      setEditingProduit({
        id: produit.id,
        codeProduit: produit.codeProduit || '',
        libelle: produit.libelle || '',
        prixHt: produit.prixHt ?? 0,
        tauxTva: produit.tauxTva ?? 0,
        categorieId: produit.categorieId ?? produit.categorieDTO?.id,
        taxeId: produit.taxeId ?? produit.taxeDTO?.id,
      });

      setShowForm(true);
    },
    []
  );

  const handleDelete = useCallback(
    (produit: ProduitDTO) => {
      setConfirm({
        open: true,
        item: produit,
      });
    },
    []
  );

  const handleConfirmDelete = useCallback(async () => {
    if (!confirm.item?.id) {
      return;
    }

    try {
      await produitService.delete(
        confirm.item.id
      );

      toast.success(
        `Produit "${confirm.item.libelle}" supprimé`
      );

      await loadProduits();
    } catch (error) {
      toast.error(
        getApiErrorMessage(error, 'Erreur lors de la suppression')
      );
    } finally {
      setConfirm({
        open: false,
        item: null,
      });
    }
  }, [confirm.item, loadProduits, toast]);

  const handleFormSubmit = useCallback(
    async (formData: ProduitFormData) => {
      const isUpdate = !!editingProduit?.id;

      try {
        if (!formData.libelle?.trim()) {
          toast.error('Le libellé du produit est obligatoire.');
          return;
        }

        if (!formData.categorieId) {
          toast.error('Veuillez sélectionner une catégorie.');
          return;
        }

        const prixHt = Number(formData.prixHt ?? 0);
        const tauxTva = Number(formData.tauxTva ?? 0);
        const prixTtc = round2(prixHt * (1 + tauxTva / 100));

        if (isUpdate && editingProduit?.id) {
          const updateRequest: ProduitUpdateRequest = {
            ...(formData.codeProduit?.trim()
              ? { codeProduit: formData.codeProduit.trim() }
              : {}),
            libelle: formData.libelle.trim(),
            prixHt,
            prixTtc,
            tauxTva,
            categorieId: Number(formData.categorieId),
            taxeId: formData.taxeId ? Number(formData.taxeId) : undefined,
          };

          await produitService.update(editingProduit.id, updateRequest);

          toast.success('Produit mis à jour avec succès');
        } else {
          const createRequest: ProduitCreateRequest = {
            ...(formData.codeProduit?.trim()
              ? { codeProduit: formData.codeProduit.trim() }
              : {}),
            libelle: formData.libelle.trim(),
            prixHt,
            prixTtc,
            tauxTva,
            categorieId: Number(formData.categorieId),
            taxeId: formData.taxeId ? Number(formData.taxeId) : undefined,
          };

          await produitService.create(createRequest);

          toast.success('Produit créé avec succès');
        }

        setShowForm(false);
        setEditingProduit(null);

        await loadProduits();
      } catch (error) {
        console.error(
          'Erreur lors de l’enregistrement du produit:',
          error
        );

        toast.error(
          getApiErrorMessage(error, "Erreur lors de l'enregistrement")
        );
      }
    },
    [editingProduit, loadProduits, toast]
  );

  const handleFormCancel = useCallback(() => {
    setShowForm(false);
    setEditingProduit(null);
  }, []);

  const taxeOptions = useMemo(
    () =>
      taxes.map((taxe) => ({
        label: taxe.nomTaxe
          ? `${taxe.nomTaxe} (${taxe.taux ?? 0} %)`
          : String(taxe.id),
        value: String(taxe.id),
      })),
    [taxes]
  );

  const formFields: FormField[] = useMemo(
    () => [
      {
        name: 'codeProduit',
        label: 'Code Produit',
        type: 'text',
        required: false,
        placeholder: 'Généré automatiquement',
      },

      {
        name: 'libelle',
        label: 'Libellé',
        type: 'text',
        required: true,
        placeholder: 'Nom du produit',
      },

      {
        name: 'prixHt',
        label: 'Prix HT',
        type: 'number',
        required: true,
        placeholder: '0',
      },

      {
        name: 'tauxTva',
        label: 'Taux TVA (%)',
        type: 'number',
        required: false,
        placeholder: '0',
      },

      {
        name: 'categorieId',
        label: 'Catégorie',
        type: 'custom',
        required: true,

        render: (
          props: {
            value: unknown;
            onChange: (
              value: unknown
            ) => void;
          }
        ) => (
          <CategorySelect
            categories={categories}
            value={
              typeof props.value === 'number'
                ? props.value
                : null
            }
            onChange={(value) => props.onChange(value)}
            disabled={loadingCats}
          />
        ),
      },

      {
        name: 'taxeId',
        label: 'Taxe',
        type: 'select',
        required: false,
        options: taxeOptions,
      },
    ],
    [categories, loadingCats, taxeOptions]
  );

  return {
    produits,
    loading,
    showForm,
    editingProduit,
    confirm,
    setConfirm,
    loadProduits,
    handleCreate,
    handleEdit,
    handleDelete,
    handleConfirmDelete,
    handleFormSubmit,
    handleFormCancel,
    formFields,
  };
};
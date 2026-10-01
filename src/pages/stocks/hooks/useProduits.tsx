import {
  useState,
  useCallback,
  useEffect,
  useMemo,
} from 'react';
import { Plus, X, } from 'lucide-react';

import { useToast } from '../../../contexts/ToastContext.tsx';
import { useCasa } from '../../../contexts/CasaContext.tsx';
import { useAuth } from '../../../contexts/AuthContext.tsx';

import { produitService } from '../services/produitService';
import { categorieService } from '../services/categorieService';
import uniteMesureService, {
  UniteMesureDTO,
} from '../services/uniteMesureService';

import type { FormField } from '../components/Form';

import CategorySelect from '../components/CategorySelect';

import type {
  ProduitCreateRequest,
  ProduitDTO,
  ProduitFormData,
  ProduitUpdateRequest,
} from '../types/produit';

import type { CategorieDTO } from '../types/categorie';

interface UseProduitsProps {
  casaId?: number | null;
}

interface UniteMesureFormProps {
  value: {
    code: string;
    libelle: string;
    symbole: string;
  };

  loading: boolean;

  onChange: (
    value: {
      code: string;
      libelle: string;
      symbole: string;
    }
  ) => void;

  onSubmit: () => void;
  onClose: () => void;
}

const UniteMesureForm: React.FC<UniteMesureFormProps> = ({
  value,
  loading,
  onChange,
  onSubmit,
  onClose,
}) => {

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black bg-opacity-50 p-4">

      <div className="w-full max-w-md bg-white rounded-xl shadow-2xl overflow-hidden">

        {/* HEADER */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">

          <div>
            <h3 className="text-lg font-semibold text-gray-800">
              Nouvelle unité de mesure
            </h3>

            <p className="text-sm text-gray-500 mt-1">
              Ajoutez une unité utilisable pour vos produits.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition"
          >
            <X size={20} />
          </button>

        </div>

        {/* BODY */}
        <div className="p-6 space-y-4">

          {/* CODE */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Code
              <span className="text-red-500">
                {' '}*
              </span>
            </label>

            <input
              type="text"
              value={value.code}
              onChange={(e) =>
                onChange({
                  ...value,
                  code: e.target.value,
                })
              }
              placeholder="Ex : KG"
              maxLength={20}
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm uppercase focus:outline-none focus:ring-2 focus:ring-theme-1 focus:border-theme-1"
            />
          </div>

          {/* LIBELLE */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Libellé
              <span className="text-red-500">
                {' '}*
              </span>
            </label>

            <input
              type="text"
              value={value.libelle}
              onChange={(e) =>
                onChange({
                  ...value,
                  libelle: e.target.value,
                })
              }
              placeholder="Ex : Kilogramme"
              maxLength={50}
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-theme-1 focus:border-theme-1"
            />
          </div>

          {/* SYMBOLE */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Symbole
            </label>

            <input
              type="text"
              value={value.symbole}
              onChange={(e) =>
                onChange({
                  ...value,
                  symbole: e.target.value,
                })
              }
              placeholder="Ex : kg"
              maxLength={10}
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-theme-1 focus:border-theme-1"
            />
          </div>

        </div>

        {/* FOOTER */}
        <div className="flex justify-end gap-3 px-6 py-4 bg-gray-50 border-t border-gray-200">

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="px-4 py-2 rounded-md border border-gray-300 bg-white text-gray-700 hover:bg-gray-100 transition"
          >
            Annuler
          </button>

          <button
            type="button"
            onClick={onSubmit}
            disabled={loading}
            className="px-4 py-2 rounded-md bg-theme-1 text-white font-medium shadow-sm hover:opacity-90 transition disabled:opacity-50">
            {loading
              ? 'Création...'
              : 'Créer l’unité'}
          </button>

        </div>

      </div>
    </div>
  );
};

export const useProduits = ({
  casaId: propCasaId,
}: UseProduitsProps = {}) => {

  // ============================================================
  // CONTEXTES
  // ============================================================

  const {
    casaId: contextCasaId,
  } = useCasa();

  const toast = useToast();

  const { user } = useAuth();

  const isSuperAdmin = user?.superAdmin === true;

  // ============================================================
  // ETATS
  // ============================================================

  const [produits, setProduits] = useState<ProduitDTO[]>([]);

  const [categories, setCategories] = useState<CategorieDTO[]>([]);

  const [unitesMesure, setUnitesMesure] = useState<UniteMesureDTO[]>([]);

  const [loading, setLoading] = useState<boolean>(false);

  const [loadingCats, setLoadingCats] =
    useState<boolean>(false);

  const [loadingUnites, setLoadingUnites] =
    useState<boolean>(false);

  const [showForm, setShowForm] =
    useState<boolean>(false);

  const [editingProduit, setEditingProduit] =
    useState<ProduitFormData | null>(null);

  const [confirm, setConfirm] = useState<{open: boolean; item: ProduitDTO | null;}>({
    open: false,
    item: null,
  });

  const [showUniteForm, setShowUniteForm] = useState<boolean>(false);

  const [newUnite, setNewUnite] = useState({
    code: '',
    libelle: '',
    symbole: '',
  });

  const [creatingUnite, setCreatingUnite] = useState<boolean>(false);

  // ============================================================
  // CHARGEMENT PRODUITS
  // ============================================================

  const loadProduits = useCallback(async () => {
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
        (error as Error).message ||
        'Impossible de charger les produits'
      );

      setProduits([]);

    } finally {
      setLoading(false);
    }
  }, [toast, isSuperAdmin]);

  // ============================================================
  // CHARGEMENT CATEGORIES
  // ============================================================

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

  // ============================================================
  // CHARGEMENT UNITES DE MESURE
  // ============================================================

  const loadUnitesMesure = useCallback(async () => {

    try {

      setLoadingUnites(true);

      const data =
        await uniteMesureService.findAll();

      setUnitesMesure(data || []);

    } catch (error) {

      console.error(
        'Erreur lors du chargement des unités de mesure:',
        error
      );

      toast.error(
        (error as Error).message ||
        'Impossible de charger les unités de mesure'
      );

      setUnitesMesure([]);

    } finally {

      setLoadingUnites(false);
    }

  }, [toast]);

  const handleCreateUnite = useCallback(async () => {
    if (!newUnite.code.trim()) {
      toast.error('Le code de l’unité est obligatoire.');
      return;
    }

    if (!newUnite.libelle.trim()) {
      toast.error('Le libellé de l’unité est obligatoire.');
      return;
    }

    try {
      setCreatingUnite(true);

      const unite = await uniteMesureService.create({
        code: newUnite.code.trim().toUpperCase(),
        libelle: newUnite.libelle.trim(),
        symbole: newUnite.symbole.trim() || undefined,
      });

      // Actualiser la liste
      setUnitesMesure((prev) => [
        ...prev,
        unite,
      ]);

      // Fermer le formulaire
      setShowUniteForm(false);

      // Réinitialiser
      setNewUnite({
        code: '',
        libelle: '',
        symbole: '',
      });

      toast.success(
        `Unité "${unite.libelle}" créée avec succès`
      );

    } catch (error) {

      console.error(
        'Erreur création unité:',
        error
      );

      toast.error(
        (error as Error).message ||
        "Impossible de créer l’unité de mesure"
      );

    } finally {
      setCreatingUnite(false);
    }

  }, [newUnite, toast]);

  // ============================================================
  // CHARGEMENT INITIAL
  // ============================================================

  useEffect(() => {

    loadProduits();
    loadCategories();
    loadUnitesMesure();

  }, [
    loadProduits,
    loadCategories,
    loadUnitesMesure,
  ]);

  // ============================================================
  // CREATION
  // ============================================================

  const handleCreate = useCallback(() => {

    setEditingProduit(null);

    setShowForm(true);

  }, []);

  // ============================================================
  // MODIFICATION
  // ============================================================

  const handleEdit = useCallback(
    (produit: ProduitDTO) => {

      setEditingProduit({

        id: produit.id,

        codeProduit: produit.codeProduit,

        codeBarres:
          produit.codeBarres || '',

        libelle:
          produit.libelle || '',

        description:
          produit.description || '',

        descriptionVente:
          produit.descriptionVente || '',

        descriptionAchat:
          produit.descriptionAchat || '',

        prixHt:
          produit.prixHt ?? 0,

        tauxTva:
          produit.tauxTva ?? 0,

        prixAchat:
          produit.prixAchat ?? 0,

        typeProduit:
          produit.typeProduit,

        categorieId:
          produit.categorieId,

        uniteMesureId:
          produit.uniteMesureId,

        uniteMesureAchatId:
          produit.uniteMesureAchatId,

        taxeId:
          produit.taxeId,

        gestionParLot:
          produit.gestionParLot,

        gestionParSerialNumber:
          produit.gestionParSerialNumber,

        peutEtreVendu:
          produit.peutEtreVendu,

        peutEtreAchete:
          produit.peutEtreAchete,

        poids:
          produit.poids ?? 0,

        volume:
          produit.volume ?? 0,

      });

      setShowForm(true);
    },
    []
  );

  // ============================================================
  // SUPPRESSION
  // ============================================================

  const handleDelete = useCallback(
    (produit: ProduitDTO) => {

      setConfirm({
        open: true,
        item: produit,
      });

    },
    []
  );

  // ============================================================
  // CONFIRMATION SUPPRESSION
  // ============================================================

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
        (error as Error).message || 'Erreur lors de la suppression'
      );

    } finally {

      setConfirm({
        open: false,
        item: null,
      });
    }

  }, [ confirm.item, loadProduits, toast,]);

  // ============================================================
  // SOUMISSION FORMULAIRE
  // ============================================================

  const handleFormSubmit = useCallback( async (formData: ProduitFormData) => {
    const isUpdate = !!editingProduit?.id;

    try {

      // ======================================================
      // VALIDATIONS
      // ======================================================

      if (!formData.libelle?.trim()) {

        toast.error('Le libellé du produit est obligatoire.');

        return;
      }

      if (!formData.categorieId) {

        toast.error('Veuillez sélectionner une catégorie.');
        return;
      }

      if (!formData.uniteMesureId) {

        toast.error('Veuillez sélectionner une unité de mesure.');
        return;
      }

      // ======================================================
      // UPDATE
      // ======================================================

      if (isUpdate && editingProduit?.id) {

        const updateRequest: ProduitUpdateRequest = {

          codeBarres: formData.codeBarres?.trim() || '',

          libelle: formData.libelle.trim(),

          description: formData.description?.trim() || '',

          descriptionVente: formData.descriptionVente?.trim() || '',

          descriptionAchat: formData.descriptionAchat?.trim() || '',

          prixHt: formData.prixHt ?? 0,

          tauxTva: formData.tauxTva ?? 0,

          prixAchat: formData.prixAchat ?? 0,

          typeProduit: formData.typeProduit,

          uniteMesureId: Number(formData.uniteMesureId),

          uniteMesureAchatId: formData.uniteMesureAchatId
            ? Number(formData.uniteMesureAchatId)
            : undefined,

          categorieId: formData.categorieId,

          taxeId: formData.taxeId,

          gestionParLot: formData.gestionParLot ?? false,

          gestionParSerialNumber: formData.gestionParSerialNumber ?? false,

          peutEtreVendu: formData.peutEtreVendu ?? true,

          peutEtreAchete: formData.peutEtreAchete ?? true,

          poids: formData.poids ?? 0,

          volume: formData.volume ?? 0,
        };

        await produitService.update( editingProduit.id, updateRequest);

        toast.success('Produit mis à jour avec succès');

      }

      // ======================================================
      // CREATE
      // ======================================================

      else {

        const createRequest:
          ProduitCreateRequest = {

          ...(formData.codeProduit?.trim()
            ? {
                codeProduit:
                  formData.codeProduit.trim(),
              }
            : {}),

          codeBarres:
            formData.codeBarres?.trim() || '',

          libelle:
            formData.libelle.trim(),

          description:
            formData.description?.trim() || '',

          descriptionVente:
            formData.descriptionVente?.trim() || '',

          descriptionAchat:
            formData.descriptionAchat?.trim() || '',

          prixHt:
            formData.prixHt ?? 0,

          tauxTva:
            formData.tauxTva ?? 0,

          prixAchat:
            formData.prixAchat ?? 0,

          typeProduit:
            formData.typeProduit,

          uniteMesureId:
            Number(formData.uniteMesureId),

          uniteMesureAchatId:
            formData.uniteMesureAchatId
              ? Number(formData.uniteMesureAchatId)
              : undefined,

          categorieId:
            formData.categorieId,

          taxeId:
            formData.taxeId,

          gestionParLot:
            formData.gestionParLot ?? false,

          gestionParSerialNumber:
            formData.gestionParSerialNumber ?? false,

          peutEtreVendu:
            formData.peutEtreVendu ?? true,

          peutEtreAchete:
            formData.peutEtreAchete ?? true,

          poids:
            formData.poids ?? 0,

          volume:
            formData.volume ?? 0,
        };

        await produitService.create(
          createRequest
        );

        toast.success(
          'Produit créé avec succès'
        );
      }

      // ======================================================
      // FIN
      // ======================================================

      setShowForm(false);
      setEditingProduit(null);

      await loadProduits();

    } catch (error) {

      console.error(
        'Erreur lors de l’enregistrement du produit:',
        error
      );

      toast.error(
        (error as Error).message ||
        "Erreur lors de l'enregistrement"
      );
    }

  },[editingProduit, loadProduits, toast]);

  // ============================================================
  // ANNULATION
  // ============================================================

  const handleFormCancel = useCallback(() => {
      setShowForm(false); 
      setEditingProduit(null);
  }, []);

  // ============================================================
  // OPTIONS UNITES
  // ============================================================

  const uniteOptions = useMemo(
    () =>
      unitesMesure.map(
        (unite) => ({
          label: unite.symbole
            ? `${unite.libelle} (${unite.symbole})`
            : unite.libelle,

          value: String(unite.id),
        })
      ),
    [unitesMesure]
  );

  // ============================================================
  // CHAMPS DU FORMULAIRE
  // ============================================================

  const formFields: FormField[] = useMemo(
    () => [

        // --------------------------------------------------------
        // IDENTIFICATION
        // --------------------------------------------------------

        {
          name: 'codeProduit',
          label: 'Code Produit',
          type: 'text',
          required: false,
          placeholder:
            'Généré automatiquement',
          disabled: false,
        },

        {
          name: 'codeBarres',
          label: 'Code-barres',
          type: 'text',
          required: false,
          placeholder:
            'Code-barres du produit',
        },

        {
          name: 'libelle',
          label: 'Libellé',
          type: 'text',
          required: true,
          placeholder:
            'Nom du produit',
        },

        // --------------------------------------------------------
        // DESCRIPTION
        // --------------------------------------------------------

        {
          name: 'description',
          label: 'Description',
          type: 'textarea',
          required: false,
          placeholder:
            'Description générale du produit',
        },

        {
          name: 'descriptionVente',
          label: 'Description vente',
          type: 'textarea',
          required: false,
          placeholder:
            'Description utilisée lors de la vente',
        },

        {
          name: 'descriptionAchat',
          label: 'Description achat',
          type: 'textarea',
          required: false,
          placeholder:
            "Description utilisée lors de l'achat",
        },

        // --------------------------------------------------------
        // PRIX
        // --------------------------------------------------------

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
          name: 'prixAchat',
          label: "Prix d'achat",
          type: 'number',
          required: true,
          placeholder: '0',
        },

        // --------------------------------------------------------
        // TYPE
        // --------------------------------------------------------

        {
          name: 'typeProduit',
          label: 'Type de produit',
          type: 'select',
          required: true,
          options: [
            {
              label: 'Stockable',
              value: 'STOCKABLE',
            },
            {
              label: 'Service',
              value: 'SERVICE',
            },
            {
              label: 'Consommable',
              value: 'CONSOMMABLE',
            },
          ],
        },

        // --------------------------------------------------------
        // CATEGORIE
        // --------------------------------------------------------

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

              onChange={(
                value
              ) =>
                props.onChange(value)
              }

              disabled={
                loadingCats
              }
            />
          ),
        },

        // --------------------------------------------------------
        // UNITE DE MESURE
        // --------------------------------------------------------

        {
          name: 'uniteMesureId',
          label: 'Unité de mesure',
          type: 'custom',
          required: true,

          render: (
            props: {
              value: unknown;
              onChange: (value: unknown) => void;
            }
          ) => (
            <div className="flex items-end gap-2">

              {/* SELECT */}
              <div className="flex-1">
                <select
                  value={
                    typeof props.value === 'number'
                      ? props.value
                      : ''
                  }
                  onChange={(e) => {
                    const value = e.target.value;

                    props.onChange(
                      value
                        ? Number(value)
                        : null
                    );
                  }}
                  disabled={loadingUnites}
                  className=" w-full border border-gray-300 rounded-md px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-theme-1 focus:border-theme-1"
                >
                  <option value="">
                    {loadingUnites
                      ? 'Chargement...'
                      : unitesMesure.length === 0
                        ? 'Aucune unité disponible'
                        : '-- Sélectionner une unité --'}
                  </option>

                  {uniteOptions.map((option) => (
                    <option
                      key={option.value}
                      value={option.value}
                    >
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* BOUTON + */}
              <button
                type="button"
                onClick={() => setShowUniteForm(true)}
                title="Créer une nouvelle unité de mesure"
                className=" flex items-center justify-center w-10 h-10 rounded-md bg-theme-1 text-white shadow-sm hover:opacity-90 transition disabled:opacity-50"
              >
                <Plus size={18} />
              </button>

            </div>
          ),
        },

        // --------------------------------------------------------
        // UNITE ACHAT
        // --------------------------------------------------------

        {
          name: 'uniteMesureAchatId',
          label: "Unité de mesure d'achat",
          type: 'select',
          required: false,

          options: [
            {
              label:
                "Même unité que l'unité principale",
              value: '',
            },
            ...uniteOptions,
          ],
        },

        // --------------------------------------------------------
        // TAXE
        // --------------------------------------------------------

        {
          name: 'taxeId',
          label: 'Taxe',
          type: 'number',
          required: false,
          placeholder:
            'ID de la taxe',
        },

        // --------------------------------------------------------
        // GESTION STOCK
        // --------------------------------------------------------

        {
          name: 'gestionParLot',
          label: 'Gestion par lot',
          type: 'checkbox',
          required: false,
        },

        {
          name: 'gestionParSerialNumber',
          label: 'Gestion par numéro de série',
          type: 'checkbox',
          required: false,
        },

        // --------------------------------------------------------
        // UTILISATION
        // --------------------------------------------------------

        {
          name: 'peutEtreVendu',
          label: 'Peut être vendu',
          type: 'checkbox',
          required: false,
        },

        {
          name: 'peutEtreAchete',
          label: 'Peut être acheté',
          type: 'checkbox',
          required: false,
        },

        // --------------------------------------------------------
        // CARACTERISTIQUES
        // --------------------------------------------------------

        {
          name: 'poids',
          label: 'Poids',
          type: 'number',
          required: false,
          placeholder:
            '0',
        },

        {
          name: 'volume',
          label: 'Volume',
          type: 'number',
          required: false,
          placeholder:
            '0',
        },

      ],
      [
        categories,
        loadingCats,
        uniteOptions,
      ]
    );

  // ============================================================
  // RETURN
  // ============================================================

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

  // Unités de mesure
    showUniteForm,
    setShowUniteForm,
    newUnite,
    setNewUnite,
    creatingUnite,
    handleCreateUnite,
    UniteMesureForm
  };
};
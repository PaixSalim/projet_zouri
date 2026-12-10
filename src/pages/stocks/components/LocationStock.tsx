import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';

import {
  Plus,
  Edit2,
  Trash2,
} from 'lucide-react';

import { useCasa } from '../../../contexts/CasaContext.tsx';
import { useToast } from '../../../contexts/ToastContext.tsx';

import NoCasaWarning from '../../../components/NoCasaWarning.tsx';
import ConfirmDialog from '../../../components/ConfirmDialog.tsx';

import Form from '../components/Form';
import Table from '../../../components/Table.tsx';

import stockService from '../services/stockService';

import type {
  EntrepotDTO,
  LocationStockDTO,
  LocationStockCreateRequest,
  LocationStockUpdateRequest,
  TypeLocation,
} from '../types/entrepot';

import { TYPE_LOCATION_LABELS } from '../types/entrepot';

import type { FormField } from '../components/Form';

import { getApiErrorMessage } from '../../../utils/apiError';
const LocationStock: React.FC = () => {
  const { casaId } = useCasa();
  const toast = useToast();

  const [entrepots, setEntrepots] =
    useState<EntrepotDTO[]>([]);

  const [selectedEntrepotId, setSelectedEntrepotId] =
    useState<number | null>(null);

  const [locations, setLocations] =
    useState<LocationStockDTO[]>([]);

  const [loading, setLoading] =
    useState<boolean>(false);

  const [loadingEntrepots, setLoadingEntrepots] =
    useState<boolean>(false);

  const [showForm, setShowForm] =
    useState<boolean>(false);

  const [editingLocation, setEditingLocation] =
    useState<LocationStockDTO | null>(null);

  const [confirm, setConfirm] = useState<{
    open: boolean;
    item: LocationStockDTO | null;
  }>({
    open: false,
    item: null,
  });

  // ============================================================
  // CHARGER LES ENTREPÔTS
  // ============================================================

  const loadEntrepots =
    useCallback(async (): Promise<void> => {
      setLoadingEntrepots(true);

      try {
        const response =
          await stockService.getEntrepots(
            0,
            100,
            'nomEntrepot,asc'
          );

        const data =
          response.content ?? [];

        setEntrepots(data);

        if (
          data.length > 0 &&
          selectedEntrepotId === null
        ) {
          setSelectedEntrepotId(
            data[0].id
          );
        }
      } catch (error) {
        console.error(
          'Erreur chargement entrepôts:',
          error
        );

        toast.error(getApiErrorMessage(error, 'Impossible de charger les entrepôts'));

        setEntrepots([]);
      } finally {
        setLoadingEntrepots(false);
      }
    }, [
      selectedEntrepotId,
      toast,
    ]);

  useEffect(() => {
    loadEntrepots();
  }, [loadEntrepots, casaId]);

  // ============================================================
  // CHARGER LES LOCATIONS
  // ============================================================

  const loadLocations =
    useCallback(async (): Promise<void> => {
      if (!selectedEntrepotId) {
        setLocations([]);
        return;
      }

      setLoading(true);

      try {
        const data =
          await stockService
            .getLocationsByEntrepotDirect(
              selectedEntrepotId
            );

        setLocations(data ?? []);
      } catch (error) {
        console.error(
          'Erreur chargement emplacements:',
          error
        );

        toast.error(getApiErrorMessage(error, 'Impossible de charger les emplacements'));

        setLocations([]);
      } finally {
        setLoading(false);
      }
    }, [
      selectedEntrepotId,
      toast,
    ]);

  useEffect(() => {
    loadLocations();
  }, [loadLocations]);

  // ============================================================
  // FORMULAIRE
  // ============================================================

  const formFields: FormField[] = useMemo(
    () => [
      {
        name: 'nom',
        label: 'Nom',
        type: 'text',
        required: true,
        placeholder: 'Ex: Rayon A01',
        fullWidth: true,
      },

      {
        name: 'code',
        label: 'Code',
        type: 'text',
        required: false,
        placeholder: 'Ex: RAY-A01',
      },

      {
        name: 'typeLocation',
        label: "Type d'emplacement",
        type: 'select',
        required: true,
        options: Object.entries(
          TYPE_LOCATION_LABELS
        ).map(
          ([value, label]) => ({
            value,
            label,
          })
        ),
      },

      {
        name: 'capaciteMax',
        label: 'Capacité maximale',
        type: 'number',
        required: false,
        placeholder: 'Ex: 1000',
      },

      {
        name: 'description',
        label: 'Description',
        type: 'textarea',
        required: false,
        placeholder: "Description de l'emplacement",
        fullWidth: true,
      },
    ],
    []
  );

  // ============================================================
  // CRÉATION
  // ============================================================

  const handleCreate = useCallback((): void => {
    if (!selectedEntrepotId) {
      toast.warning(
        'Sélectionnez un entrepôt avant de créer un emplacement'
      );
      return;
    }

    setEditingLocation(null);
    setShowForm(true);
  }, [
    selectedEntrepotId,
    toast,
  ]);

  // ============================================================
  // MODIFICATION
  // ============================================================

  const handleEdit = useCallback(
    (location: LocationStockDTO): void => {
      setEditingLocation(location);
      setShowForm(true);
    },
    []
  );

  // ============================================================
  // SUPPRESSION
  // ============================================================

  const handleDelete = useCallback(
    (location: LocationStockDTO): void => {
      setConfirm({
        open: true,
        item: location,
      });
    },
    []
  );

  const handleConfirmDelete =
    useCallback(async (): Promise<void> => {
      if (!confirm.item?.id) {
        return;
      }

      try {
        await stockService.deleteLocation(
          confirm.item.id
        );

        toast.success(
          `Emplacement "${confirm.item.nom}" supprimé`
        );

        await loadLocations();
      } catch (error) {
        console.error(
          'Erreur suppression emplacement:',
          error
        );

        toast.error(getApiErrorMessage(error, "Erreur lors de la suppression de l'emplacement"));
      } finally {
        setConfirm({
          open: false,
          item: null,
        });
      }
    }, [
      confirm.item,
      loadLocations,
      toast,
    ]);

  // ============================================================
  // ENREGISTREMENT
  // ============================================================

  const handleFormSubmit = useCallback(
    async (
      formData: Record<string, unknown>
    ): Promise<void> => {
      if (!selectedEntrepotId) {
        toast.warning(
          'Aucun entrepôt sélectionné'
        );
        return;
      }

      try {
        if (editingLocation) {
          const request: LocationStockUpdateRequest = {
            nom:
              typeof formData.nom === 'string'
                ? formData.nom
                : undefined,

            code:
              typeof formData.code === 'string'
                ? formData.code
                : undefined,

            description:
              typeof formData.description === 'string'
                ? formData.description
                : undefined,

            typeLocation:
              formData.typeLocation as
                | TypeLocation
                | undefined,

            capaciteMax:
              typeof formData.capaciteMax === 'number'
                ? formData.capaciteMax
                : undefined,

            parentId:
              typeof formData.parentId === 'number'
                ? formData.parentId
                : undefined,

            actif: editingLocation.actif,
          };

          await stockService.updateLocation(
            editingLocation.id,
            request
          );

          toast.success(
            'Emplacement mis à jour avec succès'
          );
        } else {
          const request: LocationStockCreateRequest = {
            nom:
              typeof formData.nom === 'string'
                ? formData.nom
                : '',

            code:
              typeof formData.code === 'string'
                ? formData.code
                : undefined,

            description:
              typeof formData.description === 'string'
                ? formData.description
                : undefined,

            entrepotId:
              selectedEntrepotId,

            typeLocation:
              formData.typeLocation as
                | TypeLocation
                | undefined,

            capaciteMax:
              typeof formData.capaciteMax === 'number'
                ? formData.capaciteMax
                : undefined,

            parentId:
              typeof formData.parentId === 'number'
                ? formData.parentId
                : undefined,
          };

          await stockService.createLocation(
            request
          );

          toast.success(
            'Emplacement créé avec succès'
          );
        }

        setShowForm(false);
        setEditingLocation(null);

        await loadLocations();
      } catch (error) {
        console.error(
          "Erreur lors de l'enregistrement:",
          error
        );

        toast.error(getApiErrorMessage(error, "Erreur lors de l'enregistrement de l'emplacement"));
      }
    },
    [
      editingLocation,
      selectedEntrepotId,
      loadLocations,
      toast,
    ]
  );

  // ============================================================
  // ANNULER
  // ============================================================

  const handleFormCancel =
    useCallback((): void => {
      setShowForm(false);
      setEditingLocation(null);
    }, []);

  // ============================================================
  // COLONNES
  // ==========
  const columns = useMemo(
    () => [
      {
        key: 'code',
        title: 'Code',
        width: '140px',
      },

      {
        key: 'nom',
        title: 'Nom',
        width: '220px',
      },

      {
        key: 'typeLocationLabel',
        title: 'Type',
        width: '180px',
      },

      {
        key: 'capaciteMax',
        title: 'Capacité',
        width: '120px',
        render: (
          value: number
        ) =>
          value !== null &&
          value !== undefined
            ? value
            : '-',
      },

      {
        key: 'parentNom',
        title: 'Parent',
        width: '180px',
        render: (
          value: string | null
        ) =>
          value || '-',
      },

      {
        key: 'actif',
        title: 'Statut',
        width: '100px',
        render: (
          value: boolean
        ) =>
          value
            ? 'Actif'
            : 'Inactif',
      },
    ],
    []
  );

  // ============================================================
  // RENDU
  // ============================================================

  return (
    <div className="grid grid-cols-12 gap-6">

      {!casaId && (
        <div className="col-span-12">
          <NoCasaWarning />
        </div>
      )}

      {/* TITRE */}
      <div className="col-span-12">

        <div className="intro-y flex items-center h-10">

          <h2 className="text-lg font-medium truncate mr-5">
            Emplacements de stock
          </h2>

          <button
            type="button"
            onClick={handleCreate}
            disabled={
              !selectedEntrepotId
            }
            className="button text-white bg-theme-1 shadow-md hover:bg-theme-2 ml-auto flex items-center disabled:opacity-50"
          >
            <Plus className="w-4 h-4 mr-2" />
            Nouvel emplacement
          </button>

        </div>

      </div>

      {/* SÉLECTION ENTREPÔT */}
      <div className="col-span-12">

        <div className="bg-white rounded-lg shadow p-5">

          <label
            htmlFor="entrepot-select"
            className="block text-sm font-medium text-gray-700 mb-2"
          >
            Entrepôt
          </label>

          <select
            id="entrepot-select"
            value={
              selectedEntrepotId ?? ''
            }
            onChange={(
              event: React.ChangeEvent<HTMLSelectElement>
            ) => {
              const value =
                event.target.value;

              setSelectedEntrepotId(
                value
                  ? Number(value)
                  : null
              );

              setShowForm(false);
              setEditingLocation(null);
            }}
            disabled={loadingEntrepots}
            className="input w-full"
          >

            <option value="">
              -- Sélectionner un entrepôt --
            </option>

            {entrepots.map(
              (entrepot) => (
                <option
                  key={entrepot.id}
                  value={entrepot.id}
                >
                  {entrepot.nomEntrepot}
                  {entrepot.codeEntrepot
                    ? ` (${entrepot.codeEntrepot})`
                    : ''}
                </option>
              )
            )}

          </select>

        </div>

      </div>

      {/* FORMULAIRE */}
      {showForm && (
        <div className="col-span-12">

          <Form
            title={
              editingLocation
                ? "Modifier l'emplacement"
                : 'Ajouter un emplacement'
            }
            fields={formFields}
            initialData={
              editingLocation
                ? {
                    nom: editingLocation.nom,
                    code: editingLocation.code,
                    typeLocation: editingLocation.typeLocation,
                    capaciteMax: editingLocation.capaciteMax,
                    description: editingLocation.description,
                  }
                : { typeLocation: 'ZONE' }
            }
            onSubmit={
              handleFormSubmit
            }
            onCancel={
              handleFormCancel
            }
            submitText={
              editingLocation
                ? 'Mettre à jour'
                : 'Ajouter'
            }
          />

        </div>
      )}

      {/* CONFIRMATION */}
      <ConfirmDialog
        isOpen={confirm.open}
        title="Supprimer l'emplacement"
        message={
          confirm.item
            ? `Êtes-vous sûr de vouloir supprimer "${confirm.item.nom}" ? Cette action est irréversible.`
            : ''
        }
        onConfirm={
          handleConfirmDelete
        }
        onCancel={() =>
          setConfirm({
            open: false,
            item: null,
          })
        }
      />

      {/* TABLEAU */}
      <div className="col-span-12">

        <Table
          data={locations}
          columns={columns}
          loading={loading}
          title={
            selectedEntrepotId
              ? 'Liste des emplacements'
              : 'Sélectionnez un entrepôt'
          }
          onEdit={
            handleEdit
          }
          onDelete={
            handleDelete
          }
          searchable={true}
          searchPlaceholder="Rechercher un emplacement..."
          emptyMessage={
            selectedEntrepotId
              ? 'Aucun emplacement trouvé'
              : 'Sélectionnez un entrepôt pour afficher ses emplacements'
          }
          pagination={true}
          pageSize={10}
        />

      </div>

    </div>
  );
};

export default LocationStock;
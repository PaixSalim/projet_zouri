import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';

import { Plus, Edit2, Trash2 } from 'lucide-react';

import { useCasa } from '../../../contexts/CasaContext.tsx';
import { useToast } from '../../../contexts/ToastContext.tsx';
import { useAuth } from '../../../contexts/AuthContext.tsx';

import NoCasaWarning from '../../../components/NoCasaWarning.tsx';
import ConfirmDialog from '../../../components/ConfirmDialog.tsx';

import Form from '../components/Form';
import Table from '../../../components/Table.tsx';

import stockService from '../services/stockService';

import type {
  EntrepotDTO,
  EntrepotCreateRequest,
  EntrepotUpdateRequest,
} from '../types/entrepot';

import type { FormField } from '../components/Form';

import { getApiErrorMessage } from '../../../utils/apiError';
const Entrepots: React.FC = () => {
  const { casaId } = useCasa();
  const toast = useToast();
  const { user } = useAuth();
  const sansEntreprise = user?.superAdmin === true && casaId == null;

  const [entrepots, setEntrepots] = useState<EntrepotDTO[]>([]);
  const [loading, setLoading] = useState<boolean>(false);

  const [showForm, setShowForm] =
    useState<boolean>(false);

  const [editingEntrepot, setEditingEntrepot] =
    useState<EntrepotDTO | null>(null);

  const [confirm, setConfirm] = useState<{
    open: boolean;
    item: EntrepotDTO | null;
  }>({
    open: false,
    item: null,
  });

  // ============================================================
  // CHARGEMENT
  // ============================================================

  const loadEntrepots = useCallback(async (): Promise<void> => {
    setLoading(true);

    try {
      const response =
        await stockService.getEntrepots(
          0,
          100,
          'nomEntrepot,asc'
        );

      setEntrepots(response.content ?? []);
    } catch (error) {
      console.error(
        'Erreur chargement entrepôts:',
        error
      );

      toast.error(getApiErrorMessage(error, 'Impossible de charger les entrepôts'));

      setEntrepots([]);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    // Superadmin sans entreprise choisie : le serveur refuserait la demande (409).
    if (sansEntreprise) {
      setEntrepots([]);
      return;
    }
    loadEntrepots();
  }, [loadEntrepots, casaId, sansEntreprise]);

  // ============================================================
  // FORMULAIRE
  // ============================================================

  const formFields: FormField[] = useMemo(
    () => [
      {
        name: 'codeEntrepot',
        label: 'Code entrepôt',
        type: 'text',
        required: false,
        placeholder: 'Ex: ENT-PRINCIPAL',
      },
      {
        name: 'nomEntrepot',
        label: "Nom de l'entrepôt",
        type: 'text',
        required: true,
        placeholder: 'Ex: Entrepôt principal',
        fullWidth: true,
      },
      {
        name: 'localisation',
        label: 'Localisation',
        type: 'text',
        required: false,
        placeholder: 'Ex: Zone industrielle',
        fullWidth: true,
      },
      {
        name: 'description',
        label: 'Description',
        type: 'textarea',
        required: false,
        placeholder: "Description de l'entrepôt",
        fullWidth: true,
      },
      {
        name: 'responsable',
        label: 'Responsable',
        type: 'text',
        required: false,
        placeholder: "Nom du responsable",
      },
      {
        name: 'telephone',
        label: 'Téléphone',
        type: 'text',
        required: false,
        placeholder: 'Ex: +226 70 00 00 00',
      },
    ],
    []
  );

  // ============================================================
  // CRÉATION
  // ============================================================

  const handleCreate = useCallback((): void => {
    if (!casaId) {
      toast.warning(
        'Sélectionnez une entreprise avant de créer un entrepôt'
      );
      return;
    }

    setEditingEntrepot(null);
    setShowForm(true);
  }, [casaId, toast]);

  // ============================================================
  // MODIFICATION
  // ============================================================

  const handleEdit = useCallback(
    (entrepot: EntrepotDTO): void => {
      setEditingEntrepot(entrepot);
      setShowForm(true);
    },
    []
  );

  // ============================================================
  // SUPPRESSION
  // ============================================================

  const handleDelete = useCallback(
    (entrepot: EntrepotDTO): void => {
      setConfirm({
        open: true,
        item: entrepot,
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
        await stockService.deleteEntrepot(
          confirm.item.id
        );

        toast.success(
          `Entrepôt "${confirm.item.nomEntrepot}" supprimé`
        );

        await loadEntrepots();
      } catch (error) {
        console.error(
          'Erreur suppression entrepôt:',
          error
        );

        toast.error(getApiErrorMessage(error, "Erreur lors de la suppression de l'entrepôt"));
      } finally {
        setConfirm({
          open: false,
          item: null,
        });
      }
    }, [confirm.item, loadEntrepots, toast]);

  // ============================================================
  // ENREGISTREMENT
  // ============================================================

  const handleFormSubmit = useCallback(
    async (
      formData: Record<string, unknown>
    ): Promise<void> => {
      try {
        if (editingEntrepot) {
          const request: EntrepotUpdateRequest = {
            codeEntrepot:
              typeof formData.codeEntrepot === 'string'
                ? formData.codeEntrepot
                : undefined,

            nomEntrepot:
              typeof formData.nomEntrepot === 'string'
                ? formData.nomEntrepot
                : undefined,

            localisation:
              typeof formData.localisation === 'string'
                ? formData.localisation
                : undefined,

            description:
              typeof formData.description === 'string'
                ? formData.description
                : undefined,

            responsable:
              typeof formData.responsable === 'string'
                ? formData.responsable
                : undefined,

            telephone:
              typeof formData.telephone === 'string'
                ? formData.telephone
                : undefined,

            actif: editingEntrepot.actif,
          };

          await stockService.updateEntrepot(
            editingEntrepot.id,
            request
          );

          toast.success(
            'Entrepôt mis à jour avec succès'
          );
        } else {
          const request: EntrepotCreateRequest = {
            codeEntrepot:
              typeof formData.codeEntrepot === 'string'
                ? formData.codeEntrepot
                : undefined,

            nomEntrepot:
              typeof formData.nomEntrepot === 'string'
                ? formData.nomEntrepot
                : '',

            localisation:
              typeof formData.localisation === 'string'
                ? formData.localisation
                : undefined,

            description:
              typeof formData.description === 'string'
                ? formData.description
                : undefined,

            responsable:
              typeof formData.responsable === 'string'
                ? formData.responsable
                : undefined,

            telephone:
              typeof formData.telephone === 'string'
                ? formData.telephone
                : undefined,
          };

          await stockService.createEntrepot(
            request
          );

          toast.success(
            'Entrepôt créé avec succès'
          );
        }

        setShowForm(false);
        setEditingEntrepot(null);

        await loadEntrepots();
      } catch (error) {
        console.error(
          "Erreur lors de l'enregistrement:",
          error
        );

        toast.error(getApiErrorMessage(error, "Erreur lors de l'enregistrement de l'entrepôt"));
      }
    },
    [
      editingEntrepot,
      loadEntrepots,
      toast,
    ]
  );

  // ============================================================
  // ANNULATION
  // ============================================================

  const handleFormCancel = useCallback((): void => {
    setShowForm(false);
    setEditingEntrepot(null);
  }, []);

  // ============================================================
  // TABLEAU
  // ============================================================

  const columns = useMemo(
    () => [
      {
        key: 'id',
        title: 'ID',
        width: '70px',
      },
      {
        key: 'codeEntrepot',
        title: 'Code',
        width: '150px',
      },
      {
        key: 'nomEntrepot',
        title: 'Nom',
        width: '220px',
      },
      {
        key: 'localisation',
        title: 'Localisation',
        width: '250px',
      },
      {
        key: 'responsable',
        title: 'Responsable',
        width: '180px',
      },
      {
        key: 'telephone',
        title: 'Téléphone',
        width: '150px',
      },
      {
        key: 'nombreLocations',
        title: 'Emplacements',
        width: '130px',
      },
      {
        key: 'actif',
        title: 'Statut',
        width: '100px',
        render: (value: boolean) =>
          value ? 'Actif' : 'Inactif',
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
            Gestion des Entrepôts
          </h2>

          <button
            type="button"
            onClick={handleCreate}
            className="button text-white bg-theme-1 shadow-md hover:bg-theme-2 ml-auto flex items-center"
          >
            <Plus className="w-4 h-4 mr-2" />
            Nouvel Entrepôt
          </button>

        </div>
      </div>

      {/* FORMULAIRE */}
      {showForm && (
        <div className="col-span-12">
          <Form
            title={
              editingEntrepot
                ? "Modifier l'entrepôt"
                : 'Ajouter un entrepôt'
            }
            fields={formFields}
            initialData={
              editingEntrepot
                ? {
                    codeEntrepot: editingEntrepot.codeEntrepot,
                    nomEntrepot: editingEntrepot.nomEntrepot,
                    localisation: editingEntrepot.localisation,
                    description: editingEntrepot.description,
                    responsable: editingEntrepot.responsable,
                    telephone: editingEntrepot.telephone,
                  }
                : {}
            }
            onSubmit={handleFormSubmit}
            onCancel={handleFormCancel}
            submitText={
              editingEntrepot
                ? 'Mettre à jour'
                : 'Ajouter'
            }
          />
        </div>
      )}

      {/* CONFIRMATION */}
      <ConfirmDialog
        isOpen={confirm.open}
        title="Supprimer l'entrepôt"
        message={
          confirm.item
            ? `Êtes-vous sûr de vouloir supprimer "${confirm.item.nomEntrepot}" ? Cette action est irréversible.`
            : ''
        }
        onConfirm={handleConfirmDelete}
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
          data={entrepots}
          columns={columns}
          loading={loading}
          title="Liste des entrepôts"
          onEdit={handleEdit}
          onDelete={handleDelete}
          searchable={true}
          searchPlaceholder="Rechercher un entrepôt..."
          emptyMessage="Aucun entrepôt trouvé"
          pagination={true}
          pageSize={10}
        />
      </div>

    </div>
  );
};

export default Entrepots;
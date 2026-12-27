import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import { useToast } from '../../../contexts/ToastContext.tsx';
import { useAuth } from '../../../contexts/AuthContext.tsx';
import { useCasa } from '../../../contexts/CasaContext.tsx';
import NoCasaWarning from '../../../components/NoCasaWarning.tsx';
import Table, { Column } from '../../../components/Table.tsx';
import Form from '../../../components/Form.tsx';
import ConfirmDialog from '../../../components/ConfirmDialog.tsx';
import InventaireSaisie from './InventaireSaisie.tsx';
import inventaireService from '../services/inventaireService';
import stockService from '../services/stockService';
import type { FormField } from '../../../components/Form';
import type { EntrepotDTO } from '../types/entrepot';
import type {
  InventaireCreateRequest,
  InventaireDTO,
} from '../types/inventaire';

import { getApiErrorMessage } from '../../../utils/apiError';
interface InventaireFormData {
  entrepotId: number;
  dateInventaire: string;
}

const Inventaires: React.FC = () => {
  const toast = useToast();
  const { casaId } = useCasa();
  const { user } = useAuth();
  const sansEntreprise = user?.superAdmin === true && casaId == null;

  const [inventaires, setInventaires] = useState<InventaireDTO[]>([]);
  const [entrepots, setEntrepots] = useState<EntrepotDTO[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingEntrepots, setLoadingEntrepots] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [comptage, setComptage] = useState<InventaireDTO | null>(null);
  const [confirm, setConfirm] = useState<{
    open: boolean;
    item: InventaireDTO | null;
  }>({ open: false, item: null });

  const loadInventaires = useCallback(async (): Promise<void> => {
    setLoading(true);
    try {
      const data = await inventaireService.findAll();
      setInventaires(data || []);
    } catch (error) {
      console.error('Erreur chargement inventaires:', error);
      toast.error(getApiErrorMessage(error, 'Impossible de charger les inventaires'));
      setInventaires([]);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  const loadEntrepots = useCallback(async (): Promise<void> => {
    setLoadingEntrepots(true);
    try {
      const data = await stockService.getEntrepots(0, 100);
      setEntrepots(data.content ?? []);
    } catch (error) {
      console.error('Erreur chargement entrepôts:', error);
      setEntrepots([]);
    } finally {
      setLoadingEntrepots(false);
    }
  }, []);

  useEffect(() => {
    // Superadmin sans entreprise choisie : le serveur refuserait la demande (409).
    if (sansEntreprise) {
      setInventaires([]);
      setEntrepots([]);
      return;
    }
    loadInventaires();
    loadEntrepots();
  }, [loadInventaires, loadEntrepots, casaId, sansEntreprise]);

  const handleCreate = useCallback((): void => {
    setShowForm(true);
  }, []);

  // Démarre l'inventaire si besoin, puis ouvre la saisie des quantités comptées.
  const handleCompter = useCallback(
    async (inventaire: InventaireDTO): Promise<void> => {
      try {
        if (inventaire.statut === 'BROUILLON') {
          await inventaireService.demarrer(inventaire.id);
          await loadInventaires();
        }
        setComptage(await inventaireService.findById(inventaire.id));
      } catch (error) {
        toast.error(getApiErrorMessage(error, "Impossible d'ouvrir l'inventaire"));
      }
    },
    [loadInventaires, toast]
  );

  const handleAnnuler = useCallback(
    async (inventaire: InventaireDTO): Promise<void> => {
      try {
        await inventaireService.annuler(inventaire.id);
        toast.success('Inventaire annulé');
        setComptage(null);
        await loadInventaires();
      } catch (error) {
        toast.error(getApiErrorMessage(error, "Erreur lors de l'annulation"));
      }
    },
    [loadInventaires, toast]
  );

  const handleDelete = useCallback((inventaire: InventaireDTO): void => {
    setConfirm({ open: true, item: inventaire });
  }, []);

  const handleConfirmDelete = useCallback(async (): Promise<void> => {
    if (!confirm.item?.id) {
      return;
    }
    try {
      await inventaireService.delete(confirm.item.id);
      toast.success('Inventaire supprimé');
      await loadInventaires();
    } catch (error) {
      console.error('Erreur suppression inventaire:', error);
      toast.error(getApiErrorMessage(error, 'Erreur lors de la suppression'));
    } finally {
      setConfirm({ open: false, item: null });
    }
  }, [confirm.item, loadInventaires, toast]);

  const handleFormSubmit = useCallback(
    async (data: Record<string, unknown>): Promise<void> => {
      const entrepotId = Number(data.entrepotId ?? 0);

      if (!entrepotId) {
        toast.error('Sélectionnez un entrepôt');
        return;
      }

      try {
        setSubmitting(true);
        // La date est posée par le backend ; les lignes sont générées
        // à partir du stock de l'entrepôt.
        const request: InventaireCreateRequest = { entrepotId };
        await inventaireService.create(request);
        toast.success('Inventaire créé');

        setShowForm(false);
        await loadInventaires();
      } catch (error) {
        console.error('Erreur création inventaire:', error);
        toast.error(getApiErrorMessage(error, 'Erreur lors de la création'));
      } finally {
        setSubmitting(false);
      }
    },
    [loadInventaires, toast]
  );

  const handleFormCancel = useCallback((): void => {
    setShowForm(false);
  }, []);

  const formFields: FormField[] = useMemo(
    () => [
      {
        name: 'entrepotId',
        label: 'Entrepôt',
        type: 'custom',
        required: true,
        render: (props: { value: unknown; onChange: (value: unknown) => void }) => (
          <select
            value={typeof props.value === 'number' ? props.value : 0}
            disabled={loadingEntrepots}
            onChange={(e) =>
              props.onChange(e.target.value ? Number(e.target.value) : 0)
            }
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-theme-1 focus:border-theme-1"
          >
            <option value={0}>
              {loadingEntrepots
                ? 'Chargement...'
                : entrepots.length === 0
                  ? 'Aucun entrepôt disponible'
                  : '-- Sélectionner un entrepôt --'}
            </option>
            {entrepots.map((e) => (
              <option key={e.id} value={e.id}>
                {e.nomEntrepot}
              </option>
            ))}
          </select>
        ),
      },
    ],
    [entrepots, loadingEntrepots]
  );

  const columns: Column<InventaireDTO>[] = useMemo(
    () => [
      { key: 'reference', title: 'Référence', width: '160px', render: (v: unknown) => String(v ?? '-') },
      {
        key: 'dateInventaire',
        title: 'Date',
        width: '180px',
        type: 'datetime',
      },
      {
        key: 'entrepot',
        title: 'Entrepôt',
        width: '250px',
        render: (_: unknown, item: InventaireDTO) =>
          item.entrepotNom ?? '-',
      },
      {
        key: 'lignes',
        title: 'Lignes',
        width: '120px',
        render: (_: unknown, item: InventaireDTO) => item.nombreLignes ?? item.lignes?.length ?? 0,
      },
      {
        key: 'statut',
        title: 'Statut',
        width: '120px',
        render: (_: unknown, item: InventaireDTO) => item.statutLabel ?? item.statut ?? '-',
      },
    ],
    []
  );

  return (
    <div className="grid grid-cols-12 gap-6">
      {sansEntreprise && (
        <div className="col-span-12">
          <NoCasaWarning />
        </div>
      )}
      <div className="col-span-12">
        <div className="intro-y flex items-center h-10">
          <h2 className="text-lg font-medium truncate mr-5">Inventaires</h2>
          <button
            type="button"
            onClick={handleCreate}
            className="button text-white bg-theme-1 shadow-md hover:bg-theme-2 ml-auto inline-flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Nouvel inventaire</span>
          </button>
        </div>
      </div>

      {showForm && (
        <div className="col-span-12">
          <Form
            title="Ajouter un inventaire"
            fields={formFields}
            initialData={{ entrepotId: 0 }}
            onSubmit={handleFormSubmit}
            onCancel={handleFormCancel}
            submitText="Créer"
            loading={submitting}
          />
        </div>
      )}

      <ConfirmDialog
        isOpen={confirm.open}
        title="Supprimer l'inventaire"
        message={`Êtes-vous sûr de vouloir supprimer cet inventaire ? Cette action est irréversible.`}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirm({ open: false, item: null })}
      />

      {comptage && (
        <div className="col-span-12">
          <InventaireSaisie
            key={comptage.id}
            inventaire={comptage}
            onClose={() => setComptage(null)}
            onChange={loadInventaires}
          />
        </div>
      )}

      <div className="col-span-12">
        <Table
          data={inventaires}
          columns={columns}
          loading={loading}
          title="Liste des inventaires"
          // Supprimable tant qu'il n'a pas été démarré (ou s'il est annulé)
          onDelete={handleDelete}
          canDelete={(i) => i.statut === 'BROUILLON' || i.statut === 'ANNULE'}
          customActions={(i) =>
            i.statut === 'BROUILLON' || i.statut === 'EN_COURS' ? (
              <>
                <button
                  type="button"
                  onClick={() => handleCompter(i)}
                  className="text-xs text-theme-1 hover:text-theme-2 mr-2"
                >
                  {i.statut === 'BROUILLON' ? 'Démarrer' : 'Compter'}
                </button>
                {i.statut === 'EN_COURS' && (
                  <button
                    type="button"
                    onClick={() => handleAnnuler(i)}
                    className="text-xs text-red-600 mr-2"
                  >
                    Annuler
                  </button>
                )}
              </>
            ) : null
          }
          searchable={true}
          searchPlaceholder="Rechercher par entrepôt..."
          emptyMessage="Aucun inventaire trouvé"
          pagination={true}
          pageSize={15}
        />
      </div>
    </div>
  );
};

export default Inventaires;
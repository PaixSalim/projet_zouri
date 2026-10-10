import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus, Undo2 } from 'lucide-react';
import { useToast } from '../../../contexts/ToastContext.tsx';
import Table, { Column } from '../../../components/Table.tsx';
import Form from '../../../components/Form.tsx';
import ConfirmDialog from '../../../components/ConfirmDialog.tsx';
import paiementService from '../services/paiementService';
import venteService from '../../ventes/services/venteService';
import {
  MODE_PAIEMENT_LABELS,
  MODE_PAIEMENT_OPTIONS,
  type ModePaiementType,
  type PaiementCreateRequest,
  type PaiementDTO,
} from '../types/finance';
import type { VenteDTO } from '../../ventes/types/vente';
import type { FormField } from '../../../components/Form';

interface PaiementFormData {
  id?: number;
  venteId: number;
  montant: string;
  datePaiement: string;
  modePaiement: ModePaiementType;
}

const usdCurrency = (value: unknown): string =>
  new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'XOF',
  }).format(Number(value) || 0);

const Paiements: React.FC = () => {
  const toast = useToast();

  const [paiements, setPaiements] = useState<PaiementDTO[]>([]);
  const [ventes, setVentes] = useState<VenteDTO[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingVentes, setLoadingVentes] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<PaiementFormData | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirm, setConfirm] = useState<{
    open: boolean;
    item: PaiementDTO | null;
  }>({ open: false, item: null });
  const [annulerConfirm, setAnnulerConfirm] = useState<{
    open: boolean;
    item: PaiementDTO | null;
  }>({ open: false, item: null });

  const loadPaiements = useCallback(async (): Promise<void> => {
    setLoading(true);
    try {
      const data = await paiementService.findAll();
      setPaiements(data || []);
    } catch (error) {
      console.error('Erreur chargement paiements:', error);
      toast.error('Impossible de charger les paiements');
      setPaiements([]);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  const loadVentes = useCallback(async (): Promise<void> => {
    setLoadingVentes(true);
    try {
      const data = await venteService.findAll();
      setVentes(data || []);
    } catch (error) {
      console.error('Erreur chargement ventes:', error);
      setVentes([]);
    } finally {
      setLoadingVentes(false);
    }
  }, []);

  useEffect(() => {
    loadPaiements();
    loadVentes();
  }, [loadPaiements, loadVentes]);

  const handleCreate = useCallback((): void => {
    setEditing(null);
    setShowForm(true);
  }, []);

  const handleEdit = useCallback((paiement: PaiementDTO): void => {
    setEditing({
      id: paiement.id,
      venteId: paiement.vente?.id ?? 0,
      montant:
        paiement.montant !== undefined && paiement.montant !== null
          ? String(paiement.montant)
          : '',
      datePaiement: paiement.datePaiement ?? '',
      modePaiement: paiement.modePaiement ?? 'ESPECES',
    });
    setShowForm(true);
  }, []);

  const handleDelete = useCallback((paiement: PaiementDTO): void => {
    setConfirm({ open: true, item: paiement });
  }, []);

  const handleConfirmDelete = useCallback(async (): Promise<void> => {
    if (!confirm.item?.id) {
      return;
    }
    try {
      await paiementService.delete(confirm.item.id);
      toast.success('Paiement supprimé');
      await loadPaiements();
    } catch (error) {
      console.error('Erreur suppression paiement:', error);
      toast.error('Erreur lors de la suppression');
    } finally {
      setConfirm({ open: false, item: null });
    }
  }, [confirm.item, loadPaiements, toast]);

  const handleAnnuler = useCallback((paiement: PaiementDTO): void => {
    setAnnulerConfirm({ open: true, item: paiement });
  }, []);

  const handleConfirmAnnuler = useCallback(async (): Promise<void> => {
    if (!annulerConfirm.item?.id) {
      return;
    }
    try {
      await paiementService.annuler(annulerConfirm.item.id);
      toast.success('Paiement annulé (écriture de trésorerie inversée)');
      await loadPaiements();
    } catch (error) {
      console.error('Erreur annulation paiement:', error);
      toast.error('Erreur lors de l’annulation');
    } finally {
      setAnnulerConfirm({ open: false, item: null });
    }
  }, [annulerConfirm.item, loadPaiements, toast]);

  const handleFormSubmit = useCallback(
    async (data: Record<string, unknown>): Promise<void> => {
      const montant = Number(data.montant ?? 0);
      const datePaiement =
        typeof data.datePaiement === 'string' && data.datePaiement
          ? `${data.datePaiement}:00`
          : new Date().toISOString().slice(0, 19);
      const modePaiement =
        (data.modePaiement as ModePaiementType) || editing?.modePaiement || 'ESPECES';

      try {
        setSubmitting(true);
        if (editing?.id) {
          await paiementService.update(editing.id, {
            datePaiement,
            montant,
            modePaiement,
          });
          toast.success('Paiement mis à jour');
        } else {
          const venteId = Number(data.venteId ?? 0);
          if (!venteId) {
            toast.error('Sélectionnez une vente');
            return;
          }
          const request: PaiementCreateRequest = {
            vente: { id: venteId },
            datePaiement,
            montant,
            modePaiement,
          };
          await paiementService.create(request);
          toast.success('Paiement enregistré (trésorerie mise à jour)');
        }
        setShowForm(false);
        setEditing(null);
        await loadPaiements();
      } catch (error) {
        console.error('Erreur enregistrement paiement:', error);
        toast.error('Erreur lors de l’enregistrement');
      } finally {
        setSubmitting(false);
      }
    },
    [editing, loadPaiements, toast]
  );

  const handleFormCancel = useCallback((): void => {
    setShowForm(false);
    setEditing(null);
  }, []);

  const formFields: FormField[] = useMemo(
    () => [
      {
        name: 'venteId',
        label: 'Vente',
        type: 'custom',
        required: true,
        render: (props: { value: unknown; onChange: (value: unknown) => void }) => (
          <select
            value={typeof props.value === 'number' ? props.value : 0}
            disabled={loadingVentes || !!editing?.id}
            onChange={(e) =>
              props.onChange(e.target.value ? Number(e.target.value) : 0)
            }
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-theme-1 focus:border-theme-1"
          >
            <option value={0}>
              {loadingVentes
                ? 'Chargement...'
                : ventes.length === 0
                  ? 'Aucune vente disponible'
                  : '-- Sélectionner une vente --'}
            </option>
            {ventes.map((v) => (
              <option key={v.id} value={v.id}>
                {v.codeVente} — {v.client?.nomClient ?? ''}
              </option>
            ))}
          </select>
        ),
      },
      {
        name: 'montant',
        label: 'Montant',
        type: 'number',
        required: false,
        placeholder: '0',
      },
      {
        name: 'modePaiement',
        label: 'Mode de paiement',
        type: 'select',
        required: false,
        options: MODE_PAIEMENT_OPTIONS.map((opt) => ({
          value: opt.value,
          label: opt.label,
        })),
      },
      {
        name: 'datePaiement',
        label: 'Date de paiement',
        type: 'custom',
        required: false,
        render: (props: { value: unknown; onChange: (value: unknown) => void }) => (
          <input
            type="datetime-local"
            value={typeof props.value === 'string' ? props.value.slice(0, 16) : ''}
            onChange={(e) => props.onChange(e.target.value)}
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-theme-1 focus:border-theme-1"
          />
        ),
      },
    ],
    [editing?.id, loadingVentes, ventes]
  );

  const columns: Column<PaiementDTO>[] = useMemo(
    () => [
      { key: 'id', title: 'ID', width: '60px' },
      {
        key: 'datePaiement',
        title: 'Date',
        width: '160px',
        type: 'datetime',
      },
      {
        key: 'vente',
        title: 'Vente',
        width: '190px',
        render: (_: unknown, item: PaiementDTO) =>
          item.vente?.codeVente ?? '-',
      },
      {
        key: 'modePaiement',
        title: 'Mode',
        width: '170px',
        render: (value: unknown) => {
          const mode = value as ModePaiementType;
          return MODE_PAIEMENT_LABELS[mode] ?? String(value ?? '-');
        },
      },
      {
        key: 'montant',
        title: 'Montant',
        width: '140px',
        render: (value: unknown) => usdCurrency(value),
      },
    ],
    []
  );

  return (
    <div className="grid grid-cols-12 gap-6">
      <div className="col-span-12">
        <div className="intro-y flex items-center h-10">
          <h2 className="text-lg font-medium truncate mr-5">Paiements</h2>
          <button
            type="button"
            onClick={handleCreate}
            className="button text-white bg-theme-1 shadow-md hover:bg-theme-2 ml-auto inline-flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Nouveau paiement</span>
          </button>
        </div>
      </div>

      {showForm && (
        <div className="col-span-12">
          <Form
            title={editing ? 'Modifier le paiement' : 'Enregistrer un paiement'}
            fields={formFields}
            initialData={
              (editing || { venteId: 0, montant: '', modePaiement: 'ESPECES', datePaiement: '' }) as Record<string, unknown>
            }
            onSubmit={handleFormSubmit}
            onCancel={handleFormCancel}
            submitText={editing ? 'Mettre à jour' : 'Enregistrer'}
            loading={submitting}
          />
        </div>
      )}

      <ConfirmDialog
        isOpen={confirm.open}
        title="Supprimer le paiement"
        message="Êtes-vous sûr de vouloir supprimer ce paiement ? Cette action est irréversible."
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirm({ open: false, item: null })}
      />

      <ConfirmDialog
        isOpen={annulerConfirm.open}
        title="Annuler le paiement"
        message="L'annulation crée une écriture inverse dans le journal de trésorerie et supprime le paiement. Continuer ?"
        onConfirm={handleConfirmAnnuler}
        onCancel={() => setAnnulerConfirm({ open: false, item: null })}
      />

      <div className="col-span-12">
        <Table
          data={paiements}
          columns={columns}
          loading={loading}
          title="Liste des paiements"
          onEdit={handleEdit}
          onDelete={handleDelete}
          customActions={(item) => (
            <button
              type="button"
              onClick={() => handleAnnuler(item)}
              className="inline-flex items-center gap-1 text-xs text-red-600 hover:text-red-500 mr-2"
              title="Annuler le paiement"
            >
              <Undo2 className="w-4 h-4" />
              Annuler
            </button>
          )}
          searchable={true}
          searchPlaceholder="Rechercher un paiement..."
          emptyMessage="Aucun paiement trouvé"
          pagination={true}
          pageSize={15}
        />
      </div>
    </div>
  );
};

export default Paiements;
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus, Undo2 } from 'lucide-react';
import { useToast } from '../../../contexts/ToastContext.tsx';
import Table, { Column } from '../../../components/Table.tsx';
import Form from '../../../components/Form.tsx';
import ConfirmDialog from '../../../components/ConfirmDialog.tsx';
import paiementService from '../services/paiementService';
import factureService from '../../ventes/services/factureService';
import {
  MODE_PAIEMENT_LABELS,
  MODE_PAIEMENT_OPTIONS,
  type ModePaiementType,
  type PaiementCreateRequest,
  type PaiementDTO,
} from '../types/finance';
import type { FactureDTO } from '../../ventes/types/vente';

// États dans lesquels une facture peut encore recevoir un paiement.
const ETATS_PAYABLES = ['EMISE', 'PARTIELLEMENT_PAYEE', 'EN_RETARD'];
import type { FormField } from '../../../components/Form';

import { getApiErrorMessage } from '../../../utils/apiError';
interface PaiementFormData {
  id?: number;
  factureId: number;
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
  const [factures, setFactures] = useState<FactureDTO[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingFactures, setLoadingFactures] = useState(false);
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
      toast.error(getApiErrorMessage(error, 'Impossible de charger les paiements'));
      setPaiements([]);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  const loadFactures = useCallback(async (): Promise<void> => {
    setLoadingFactures(true);
    try {
      const data = await factureService.findAll();
      setFactures((data || []).filter((f) => ETATS_PAYABLES.includes(f.etat ?? '')));
    } catch (error) {
      console.error('Erreur chargement factures:', error);
      setFactures([]);
    } finally {
      setLoadingFactures(false);
    }
  }, []);

  useEffect(() => {
    loadPaiements();
    loadFactures();
  }, [loadPaiements, loadFactures]);

  const handleCreate = useCallback((): void => {
    setEditing(null);
    setShowForm(true);
  }, []);

  const handleEdit = useCallback((paiement: PaiementDTO): void => {
    setEditing({
      id: paiement.id,
      factureId: paiement.factureId ?? 0,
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
      toast.error(getApiErrorMessage(error, 'Erreur lors de la suppression'));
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
      toast.error(getApiErrorMessage(error, 'Erreur lors de l’annulation'));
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
            factureId: editing.factureId,
            montant,
            modePaiement,
          });
          toast.success('Paiement mis à jour');
        } else {
          const factureId = Number(data.factureId ?? 0);
          if (!factureId) {
            toast.error('Sélectionnez une facture');
            return;
          }
          const facture = factures.find((f) => f.id === factureId);
          // Montant vide : on règle le total de la facture.
          const aPayer = montant > 0 ? montant : Number(facture?.montantTTC ?? 0);
          const request: PaiementCreateRequest = {
            factureId,
            montant: aPayer,
            modePaiement,
          };
          await paiementService.create(request);
          await loadFactures();
          toast.success('Paiement enregistré (trésorerie mise à jour)');
        }
        setShowForm(false);
        setEditing(null);
        await loadPaiements();
      } catch (error) {
        console.error('Erreur enregistrement paiement:', error);
        toast.error(getApiErrorMessage(error, 'Erreur lors de l’enregistrement'));
      } finally {
        setSubmitting(false);
      }
    },
    [editing, factures, loadFactures, loadPaiements, toast]
  );

  const handleFormCancel = useCallback((): void => {
    setShowForm(false);
    setEditing(null);
  }, []);

  const formFields: FormField[] = useMemo(
    () => [
      {
        name: 'factureId',
        label: 'Facture à régler',
        type: 'custom',
        required: true,
        render: (props: { value: unknown; onChange: (value: unknown) => void }) => (
          <select
            value={typeof props.value === 'number' ? props.value : 0}
            disabled={loadingFactures || !!editing?.id}
            onChange={(e) =>
              props.onChange(e.target.value ? Number(e.target.value) : 0)
            }
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-theme-1 focus:border-theme-1"
          >
            <option value={0}>
              {loadingFactures
                ? 'Chargement...'
                : factures.length === 0
                  ? 'Aucune facture émise à régler'
                  : '-- Sélectionner une facture --'}
            </option>
            {factures.map((f) => (
              <option key={f.id} value={f.id}>
                {f.numFacture} — {usdCurrency(f.montantTTC)}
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
    [editing?.id, loadingFactures, factures]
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
        key: 'numFacture',
        title: 'Facture',
        width: '190px',
        render: (_: unknown, item: PaiementDTO) =>
          item.numFacture ?? item.vente?.codeVente ?? '-',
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
              (editing || { factureId: 0, montant: '', modePaiement: 'ESPECES', datePaiement: '' }) as Record<string, unknown>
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
          // Un paiement validé a déjà réglé la facture : seul un paiement
          // en attente se modifie, se supprime ou s'annule.
          onEdit={handleEdit}
          canEdit={(p) => p.statut === 'EN_ATTENTE'}
          onDelete={handleDelete}
          canDelete={(p) => p.statut === 'EN_ATTENTE'}
          customActions={(item) => item.statut !== 'EN_ATTENTE' ? null : (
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
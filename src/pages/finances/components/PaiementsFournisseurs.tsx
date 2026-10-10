import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus, Undo2 } from 'lucide-react';
import { useToast } from '../../../contexts/ToastContext.tsx';
import Table, { Column } from '../../../components/Table.tsx';
import Form from '../../../components/Form.tsx';
import ConfirmDialog from '../../../components/ConfirmDialog.tsx';
import paiementFournisseurService from '../services/paiementFournisseurService';
import factureFournisseurService from '../../achats/services/factureFournisseurService';
import {
  MODE_PAIEMENT_LABELS,
  MODE_PAIEMENT_OPTIONS,
  type ModePaiementType,
  type PaiementFournisseurCreateRequest,
  type PaiementFournisseurDTO,
} from '../types/finance';
import type { FactureFournisseurDTO } from '../../achats/types/achat';
import type { FormField } from '../../../components/Form';

interface PaiementFournisseurFormData {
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

const PaiementsFournisseurs: React.FC = () => {
  const toast = useToast();

  const [paiements, setPaiements] = useState<PaiementFournisseurDTO[]>([]);
  const [factures, setFactures] = useState<FactureFournisseurDTO[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingFactures, setLoadingFactures] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<PaiementFournisseurFormData | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirm, setConfirm] = useState<{
    open: boolean;
    item: PaiementFournisseurDTO | null;
  }>({ open: false, item: null });
  const [annulerConfirm, setAnnulerConfirm] = useState<{
    open: boolean;
    item: PaiementFournisseurDTO | null;
  }>({ open: false, item: null });

  const loadPaiements = useCallback(async (): Promise<void> => {
    setLoading(true);
    try {
      const data = await paiementFournisseurService.findAll();
      setPaiements(data || []);
    } catch (error) {
      console.error('Erreur chargement paiements fournisseurs:', error);
      toast.error('Impossible de charger les paiements fournisseurs');
      setPaiements([]);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  const loadFactures = useCallback(async (): Promise<void> => {
    setLoadingFactures(true);
    try {
      const data = await factureFournisseurService.findAll();
      setFactures(data || []);
    } catch (error) {
      console.error('Erreur chargement factures fournisseurs:', error);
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

  const handleEdit = useCallback(
    (paiement: PaiementFournisseurDTO): void => {
      setEditing({
        id: paiement.id,
        factureId: paiement.factureFournisseur?.id ?? 0,
        montant:
          paiement.montant !== undefined && paiement.montant !== null
            ? String(paiement.montant)
            : '',
        datePaiement: paiement.datePaiement ?? '',
        modePaiement: paiement.modePaiement ?? 'ESPECES',
      });
      setShowForm(true);
    },
    []
  );

  const handleDelete = useCallback((paiement: PaiementFournisseurDTO): void => {
    setConfirm({ open: true, item: paiement });
  }, []);

  const handleConfirmDelete = useCallback(async (): Promise<void> => {
    if (!confirm.item?.id) {
      return;
    }
    try {
      await paiementFournisseurService.delete(confirm.item.id);
      toast.success('Paiement fournisseur supprimé');
      await loadPaiements();
    } catch (error) {
      console.error('Erreur suppression paiement fournisseur:', error);
      toast.error('Erreur lors de la suppression');
    } finally {
      setConfirm({ open: false, item: null });
    }
  }, [confirm.item, loadPaiements, toast]);

  const handleAnnuler = useCallback(
    (paiement: PaiementFournisseurDTO): void => {
      setAnnulerConfirm({ open: true, item: paiement });
    },
    []
  );

  const handleConfirmAnnuler = useCallback(async (): Promise<void> => {
    if (!annulerConfirm.item?.id) {
      return;
    }
    try {
      await paiementFournisseurService.annuler(annulerConfirm.item.id);
      toast.success('Paiement annulé (écriture de trésorerie inversée)');
      await loadPaiements();
    } catch (error) {
      console.error('Erreur annulation paiement fournisseur:', error);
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
        (data.modePaiement as ModePaiementType) ||
        editing?.modePaiement ||
        'ESPECES';

      try {
        setSubmitting(true);
        if (editing?.id) {
          await paiementFournisseurService.update(editing.id, {
            datePaiement,
            montant,
            modePaiement,
          });
          toast.success('Paiement fournisseur mis à jour');
        } else {
          const factureId = Number(data.factureId ?? 0);
          if (!factureId) {
            toast.error('Sélectionnez une facture fournisseur');
            return;
          }
          const request: PaiementFournisseurCreateRequest = {
            factureFournisseur: { id: factureId },
            datePaiement,
            montant,
            modePaiement,
          };
          await paiementFournisseurService.create(request);
          toast.success('Paiement enregistré (trésorerie mise à jour)');
        }
        setShowForm(false);
        setEditing(null);
        await loadPaiements();
      } catch (error) {
        console.error('Erreur enregistrement paiement fournisseur:', error);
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
        name: 'factureId',
        label: 'Facture fournisseur',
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
                  ? 'Aucune facture fournisseur'
                  : '-- Sélectionner une facture --'}
            </option>
            {factures.map((f) => (
              <option key={f.id} value={f.id}>
                {f.numeroFacture ?? `#${f.id}`}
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
    [editing?.id, factures, loadingFactures]
  );

  const columns: Column<PaiementFournisseurDTO>[] = useMemo(
    () => [
      { key: 'id', title: 'ID', width: '60px' },
      {
        key: 'datePaiement',
        title: 'Date',
        width: '160px',
        type: 'datetime',
      },
      {
        key: 'factureFournisseur',
        title: 'Facture',
        width: '190px',
        render: (_: unknown, item: PaiementFournisseurDTO) =>
          item.factureFournisseur?.numFacture ?? '-',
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
          <h2 className="text-lg font-medium truncate mr-5">
            Paiements fournisseurs
          </h2>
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
            title={
              editing
                ? 'Modifier le paiement fournisseur'
                : 'Enregistrer un paiement fournisseur'
            }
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
        title="Supprimer le paiement fournisseur"
        message="Êtes-vous sûr de vouloir supprimer ce paiement ? Cette action est irréversible."
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirm({ open: false, item: null })}
      />

      <ConfirmDialog
        isOpen={annulerConfirm.open}
        title="Annuler le paiement fournisseur"
        message="L'annulation crée une écriture inverse dans le journal de trésorerie et supprime le paiement. Continuer ?"
        onConfirm={handleConfirmAnnuler}
        onCancel={() => setAnnulerConfirm({ open: false, item: null })}
      />

      <div className="col-span-12">
        <Table
          data={paiements}
          columns={columns}
          loading={loading}
          title="Liste des paiements fournisseurs"
          onEdit={handleEdit}
          onDelete={handleDelete}
          customActions={(item) => (
            <button
              type="button"
              onClick={() => handleAnnuler(item)}
              className="inline-flex items-center gap-1 text-xs text-red-600 hover:text-red-500 mr-2"
              title="Annuler le paiement fournisseur"
            >
              <Undo2 className="w-4 h-4" />
              Annuler
            </button>
          )}
          searchable={true}
          searchPlaceholder="Rechercher un paiement fournisseur..."
          emptyMessage="Aucun paiement fournisseur trouvé"
          pagination={true}
          pageSize={15}
        />
      </div>
    </div>
  );
};

export default PaiementsFournisseurs;
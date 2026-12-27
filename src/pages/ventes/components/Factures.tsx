import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import { useToast } from '../../../contexts/ToastContext.tsx';
import Table, { Column } from '../../../components/Table.tsx';
import Form from '../../../components/Form.tsx';
import ConfirmDialog from '../../../components/ConfirmDialog.tsx';
import factureService from '../services/factureService';
import venteService from '../services/venteService';
import {
  ETAT_FACTURE_LABELS,
  ETAT_FACTURE_MANUELS,
  ETAT_FACTURE_OPTIONS,
  type EtatFactureType,
  type FactureCreateRequest,
  type FactureDTO,
  type VenteDTO,
} from '../types/vente';
import type { FormField } from '../../../components/Form';

import { getApiErrorMessage } from '../../../utils/apiError';
interface FactureFormData {
  id?: number;
  venteId: number;
  dateEcheance: string;
  montantTTC: string;
}

const usdCurrency = (value: unknown): string =>
  new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'XOF',
  }).format(Number(value) || 0);

const Factures: React.FC = () => {
  const toast = useToast();

  const [factures, setFactures] = useState<FactureDTO[]>([]);
  const [ventes, setVentes] = useState<VenteDTO[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingVentes, setLoadingVentes] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<FactureFormData | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [changingStatutId, setChangingStatutId] = useState<number | null>(null);
  const [confirm, setConfirm] = useState<{
    open: boolean;
    item: FactureDTO | null;
  }>({ open: false, item: null });

  const loadFactures = useCallback(async (): Promise<void> => {
    setLoading(true);
    try {
      const data = await factureService.findAll();
      setFactures(data || []);
    } catch (error) {
      console.error('Erreur chargement factures:', error);
      toast.error(getApiErrorMessage(error, 'Impossible de charger les factures'));
      setFactures([]);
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
    loadFactures();
    loadVentes();
  }, [loadFactures, loadVentes]);

  const facturableVentes = useMemo(() => {
    const facturees = new Set(
      (factures || [])
        .map((f) => f.vente?.id)
        .filter((id): id is number => typeof id === 'number')
    );
    return (ventes || []).filter(
      (v) =>
        v.id !== undefined &&
        !facturees.has(v.id) &&
        v.statutVente !== 'ANNULEE'
    );
  }, [factures, ventes]);

  const handleCreate = useCallback((): void => {
    setEditing(null);
    setShowForm(true);
  }, []);

  const handleEdit = useCallback((facture: FactureDTO): void => {
    if (facture.etat !== 'BROUILLON') {
      toast.error('Seules les factures brouillon peuvent être modifiées');
      return;
    }
    setEditing({
      id: facture.id,
      venteId: facture.vente?.id ?? 0,
      dateEcheance: '',
      montantTTC: facture.montantTTC != null ? String(facture.montantTTC) : '',
    });
    setShowForm(true);
  }, [toast]);

  const handleDelete = useCallback((facture: FactureDTO): void => {
    setConfirm({ open: true, item: facture });
  }, []);

  const handleConfirmDelete = useCallback(async (): Promise<void> => {
    if (!confirm.item?.id) {
      return;
    }
    try {
      await factureService.delete(confirm.item.id);
      toast.success('Facture supprimée');
      await loadFactures();
    } catch (error) {
      console.error('Erreur suppression facture:', error);
      toast.error(getApiErrorMessage(error, 'Erreur lors de la suppression'));
    } finally {
      setConfirm({ open: false, item: null });
    }
  }, [confirm.item, loadFactures, toast]);

  const handleChangeEtat = useCallback(
    async (facture: FactureDTO, nouveauEtat: EtatFactureType): Promise<void> => {
      if (!facture.id || nouveauEtat === facture.etat) {
        return;
      }
      setChangingStatutId(facture.id);
      try {
        await factureService.updateEtat(facture.id, nouveauEtat);
        toast.success('État de la facture mis à jour');
        await loadFactures();
      } catch (error) {
        console.error('Erreur changement d’état:', error);
        toast.error(getApiErrorMessage(error, 'Erreur lors du changement d’état'));
      } finally {
        setChangingStatutId(null);
      }
    },
    [loadFactures, toast]
  );

  const handleFormSubmit = useCallback(
    async (data: Record<string, unknown>): Promise<void> => {
      const montantBrut = data.montantTTC;
      const montantTTC =
        montantBrut === '' || montantBrut == null ? undefined : Number(montantBrut);
      const dateEcheance =
        typeof data.dateEcheance === 'string' && data.dateEcheance
          ? data.dateEcheance
          : undefined;

      try {
        setSubmitting(true);
        if (editing?.id) {
          await factureService.update(editing.id, {
            dateEcheance,
            montantTTC,
          });
          toast.success('Facture mise à jour');
        } else {
          const venteId = Number(data.venteId ?? 0);
          if (!venteId) {
            toast.error('Sélectionnez une vente à facturer');
            return;
          }
          const request: FactureCreateRequest = {
            venteId,
            dateEcheance,
            montantTTC,
          };
          await factureService.create(request);
          toast.success('Facture créée');
        }
        setShowForm(false);
        setEditing(null);
        await loadFactures();
      } catch (error) {
        console.error('Erreur enregistrement facture:', error);
        toast.error(getApiErrorMessage(error, 'Erreur lors de l’enregistrement'));
      } finally {
        setSubmitting(false);
      }
    },
    [editing, loadFactures, toast]
  );

  const handleFormCancel = useCallback((): void => {
    setShowForm(false);
    setEditing(null);
  }, []);

  const formFields: FormField[] = useMemo(
    () => [
      {
        name: 'venteId',
        label: 'Vente à facturer',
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
                : facturableVentes.length === 0
                  ? 'Aucune vente à facturer'
                  : '-- Sélectionner une vente --'}
            </option>
            {facturableVentes.map((v) => (
              <option key={v.id} value={v.id}>
                {v.codeVente} — {v.nomClient ?? v.client?.nomClient ?? ''}
              </option>
            ))}
          </select>
        ),
      },
      {
        name: 'montantTTC',
        label: 'Montant TTC',
        type: 'number',
        required: false,
        placeholder: '0',
      },
      {
        name: 'dateEcheance',
        label: "Date d'échéance",
        type: 'custom',
        required: false,
        render: (props: { value: unknown; onChange: (value: unknown) => void }) => (
          <input
            type="date"
            value={typeof props.value === 'string' ? props.value.slice(0, 10) : ''}
            onChange={(e) => props.onChange(e.target.value)}
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-theme-1 focus:border-theme-1"
          />
        ),
      },
    ],
    [editing?.id, facturableVentes, loadingVentes]
  );

  const columns: Column<FactureDTO>[] = useMemo(
    () => [
      { key: 'id', title: 'ID', width: '60px' },
      {
        key: 'numFacture',
        title: 'N° Facture',
        width: '170px',
        render: (value: unknown) => String(value ?? '-'),
      },
      {
        key: 'dateFacture',
        title: 'Date',
        width: '160px',
        type: 'datetime',
      },
      {
        key: 'vente',
        title: 'Vente',
        width: '190px',
        render: (_: unknown, item: FactureDTO) =>
          item.vente?.codeVente ?? '-',
      },
      {
        key: 'etat',
        title: 'État',
        width: '130px',
        render: (value: unknown) => {
          const etat = value as EtatFactureType;
          return ETAT_FACTURE_LABELS[etat] ?? String(value ?? '-');
        },
      },
      {
        key: 'montantTTC',
        title: 'Montant TTC',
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
          <h2 className="text-lg font-medium truncate mr-5">Factures</h2>
          <button
            type="button"
            onClick={handleCreate}
            className="button text-white bg-theme-1 shadow-md hover:bg-theme-2 ml-auto inline-flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Nouvelle facture</span>
          </button>
        </div>
      </div>

      {showForm && (
        <div className="col-span-12">
          <Form
            title={editing ? 'Modifier la facture' : 'Créer une facture'}
            fields={formFields}
            initialData={
              (editing || { venteId: 0, montantTTC: '', dateEcheance: '' }) as Record<string, unknown>
            }
            onSubmit={handleFormSubmit}
            onCancel={handleFormCancel}
            submitText={editing ? 'Mettre à jour' : 'Créer'}
            loading={submitting}
          />
        </div>
      )}

      <ConfirmDialog
        isOpen={confirm.open}
        title="Supprimer la facture"
        message={`Êtes-vous sûr de vouloir supprimer la facture "${confirm.item?.numFacture}" ? Cette action est irréversible.`}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirm({ open: false, item: null })}
      />

      <div className="col-span-12">
        <Table
          data={factures}
          columns={columns}
          loading={loading}
          title="Liste des factures"
          onEdit={handleEdit}
          onDelete={handleDelete}
          customActions={(item) => (
            <select
              value={item.etat ?? 'BROUILLON'}
              disabled={changingStatutId === item.id}
              onClick={(e) => e.stopPropagation()}
              onChange={(e) =>
                handleChangeEtat(item, e.target.value as EtatFactureType)
              }
              className="border border-gray-300 rounded-md px-2 py-1 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-theme-1 mr-2"
              title="Changer l'état"
            >
              {ETAT_FACTURE_OPTIONS.filter(
                (opt) =>
                  opt.value === (item.etat ?? 'BROUILLON') ||
                  ETAT_FACTURE_MANUELS.includes(opt.value)
              ).map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          )}
          searchable={true}
          searchPlaceholder="Rechercher une facture..."
          emptyMessage="Aucune facture trouvée"
          pagination={true}
          pageSize={15}
        />
      </div>
    </div>
  );
};

export default Factures;
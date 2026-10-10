import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import { useToast } from '../../../contexts/ToastContext.tsx';
import Table, { Column } from '../../../components/Table.tsx';
import Form from '../../../components/Form.tsx';
import ConfirmDialog from '../../../components/ConfirmDialog.tsx';
import factureFournisseurService from '../services/factureFournisseurService';
import commandeFournisseurService from '../services/commandeFournisseurService';
import type { FormField } from '../../../components/Form';
import type {
  CommandeFournisseurDTO,
  FactureFournisseurDTO,
  FactureFournisseurRequest,
} from '../types/achat';

interface FactureFormData {
  commandeId: number;
  numeroFacture: string;
  dateFacture: string;
  montantTTC: number;
}

const usdCurrency = (value: unknown): string =>
  new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'XOF',
  }).format(Number(value) || 0);

const FacturesFournisseurs: React.FC = () => {
  const toast = useToast();

  const [factures, setFactures] = useState<FactureFournisseurDTO[]>([]);
  const [commandes, setCommandes] = useState<CommandeFournisseurDTO[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingCommandes, setLoadingCommandes] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<FactureFormData | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirm, setConfirm] = useState<{
    open: boolean;
    item: FactureFournisseurDTO | null;
  }>({ open: false, item: null });

  const loadFactures = useCallback(async (): Promise<void> => {
    setLoading(true);
    try {
      const data = await factureFournisseurService.findAll();
      setFactures(data || []);
    } catch (error) {
      console.error('Erreur chargement factures:', error);
      toast.error('Impossible de charger les factures fournisseurs');
      setFactures([]);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  const loadCommandes = useCallback(async (): Promise<void> => {
    setLoadingCommandes(true);
    try {
      const data = await commandeFournisseurService.findAll();
      const facturees = (await factureFournisseurService.findAll().catch(() => []))
        .map((f) => f.commandeFournisseurDTO?.id)
        .filter((id): id is number => !!id);
      const nonFacturees = (data || []).filter(
        (c) => c.etatCom === 'ENVOYEE' || c.etatCom === 'RECEPTIONNEE'
      );
      const disponibles = nonFacturees.filter(
        (c) => !facturees.includes(c.id)
      );
      setCommandes(disponibles);
    } catch (error) {
      console.error('Erreur chargement commandes:', error);
      setCommandes([]);
    } finally {
      setLoadingCommandes(false);
    }
  }, []);

  useEffect(() => {
    loadFactures();
    loadCommandes();
  }, [loadFactures, loadCommandes]);

  const handleCreate = useCallback((): void => {
    setEditing(null);
    setShowForm(true);
  }, []);

  const handleEdit = useCallback((facture: FactureFournisseurDTO): void => {
    setEditing({
      commandeId: facture.commandeFournisseurDTO?.id ?? 0,
      numeroFacture: facture.numeroFacture ?? '',
      dateFacture: facture.dateFacture ?? '',
      montantTTC: facture.montantTTC ?? 0,
    });
    setShowForm(true);
  }, []);

  const handleDelete = useCallback((facture: FactureFournisseurDTO): void => {
    setConfirm({ open: true, item: facture });
  }, []);

  const handleConfirmDelete = useCallback(async (): Promise<void> => {
    if (!confirm.item?.id) {
      return;
    }
    try {
      await factureFournisseurService.delete(confirm.item.id);
      toast.success('Facture supprimée');
      await loadFactures();
      await loadCommandes();
    } catch (error) {
      console.error('Erreur suppression facture:', error);
      toast.error('Erreur lors de la suppression');
    } finally {
      setConfirm({ open: false, item: null });
    }
  }, [confirm.item, loadCommandes, loadFactures, toast]);

  const handleFormSubmit = useCallback(
    async (data: Record<string, unknown>): Promise<void> => {
      const commandeId = Number(data.commandeId ?? 0);
      const numeroFacture =
        typeof data.numeroFacture === 'string'
          ? data.numeroFacture.trim()
          : '';
      const dateFacture =
        typeof data.dateFacture === 'string' && data.dateFacture
          ? `${data.dateFacture}:00`
          : '';
      const montantTTC = Number(data.montantTTC ?? 0);

      if (!editing?.id && !commandeId) {
        toast.error('Sélectionnez une commande');
        return;
      }
      if (!numeroFacture) {
        toast.error('Le numéro de facture est obligatoire');
        return;
      }

      const request: FactureFournisseurRequest = {
        numeroFacture,
        dateFacture: dateFacture || undefined,
        montantTTC,
      };
      if (!editing?.id) {
        request.commandeFournisseurDTO = { id: commandeId };
      }

      try {
        setSubmitting(true);
        if (editing?.id) {
          await factureFournisseurService.update(editing.id, request);
          toast.success('Facture mise à jour');
        } else {
          await factureFournisseurService.create(request);
          toast.success('Facture créée');
        }
        setShowForm(false);
        setEditing(null);
        await loadFactures();
        await loadCommandes();
      } catch (error) {
        console.error('Erreur enregistrement facture:', error);
        toast.error('Erreur lors de l’enregistrement');
      } finally {
        setSubmitting(false);
      }
    },
    [editing, loadCommandes, loadFactures, toast]
  );

  const handleFormCancel = useCallback((): void => {
    setShowForm(false);
    setEditing(null);
  }, []);

  const formFields: FormField[] = useMemo(
    () => [
      {
        name: 'commandeId',
        label: 'Commande',
        type: 'custom',
        required: true,
        render: (props: { value: unknown; onChange: (value: unknown) => void }) => (
          <select
            value={typeof props.value === 'number' ? props.value : 0}
            disabled={loadingCommandes || !!editing?.id}
            onChange={(e) =>
              props.onChange(e.target.value ? Number(e.target.value) : 0)
            }
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-theme-1 focus:border-theme-1"
          >
            <option value={0}>
              {loadingCommandes
                ? 'Chargement...'
                : commandes.length === 0
                  ? 'Aucune commande facturable (commandes envoyées/réceptionnées sans facture)'
                  : '-- Sélectionner une commande --'}
            </option>
            {commandes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.numCommande}
              </option>
            ))}
          </select>
        ),
      },
      {
        name: 'numeroFacture',
        label: 'Numéro de facture',
        type: 'text',
        required: true,
        placeholder: 'Ex : FAC-FRN-2026-001',
      },
      {
        name: 'dateFacture',
        label: 'Date de facture',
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
      {
        name: 'montantTTC',
        label: 'Montant TTC',
        type: 'number',
        required: false,
        placeholder: 'Ex : 250000',
      },
    ],
    [commandes, editing?.id, loadingCommandes]
  );

  const columns: Column<FactureFournisseurDTO>[] = useMemo(
    () => [
      { key: 'id', title: 'ID', width: '60px' },
      {
        key: 'numeroFacture',
        title: 'N° Facture',
        width: '190px',
        render: (value: unknown) => String(value ?? '-'),
      },
      {
        key: 'dateFacture',
        title: 'Date',
        width: '160px',
        type: 'datetime',
      },
      {
        key: 'montantTTC',
        title: 'Montant TTC',
        width: '150px',
        render: (value: unknown) => usdCurrency(value),
      },
      {
        key: 'commande',
        title: 'Commande',
        width: '190px',
        render: (_: unknown, item: FactureFournisseurDTO) =>
          item.commandeFournisseurDTO?.numCommande ?? '-',
      },
      {
        key: 'fournisseur',
        title: 'Fournisseur',
        width: '200px',
        render: (_: unknown, item: FactureFournisseurDTO) =>
          item.commandeFournisseurDTO?.fournisseur?.nomFournisseur ?? '-',
      },
    ],
    []
  );

  return (
    <div className="grid grid-cols-12 gap-6">
      <div className="col-span-12">
        <div className="intro-y flex items-center h-10">
          <h2 className="text-lg font-medium truncate mr-5">
            Factures fournisseurs
          </h2>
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
            title={editing ? 'Modifier la facture' : 'Ajouter une facture'}
            fields={formFields}
            initialData={
              (editing || { commandeId: 0, numeroFacture: '', dateFacture: '', montantTTC: 0 }) as Record<string, unknown>
            }
            onSubmit={handleFormSubmit}
            onCancel={handleFormCancel}
            submitText={editing ? 'Mettre à jour' : 'Ajouter'}
            loading={submitting}
          />
        </div>
      )}

      <ConfirmDialog
        isOpen={confirm.open}
        title="Supprimer la facture"
        message={`Êtes-vous sûr de vouloir supprimer la facture "${confirm.item?.numeroFacture}" ? Cette action est irréversible.`}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirm({ open: false, item: null })}
      />

      <div className="col-span-12">
        <Table
          data={factures}
          columns={columns}
          loading={loading}
          title="Liste des factures fournisseurs"
          onEdit={handleEdit}
          onDelete={handleDelete}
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

export default FacturesFournisseurs;
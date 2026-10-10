import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import { useToast } from '../../../contexts/ToastContext.tsx';
import Table, { Column } from '../../../components/Table.tsx';
import Form from '../../../components/Form.tsx';
import ConfirmDialog from '../../../components/ConfirmDialog.tsx';
import NoCasaWarning from '../../../components/NoCasaWarning.tsx';
import { useCasa } from '../../../contexts/CasaContext.tsx';
import retourFournisseurService from '../services/retourFournisseurService';
import fournisseurService from '../services/fournisseurService';
import { produitService } from '../../stocks/services/produitService';
import type { FormField } from '../../../components/Form';
import type {
  FournisseurDTO,
  ProduitRefDTO,
  RetourFournisseurCreateRequest,
  RetourFournisseurDTO,
  RetourFournisseurUpdateRequest,
} from '../types/achat';

interface RetourFormData {
  fournisseurId: number;
  produitId: number;
  quantite: number;
  dateRetour: string;
}

const RetoursFournisseurs: React.FC = () => {
  const toast = useToast();
  const { casaId } = useCasa();

  const [retours, setRetours] = useState<RetourFournisseurDTO[]>([]);
  const [fournisseurs, setFournisseurs] = useState<FournisseurDTO[]>([]);
  const [produits, setProduits] = useState<ProduitRefDTO[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingOptions, setLoadingOptions] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<RetourFormData | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirm, setConfirm] = useState<{
    open: boolean;
    item: RetourFournisseurDTO | null;
  }>({ open: false, item: null });

  const loadRetours = useCallback(async (): Promise<void> => {
    setLoading(true);
    try {
      const data = await retourFournisseurService.findAll();
      setRetours(data || []);
    } catch (error) {
      console.error('Erreur chargement retours:', error);
      toast.error('Impossible de charger les retours fournisseurs');
      setRetours([]);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  const loadOptions = useCallback(async (): Promise<void> => {
    setLoadingOptions(true);
    try {
      const [frns, prods] = await Promise.all([
        fournisseurService.findAll().catch(() => []),
        produitService.findAllProduits().catch(() => []),
      ]);
      setFournisseurs(frns || []);
      setProduits(prods || []);
    } catch (error) {
      console.error('Erreur chargement options:', error);
    } finally {
      setLoadingOptions(false);
    }
  }, []);

  useEffect(() => {
    loadRetours();
    loadOptions();
  }, [loadRetours, loadOptions]);

  const handleCreate = useCallback((): void => {
    setEditing(null);
    setShowForm(true);
  }, []);

  const handleEdit = useCallback((retour: RetourFournisseurDTO): void => {
    setEditing({
      fournisseurId: retour.fournisseur?.id ?? 0,
      produitId: retour.produit?.id ?? 0,
      quantite: retour.quantite ?? 0,
      dateRetour: retour.dateRetour ?? '',
    });
    setShowForm(true);
  }, []);

  const handleDelete = useCallback((retour: RetourFournisseurDTO): void => {
    setConfirm({ open: true, item: retour });
  }, []);

  const handleConfirmDelete = useCallback(async (): Promise<void> => {
    if (!confirm.item?.id) {
      return;
    }
    try {
      await retourFournisseurService.delete(confirm.item.id);
      toast.success('Retour supprimé');
      await loadRetours();
    } catch (error) {
      console.error('Erreur suppression retour:', error);
      toast.error('Erreur lors de la suppression');
    } finally {
      setConfirm({ open: false, item: null });
    }
  }, [confirm.item, loadRetours, toast]);

  const handleFormSubmit = useCallback(
    async (data: Record<string, unknown>): Promise<void> => {
      const fournisseurId = Number(data.fournisseurId ?? 0);
      const produitId = Number(data.produitId ?? 0);
      const quantite = Number(data.quantite ?? 0);
      const dateRetour =
        typeof data.dateRetour === 'string' && data.dateRetour
          ? `${data.dateRetour}:00`
          : new Date().toISOString().slice(0, 19);

      if (quantite <= 0) {
        toast.error('La quantité doit être supérieure à zéro');
        return;
      }

      try {
        setSubmitting(true);
        if (editing?.id) {
          const request: RetourFournisseurUpdateRequest = {
            dateRetour,
            quantite,
          };
          await retourFournisseurService.update(editing.id, request);
          toast.success('Retour mis à jour');
        } else {
          if (!casaId) {
            toast.error('Une entreprise (casa) est requise pour créer un retour');
            return;
          }
          if (!fournisseurId) {
            toast.error('Sélectionnez un fournisseur');
            return;
          }
          if (!produitId) {
            toast.error('Sélectionnez un produit');
            return;
          }
          const request: RetourFournisseurCreateRequest = {
            dateRetour,
            quantite,
            fournisseur: { id: fournisseurId },
            produit: { id: produitId },
            casa: { id: casaId },
          };
          await retourFournisseurService.create(request);
          toast.success('Retour fournisseur créé');
        }
        setShowForm(false);
        setEditing(null);
        await loadRetours();
      } catch (error) {
        console.error('Erreur enregistrement retour:', error);
        toast.error('Erreur lors de l’enregistrement (stock insuffisant ?)');
      } finally {
        setSubmitting(false);
      }
    },
    [casaId, editing, loadRetours, toast]
  );

  const handleFormCancel = useCallback((): void => {
    setShowForm(false);
    setEditing(null);
  }, []);

  const formFields: FormField[] = useMemo(
    () => [
      {
        name: 'fournisseurId',
        label: 'Fournisseur',
        type: 'custom',
        required: true,
        render: (props: { value: unknown; onChange: (value: unknown) => void }) => (
          <select
            value={typeof props.value === 'number' ? props.value : 0}
            disabled={loadingOptions || !!editing?.id}
            onChange={(e) =>
              props.onChange(e.target.value ? Number(e.target.value) : 0)
            }
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-theme-1 focus:border-theme-1"
          >
            <option value={0}>
              {loadingOptions
                ? 'Chargement...'
                : fournisseurs.length === 0
                  ? 'Aucun fournisseur disponible'
                  : '-- Sélectionner un fournisseur --'}
            </option>
            {fournisseurs.map((f) => (
              <option key={f.id} value={f.id}>
                {f.nomFournisseur}
              </option>
            ))}
          </select>
        ),
      },
      {
        name: 'produitId',
        label: 'Produit',
        type: 'custom',
        required: true,
        render: (props: { value: unknown; onChange: (value: unknown) => void }) => (
          <select
            value={typeof props.value === 'number' ? props.value : 0}
            disabled={loadingOptions || !!editing?.id}
            onChange={(e) =>
              props.onChange(e.target.value ? Number(e.target.value) : 0)
            }
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-theme-1 focus:border-theme-1"
          >
            <option value={0}>
              {loadingOptions
                ? 'Chargement...'
                : produits.length === 0
                  ? 'Aucun produit disponible'
                  : '-- Sélectionner un produit --'}
            </option>
            {produits.map((p) => (
              <option key={p.id} value={p.id}>
                {p.libelle || p.codeProduit}
              </option>
            ))}
          </select>
        ),
      },
      {
        name: 'quantite',
        label: 'Quantité',
        type: 'number',
        required: true,
        placeholder: 'Ex : 5',
      },
      {
        name: 'dateRetour',
        label: 'Date du retour',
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
    [editing?.id, fournisseurs, loadingOptions, produits]
  );

  const columns: Column<RetourFournisseurDTO>[] = useMemo(
    () => [
      { key: 'id', title: 'ID', width: '60px' },
      {
        key: 'dateRetour',
        title: 'Date du retour',
        width: '180px',
        type: 'datetime',
      },
      {
        key: 'quantite',
        title: 'Quantité',
        width: '110px',
        render: (value: unknown) => Number(value ?? 0),
      },
      {
        key: 'fournisseur',
        title: 'Fournisseur',
        width: '220px',
        render: (_: unknown, item: RetourFournisseurDTO) =>
          item.fournisseur?.nomFournisseur ?? '-',
      },
      {
        key: 'produit',
        title: 'Produit',
        width: '240px',
        render: (_: unknown, item: RetourFournisseurDTO) =>
          item.produit?.libelle ?? item.produit?.codeProduit ?? '-',
      },
    ],
    []
  );

  return (
    <div className="grid grid-cols-12 gap-6">
      {!casaId && <NoCasaWarning />}

      <div className="col-span-12">
        <div className="intro-y flex items-center h-10">
          <h2 className="text-lg font-medium truncate mr-5">
            Retours fournisseurs
          </h2>
          <button
            type="button"
            onClick={handleCreate}
            disabled={!casaId}
            className="button text-white bg-theme-1 shadow-md hover:bg-theme-2 ml-auto inline-flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Plus className="w-4 h-4" />
            <span>Nouveau retour</span>
          </button>
        </div>
      </div>

      {showForm && (
        <div className="col-span-12">
          <Form
            title={editing ? 'Modifier le retour' : 'Ajouter un retour'}
            fields={formFields}
            initialData={
              (editing || { fournisseurId: 0, produitId: 0, quantite: 0, dateRetour: '' }) as Record<string, unknown>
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
        title="Supprimer le retour"
        message={`Êtes-vous sûr de vouloir supprimer ce retour fournisseur ? Cette action est irréversible.`}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirm({ open: false, item: null })}
      />

      <div className="col-span-12">
        <Table
          data={retours}
          columns={columns}
          loading={loading}
          title="Liste des retours fournisseurs"
          onEdit={handleEdit}
          onDelete={handleDelete}
          searchable={true}
          searchPlaceholder="Rechercher un retour..."
          emptyMessage="Aucun retour trouvé"
          pagination={true}
          pageSize={15}
        />
      </div>
    </div>
  );
};

export default RetoursFournisseurs;
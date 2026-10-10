import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import { useToast } from '../../../contexts/ToastContext.tsx';
import Table, { Column } from '../../../components/Table.tsx';
import Form from '../../../components/Form.tsx';
import ConfirmDialog from '../../../components/ConfirmDialog.tsx';
import remiseService from '../services/remiseService';
import { produitService } from '../../stocks/services/produitService';
import type { ProduitRefDTO } from '../../stocks/types/produit';
import type { RemiseDTO, RemiseRequest } from '../types/finance';
import type { FormField } from '../../../components/Form';

interface RemiseFormData {
  id?: number;
  nomRemise: string;
  pourcentage: string;
  dateDebut: string;
  dateFin: string;
  produits: number[];
}

const formatDate = (value: unknown): string => {
  const raw = typeof value === 'string' ? value : '';
  const d = raw.slice(0, 10);
  if (d) {
    const dt = new Date(`${d}T00:00:00`);
    return isNaN(dt.getTime()) ? '-' : dt.toLocaleDateString('fr-FR');
  }
  return '-';
};

const Remises: React.FC = () => {
  const toast = useToast();

  const [remises, setRemises] = useState<RemiseDTO[]>([]);
  const [produits, setProduits] = useState<ProduitRefDTO[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingProduits, setLoadingProduits] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<RemiseFormData | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [selectedProduits, setSelectedProduits] = useState<number[]>([]);
  const [confirm, setConfirm] = useState<{
    open: boolean;
    item: RemiseDTO | null;
  }>({ open: false, item: null });

  const loadRemises = useCallback(async (): Promise<void> => {
    setLoading(true);
    try {
      const data = await remiseService.findAll();
      setRemises(data || []);
    } catch (error) {
      console.error('Erreur chargement remises:', error);
      toast.error('Impossible de charger les remises');
      setRemises([]);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  const loadProduits = useCallback(async (): Promise<void> => {
    setLoadingProduits(true);
    try {
      const data = await produitService.findAll();
      setProduits(data || []);
    } catch (error) {
      console.error('Erreur chargement produits:', error);
      setProduits([]);
    } finally {
      setLoadingProduits(false);
    }
  }, []);

  useEffect(() => {
    loadRemises();
    loadProduits();
  }, [loadRemises, loadProduits]);

  const handleCreate = useCallback((): void => {
    setEditing(null);
    setSelectedProduits([]);
    setShowForm(true);
  }, []);

  const handleEdit = useCallback((remise: RemiseDTO): void => {
    setSelectedProduits((remise.produits ?? []).map((p) => p.id));
    setEditing({
      id: remise.id,
      nomRemise: remise.nomRemise ?? '',
      pourcentage:
        remise.pourcentage !== undefined && remise.pourcentage !== null
          ? String(remise.pourcentage)
          : '',
      dateDebut: remise.dateDebut ?? '',
      dateFin: remise.dateFin ?? '',
      produits: (remise.produits ?? []).map((p) => p.id),
    });
    setShowForm(true);
  }, []);

  const handleDelete = useCallback((remise: RemiseDTO): void => {
    setConfirm({ open: true, item: remise });
  }, []);

  const handleConfirmDelete = useCallback(async (): Promise<void> => {
    if (!confirm.item?.id) {
      return;
    }
    try {
      await remiseService.delete(confirm.item.id);
      toast.success('Remise supprimée');
      await loadRemises();
    } catch (error) {
      console.error('Erreur suppression remise:', error);
      toast.error('Erreur lors de la suppression');
    } finally {
      setConfirm({ open: false, item: null });
    }
  }, [confirm.item, loadRemises, toast]);

  const handleToggleProduit = useCallback((id: number): void => {
    setSelectedProduits((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    );
  }, []);

  const handleFormSubmit = useCallback(
    async (data: Record<string, unknown>): Promise<void> => {
      const nomRemise =
        typeof data.nomRemise === 'string' ? data.nomRemise.trim() : '';
      if (!nomRemise) {
        toast.error('Le nom de la remise est obligatoire');
        return;
      }

      const request: RemiseRequest = {
        nomRemise,
        pourcentage: Number(data.pourcentage ?? 0),
        dateDebut:
          typeof data.dateDebut === 'string' && data.dateDebut
            ? data.dateDebut
            : undefined,
        dateFin:
          typeof data.dateFin === 'string' && data.dateFin
            ? data.dateFin
            : undefined,
        produits:
          selectedProduits.length > 0
            ? selectedProduits.map((id) => ({ id }))
            : undefined,
      };

      try {
        setSubmitting(true);
        if (editing?.id) {
          await remiseService.update(editing.id, request);
          toast.success('Remise mise à jour');
        } else {
          await remiseService.create(request);
          toast.success('Remise créée');
        }
        setShowForm(false);
        setEditing(null);
        await loadRemises();
      } catch (error) {
        console.error('Erreur enregistrement remise:', error);
        toast.error('Erreur lors de l’enregistrement');
      } finally {
        setSubmitting(false);
      }
    },
    [editing?.id, loadRemises, selectedProduits, toast]
  );

  const handleFormCancel = useCallback((): void => {
    setShowForm(false);
    setEditing(null);
    setSelectedProduits([]);
  }, []);

  const formFields: FormField[] = useMemo(
    () => [
      {
        name: 'nomRemise',
        label: 'Nom de la remise',
        type: 'text',
        required: true,
        placeholder: 'Ex : Promo rentrée',
      },
      {
        name: 'pourcentage',
        label: 'Pourcentage (%)',
        type: 'number',
        required: false,
        placeholder: 'Ex : 10',
      },
      {
        name: 'dateDebut',
        label: 'Date de début',
        type: 'date',
        required: false,
      },
      {
        name: 'dateFin',
        label: 'Date de fin',
        type: 'date',
        required: false,
      },
      {
        name: 'produits',
        label: 'Produits concernés',
        type: 'custom',
        required: false,
        render: (props: { value: unknown; onChange: (value: unknown) => void }) => (
          <div className="border border-gray-300 rounded-md p-2 max-h-40 overflow-y-auto bg-white">
            {loadingProduits ? (
              <p className="text-sm text-slate-500">Chargement...</p>
            ) : produits.length === 0 ? (
              <p className="text-sm text-slate-500">Aucun produit disponible</p>
            ) : (
              produits.map((p) => {
                const checked = selectedProduits.includes(p.id);
                return (
                  <label
                    key={p.id}
                    className="flex items-center gap-2 py-1 text-sm cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => handleToggleProduit(p.id)}
                      className="w-4 h-4 text-theme-1 border-slate-300 rounded focus:ring-theme-1"
                    />
                    <span>
                      {p.codeProduit ?? `#${p.id}`} — {p.libelle ?? ''}
                    </span>
                  </label>
                );
              })
            )}
          </div>
        ),
      },
    ],
    [handleToggleProduit, loadingProduits, produits, selectedProduits]
  );

  const columns: Column<RemiseDTO>[] = useMemo(
    () => [
      { key: 'id', title: 'ID', width: '60px' },
      {
        key: 'nomRemise',
        title: 'Nom',
        width: '200px',
        render: (value: unknown) => String(value ?? '-'),
      },
      {
        key: 'pourcentage',
        title: 'Pourcentage',
        width: '110px',
        render: (value: unknown) =>
          value !== undefined && value !== null ? `${value} %` : '-',
      },
      {
        key: 'dateDebut',
        title: 'Début',
        width: '120px',
        render: (value: unknown) => formatDate(value),
      },
      {
        key: 'dateFin',
        title: 'Fin',
        width: '120px',
        render: (value: unknown) => formatDate(value),
      },
      {
        key: 'produits',
        title: 'Produits',
        width: '120px',
        render: (_: unknown, item: RemiseDTO) =>
          item.produits?.length ?? 0,
      },
    ],
    []
  );

  return (
    <div className="grid grid-cols-12 gap-6">
      <div className="col-span-12">
        <div className="intro-y flex items-center h-10">
          <h2 className="text-lg font-medium truncate mr-5">Remises</h2>
          <button
            type="button"
            onClick={handleCreate}
            className="button text-white bg-theme-1 shadow-md hover:bg-theme-2 ml-auto inline-flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Nouvelle remise</span>
          </button>
        </div>
      </div>

      {showForm && (
        <div className="col-span-12">
          <Form
            title={editing ? 'Modifier la remise' : 'Ajouter une remise'}
            fields={formFields}
            initialData={
              (editing || { nomRemise: '', pourcentage: '', dateDebut: '', dateFin: '' }) as Record<string, unknown>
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
        title="Supprimer la remise"
        message={`Êtes-vous sûr de vouloir supprimer la remise "${confirm.item?.nomRemise}" ? Cette action est irréversible.`}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirm({ open: false, item: null })}
      />

      <div className="col-span-12">
        <Table
          data={remises}
          columns={columns}
          loading={loading}
          title="Liste des remises"
          onEdit={handleEdit}
          onDelete={handleDelete}
          searchable={true}
          searchPlaceholder="Rechercher une remise..."
          emptyMessage="Aucune remise trouvée"
          pagination={true}
          pageSize={15}
        />
      </div>
    </div>
  );
};

export default Remises;
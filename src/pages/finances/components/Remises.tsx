import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import { useToast } from '../../../contexts/ToastContext.tsx';
import Table, { Column } from '../../../components/Table.tsx';
import Form from '../../../components/Form.tsx';
import ConfirmDialog from '../../../components/ConfirmDialog.tsx';
import remiseService from '../services/remiseService';
import { produitService } from '../../stocks/services/produitService';
import type { ProduitDTO } from '../../stocks/types/produit';
import type { RemiseDTO, RemiseRequest, TypeRemiseType } from '../types/finance';
import type { FormField } from '../../../components/Form';

import { getApiErrorMessage } from '../../../utils/apiError';

interface RemiseFormData {
  id?: number;
  nomRemise: string;
  typeRemise: TypeRemiseType;
  valeur: string;
  plafondMontant: string;
  dateDebut: string;
  dateFin: string;
  produitIds: number[];
  description: string;
}

const aujourdhui = (): string => new Date().toISOString().slice(0, 10);

const VIDE = (): RemiseFormData => ({
  nomRemise: '',
  typeRemise: 'POURCENTAGE',
  valeur: '',
  plafondMontant: '',
  dateDebut: aujourdhui(),
  dateFin: '',
  produitIds: [],
  description: '',
});

const fcfa = (v: unknown): string =>
  new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'XOF' }).format(Number(v) || 0);

const formatDate = (v: unknown): string => {
  const d = (typeof v === 'string' ? v : '').slice(0, 10);
  return d ? new Date(`${d}T00:00:00`).toLocaleDateString('fr-FR') : '—';
};

const Remises: React.FC = () => {
  const toast = useToast();

  const [remises, setRemises] = useState<RemiseDTO[]>([]);
  const [produits, setProduits] = useState<ProduitDTO[]>([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<RemiseFormData | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirm, setConfirm] = useState<{ open: boolean; item: RemiseDTO | null }>({
    open: false,
    item: null,
  });

  const loadRemises = useCallback(async (): Promise<void> => {
    setLoading(true);
    try {
      setRemises((await remiseService.findAll()) || []);
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Impossible de charger les remises'));
      setRemises([]);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadRemises();
    produitService
      .findAllProduits()
      .then((d) => setProduits(d || []))
      .catch(() => setProduits([]));
  }, [loadRemises]);

  const handleEdit = useCallback((r: RemiseDTO): void => {
    setEditing({
      id: r.id,
      nomRemise: r.nomRemise ?? '',
      typeRemise: r.typeRemise ?? 'POURCENTAGE',
      valeur: r.valeur != null ? String(r.valeur) : '',
      plafondMontant: r.plafondMontant != null ? String(r.plafondMontant) : '',
      dateDebut: (r.dateDebut ?? '').slice(0, 10),
      dateFin: (r.dateFin ?? '').slice(0, 10),
      produitIds: r.produitIds ?? [],
      description: r.description ?? '',
    });
    setShowForm(true);
  }, []);

  const handleConfirmDelete = useCallback(async (): Promise<void> => {
    if (!confirm.item?.id) return;
    try {
      await remiseService.delete(confirm.item.id);
      toast.success('Remise supprimée');
      await loadRemises();
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Erreur lors de la suppression'));
    } finally {
      setConfirm({ open: false, item: null });
    }
  }, [confirm.item, loadRemises, toast]);

  const handleFormSubmit = useCallback(
    async (data: Record<string, unknown>): Promise<void> => {
      const nomRemise = String(data.nomRemise ?? '').trim();
      const typeRemise = (data.typeRemise as TypeRemiseType) || 'POURCENTAGE';
      const valeur = Number(data.valeur ?? 0);
      const dateDebut = String(data.dateDebut ?? '').trim();
      const dateFin = String(data.dateFin ?? '').trim();
      if (!nomRemise) {
        toast.error('Le nom de la remise est obligatoire');
        return;
      }
      if (!(valeur > 0) || (typeRemise === 'POURCENTAGE' && valeur > 100)) {
        toast.error(
          typeRemise === 'POURCENTAGE'
            ? 'Le pourcentage doit être compris entre 0 et 100'
            : 'Le montant doit être supérieur à 0'
        );
        return;
      }
      if (!dateDebut) {
        toast.error('La date de début est obligatoire');
        return;
      }
      if (dateFin && dateFin < dateDebut) {
        toast.error('La date de fin ne peut pas être avant la date de début');
        return;
      }
      const plafond = Number(data.plafondMontant ?? 0);
      const request: RemiseRequest = {
        nomRemise,
        typeRemise,
        valeur,
        plafondMontant: plafond > 0 ? plafond : undefined,
        dateDebut,
        dateFin: dateFin || undefined,
        produitIds: Array.isArray(data.produitIds) ? (data.produitIds as number[]) : [],
        description: String(data.description ?? '').trim() || undefined,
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
        toast.error(getApiErrorMessage(error, 'Erreur lors de l’enregistrement'));
      } finally {
        setSubmitting(false);
      }
    },
    [editing?.id, loadRemises, toast]
  );

  const formFields: FormField[] = useMemo(
    () => [
      { name: 'nomRemise', label: 'Nom', type: 'text', required: true, placeholder: 'Ex : Promo rentrée' },
      {
        name: 'typeRemise',
        label: 'Type',
        type: 'select',
        required: true,
        options: [
          { value: 'POURCENTAGE', label: 'Pourcentage (%)' },
          { value: 'MONTANT_FIXE', label: 'Montant fixe (F CFA)' },
        ],
      },
      { name: 'valeur', label: 'Valeur', type: 'number', required: true, placeholder: 'Ex : 10' },
      {
        name: 'plafondMontant',
        label: 'Plafond (facultatif)',
        type: 'number',
        required: false,
        placeholder: 'Remise maximale en F CFA',
      },
      { name: 'dateDebut', label: 'Début', type: 'date', required: true },
      { name: 'dateFin', label: 'Fin (facultatif)', type: 'date', required: false },
      {
        name: 'produitIds',
        label: 'Produits concernés (aucun = tous)',
        type: 'custom',
        fullWidth: true,
        render: (props: { value: unknown; onChange: (v: unknown) => void }) => {
          const choisis = Array.isArray(props.value) ? (props.value as number[]) : [];
          return (
            <div className="flex flex-wrap gap-3">
              {produits.length === 0 && (
                <span className="text-sm text-gray-500">Aucun produit</span>
              )}
              {produits.map((p) => (
                <label key={p.id} className="inline-flex items-center gap-1 text-sm">
                  <input
                    type="checkbox"
                    checked={choisis.includes(p.id)}
                    onChange={(e) =>
                      props.onChange(
                        e.target.checked
                          ? [...choisis, p.id]
                          : choisis.filter((id) => id !== p.id)
                      )
                    }
                  />
                  {p.libelle}
                </label>
              ))}
            </div>
          );
        },
      } as FormField,
      { name: 'description', label: 'Description', type: 'textarea', required: false },
    ],
    [produits]
  );

  const columns: Column<RemiseDTO>[] = useMemo(
    () => [
      { key: 'nomRemise', title: 'Nom', render: (v: unknown) => String(v ?? '-') },
      {
        key: 'valeur',
        title: 'Valeur',
        width: '130px',
        render: (_: unknown, r: RemiseDTO) =>
          r.typeRemise === 'MONTANT_FIXE' ? fcfa(r.valeur) : `${r.valeur ?? 0} %`,
      },
      { key: 'dateDebut', title: 'Début', width: '110px', render: (v: unknown) => formatDate(v) },
      { key: 'dateFin', title: 'Fin', width: '110px', render: (v: unknown) => formatDate(v) },
      {
        key: 'nombreProduits',
        title: 'Produits',
        width: '90px',
        render: (_: unknown, r: RemiseDTO) => (r.nombreProduits ? String(r.nombreProduits) : 'Tous'),
      },
      {
        key: 'active',
        title: 'En cours',
        width: '90px',
        render: (_: unknown, r: RemiseDTO) => (r.active ? 'Oui' : 'Non'),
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
            onClick={() => {
              setEditing(null);
              setShowForm(true);
            }}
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
            initialData={(editing || VIDE()) as unknown as Record<string, unknown>}
            onSubmit={handleFormSubmit}
            onCancel={() => {
              setShowForm(false);
              setEditing(null);
            }}
            submitText={editing ? 'Mettre à jour' : 'Ajouter'}
            loading={submitting}
          />
        </div>
      )}

      <ConfirmDialog
        isOpen={confirm.open}
        title="Supprimer la remise"
        message={`Supprimer la remise « ${confirm.item?.nomRemise ?? ''} » ?`}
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
          onDelete={(item) => setConfirm({ open: true, item })}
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

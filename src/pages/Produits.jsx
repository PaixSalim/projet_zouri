import React, { useState, useEffect } from 'react';
import Table from '../components/Table';
import Form from '../components/Form';
import ConfirmDialog from '../components/ConfirmDialog';
import NoCasaWarning from '../components/NoCasaWarning';
import apiService from '../services/api';
import { useCasa } from '../hooks/useCasa';
import { useLoadByCasa } from '../hooks/useLoadByCasa';
import { useToast } from '../contexts/ToastContext';

const Produits = () => {
  const { casaId, casa } = useCasa();
  const { load } = useLoadByCasa();
  const toast = useToast();
  const [produits, setProduits] = useState([]);
  const [categories, setCategories] = useState([]);
  const [taxes, setTaxes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingProduit, setEditingProduit] = useState(null);
  const [confirm, setConfirm] = useState({ open: false, item: null });

  const loadProduits = async () => {
    setLoading(true);
    try {
      const data = await load(
        () => apiService.getProduits(),
        (id) => apiService.getProduitsByCasa(id)
      );
      setProduits(data);
    } catch (error) {
      toast.error('Impossible de charger les produits');
    } finally {
      setLoading(false);
    }
  };

  const loadCategories = async () => {
    try {
      const data = await load(
        () => apiService.getCategories(),
        (id) => apiService.getCategoriesByCasa(id)
      );
      setCategories(data);
    } catch (error) {
      toast.warning('Impossible de charger les catégories');
    }
  };

  const loadTaxes = async () => {
    try {
      const data = await load(
        () => apiService.getTaxes(),
        (id) => apiService.getTaxesByCasa(id)
      );
      setTaxes(data);
    } catch (error) {
      toast.warning('Impossible de charger les taxes');
    }
  };

  useEffect(() => {
    loadProduits();
    loadCategories();
    loadTaxes();
  }, [casaId]);

  // Configuration des colonnes du tableau
  const columns = [
    {
      key: 'id',
      title: 'ID',
      width: '80px',
    },
    {
      key: 'codeProduit',
      title: 'Code',
      width: '120px',
    },
    {
      key: 'libelle',
      title: 'Libellé',
      width: '200px',
    },
    {
      key: 'categorie',
      title: 'Catégorie',
      width: '150px',
      render: (value) => value?.designation || '-',
    },
    {
      key: 'prixHt',
      title: 'Prix HT',
      type: 'currency',
      width: '120px',
    },
    {
      key: 'prixTtc',
      title: 'Prix TTC',
      type: 'currency',
      width: '120px',
    },
    {
      key: 'tauxTva',
      title: 'TVA (%)',
      width: '100px',
      render: (value) => value ? `${value}%` : '-',
    },
    {
      key: 'taxe',
      title: 'Taxe',
      width: '120px',
      render: (value) => value?.nom || '-',
    },
    {
      key: 'casa',
      title: 'Maison',
      width: '120px',
      render: (value) => value?.nom || '-',
    },
    {
      key: 'createdAt',
      title: 'Date création',
      type: 'datetime',
      width: '150px',
    },
  ];

  // Configuration des champs du formulaire
  const formFields = [
    {
      name: 'codeProduit',
      label: 'Code produit',
      type: 'text',
      required: true,
      placeholder: 'Entrez le code du produit',
    },
    {
      name: 'libelle',
      label: 'Libellé',
      type: 'text',
      required: true,
      placeholder: 'Entrez le libellé du produit',
      fullWidth: true,
    },
    {
      name: 'prixHt',
      label: 'Prix HT',
      type: 'number',
      required: true,
      placeholder: '0.00',
      step: '0.01',
      min: '0',
      validate: (value) => {
        if (value < 0) {
          return 'Le prix doit être positif';
        }
        return null;
      },
    },
    {
      name: 'prixTtc',
      label: 'Prix TTC',
      type: 'number',
      placeholder: '0.00',
      step: '0.01',
      min: '0',
      helper: 'Calculé automatiquement si non renseigné',
    },
    {
      name: 'tauxTva',
      label: 'Taux TVA (%)',
      type: 'number',
      placeholder: '20',
      step: '0.1',
      min: '0',
      max: '100',
      validate: (value) => {
        if (value && (value < 0 || value > 100)) {
          return 'Le taux TVA doit être entre 0 et 100';
        }
        return null;
      },
    },
    {
      name: 'categorieId',
      label: 'Catégorie',
      type: 'select',
      required: true,
      options: categories.map(cat => ({
        value: cat.id,
        label: cat.designation
      })),
    },
    {
      name: 'taxeId',
      label: 'Taxe',
      type: 'select',
      options: [
        { value: '', label: 'Aucune' },
        ...taxes.map(tax => ({
          value: tax.id,
          label: tax.nom
        }))
      ],
    },
  ];

  // Gestionnaires d'événements
  const handleCreate = () => {
    if (!casaId) { toast.warning('Sélectionnez une entreprise avant de créer un produit'); return; }
    setEditingProduit(null);
    setShowForm(true);
  };

  const handleEdit = (produit) => {
    setEditingProduit(produit);
    setShowForm(true);
  };

  const handleDelete = (produit) => setConfirm({ open: true, item: produit });

  const handleConfirmDelete = async () => {
    try {
      await apiService.deleteProduit(confirm.item.id);
      toast.success(`Produit "${confirm.item.libelle}" supprimé`);
      loadProduits();
    } catch (error) {
      toast.error('Erreur lors de la suppression du produit');
    } finally {
      setConfirm({ open: false, item: null });
    }
  };

  const handleFormSubmit = async (formData) => {
    try {
      if (formData.prixHt && !formData.prixTtc && formData.tauxTva) {
        formData.prixTtc = formData.prixHt * (1 + formData.tauxTva / 100);
      }
      const payload = { ...formData, casaDTO: casa ? { id: casaId } : null };
      if (editingProduit) {
        await apiService.updateProduit(editingProduit.id, payload);
        toast.success('Produit mis à jour avec succès');
      } else {
        await apiService.createProduit(payload);
        toast.success('Produit créé avec succès');
      }
      setShowForm(false);
      setEditingProduit(null);
      loadProduits();
    } catch (error) {
      toast.error("Erreur lors de l'enregistrement du produit");
    }
  };

  const handleFormCancel = () => {
    setShowForm(false);
    setEditingProduit(null);
  };

  // Initialisation des icônes Feather
  useEffect(() => {
    if (window.feather) {
      window.feather.replace();
    }
  }, [showForm, produits]);

  return (
    <div className="grid grid-cols-12 gap-6">
      {!casaId && <NoCasaWarning />}

      {/* Header */}
      <div className="col-span-12">
        <div className="intro-y flex items-center h-10">
          <h2 className="text-lg font-medium truncate mr-5">Gestion des Produits</h2>
          <button
            onClick={handleCreate}
            className="button text-white bg-theme-1 shadow-md hover:bg-theme-2 ml-auto"
          >
            <i data-feather="plus" className="w-4 h-4 mr-2"></i>
            Nouveau Produit
          </button>
        </div>
      </div>

      {/* Formulaire */}
      {showForm && (
        <div className="col-span-12">
          <Form
            title={editingProduit ? 'Modifier le produit' : 'Ajouter un produit'}
            fields={formFields}
            initialData={editingProduit || {}}
            onSubmit={handleFormSubmit}
            onCancel={handleFormCancel}
            submitText={editingProduit ? 'Mettre à jour' : 'Ajouter'}
          />
        </div>
      )}

      <ConfirmDialog
        isOpen={confirm.open}
        title="Supprimer le produit"
        message={`Êtes-vous sûr de vouloir supprimer "${confirm.item?.libelle}" ? Cette action est irréversible.`}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirm({ open: false, item: null })}
      />

      {/* Tableau */}
      <div className="col-span-12">
        <Table
          data={produits}
          columns={columns}
          loading={loading}
          title="Liste des produits"
          onEdit={handleEdit}
          onDelete={handleDelete}
          searchable={true}
          searchPlaceholder="Rechercher un produit..."
          emptyMessage="Aucun produit trouvé"
          pagination={true}
          pageSize={15}
        />
      </div>
    </div>
  );
};

export default Produits;

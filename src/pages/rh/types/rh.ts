export type StatutEmployeType = 'ACTIF' | 'SUSPENDU' | 'DEMISSIONNAIRE' | 'LICENCIE';

export const STATUT_EMPLOYE_LABELS: Record<StatutEmployeType, string> = {
  ACTIF: 'Actif',
  SUSPENDU: 'Suspendu',
  DEMISSIONNAIRE: 'Démissionnaire',
  LICENCIE: 'Licencié',
};

export const STATUT_EMPLOYE_OPTIONS: { value: StatutEmployeType; label: string }[] =
  (Object.entries(STATUT_EMPLOYE_LABELS) as [StatutEmployeType, string][]).map(
    ([value, label]) => ({ value, label })
  );

export type StatutCongeType = 'EN_ATTENTE' | 'APPROUVE' | 'REFUSE' | 'ANNULE';

export const STATUT_CONGE_LABELS: Record<StatutCongeType, string> = {
  EN_ATTENTE: 'En attente',
  APPROUVE: 'Approuvé',
  REFUSE: 'Refusé',
  ANNULE: 'Annulé',
};

// Aligné sur l'enum backend TypeConge.java
export type TypeCongeType =
  | 'ANNUEL'
  | 'MALADIE'
  | 'MATERNITE'
  | 'PATERNITE'
  | 'SANS_SOLDE'
  | 'EXCEPTIONNEL';

export const TYPE_CONGE_LABELS: Record<TypeCongeType, string> = {
  ANNUEL: 'Congé annuel',
  MALADIE: 'Congé maladie',
  MATERNITE: 'Congé maternité',
  PATERNITE: 'Congé paternité',
  SANS_SOLDE: 'Congé sans solde',
  EXCEPTIONNEL: 'Congé exceptionnel',
};

export const STATUT_CONGE_OPTIONS: { value: StatutCongeType; label: string }[] =
  (Object.entries(STATUT_CONGE_LABELS) as [StatutCongeType, string][]).map(
    ([value, label]) => ({ value, label })
  );

export interface CasaRef {
  id: number;
  codeCasa?: string;
}

export interface DepartementRef {
  id: number;
  nomDepartement?: string;
}

export interface PosteRef {
  id: number;
  designationPoste?: string;
}

export interface EmployeRef {
  id: number;
  matricule?: string;
  nom?: string;
  prenom?: string;
}

export interface DepartementDTO {
  id: number;
  nomDepartement?: string;
  responsable?: string;
  employeDTOS?: EmployeRef[];
  // Champs renvoyés par le backend (DepartementDTO.java)
  description?: string | null;
  responsableId?: number | null;
  nomCompletResponsable?: string | null;
  nombreEmployes?: number;
  casaDTO?: CasaRef | null;
}

// Forme attendue par le backend : le responsable est un employé.
export interface DepartementRequest {
  nomDepartement?: string;
  description?: string;
  responsableId?: number;
}

// Aligné sur l'enum backend NiveauPoste.java
export type NiveauPosteType =
  | 'JUNIOR'
  | 'INTERMEDIAIRE'
  | 'SENIOR'
  | 'MANAGER'
  | 'DIRECTEUR';

export const NIVEAU_POSTE_OPTIONS: { label: string; value: NiveauPosteType }[] = [
  { label: 'Junior', value: 'JUNIOR' },
  { label: 'Intermédiaire', value: 'INTERMEDIAIRE' },
  { label: 'Senior', value: 'SENIOR' },
  { label: 'Manager', value: 'MANAGER' },
  { label: 'Directeur', value: 'DIRECTEUR' },
];

export interface PosteDTO {
  id: number;
  designationPoste?: string;
  description?: string | null;
  niveau?: NiveauPosteType;
  niveauLabel?: string;
  departementId?: number | null;
  nomDepartement?: string | null;
  salaireMin?: number | null;
  salaireMax?: number | null;
  casaDTO?: CasaRef | null;
}

export interface PosteRequest {
  designationPoste?: string;
  description?: string;
  niveau?: NiveauPosteType;
  departementId?: number;
  salaireMin?: number;
  salaireMax?: number;
}

export interface EmployeDTO {
  // Champs à plat renvoyés par le backend
  departementId?: number | null;
  nomDepartement?: string | null;
  posteId?: number | null;
  designationPoste?: string | null;
  id: number;
  matricule?: string;
  nom?: string;
  prenom?: string;
  email?: string;
  telephone?: string;
  dateEmbauche?: string;
  salaireBase?: number | null;
  statut?: StatutEmployeType;
  departement?: DepartementRef | null;
  poste?: PosteRef | null;
  casaId?: number | null;
}

export interface EmployeRequest {
  nom?: string;
  prenom?: string;
  email?: string;
  telephone?: string;
  dateEmbauche?: string;
  salaireBase?: number;
  // Le backend attend des identifiants à plat.
  departementId?: number;
  posteId?: number;
}

export interface EmployeUpdateRequest extends EmployeRequest {
  statut?: StatutEmployeType;
}

// Champs renvoyés par le backend (CongeDTO.java)
export interface CongeDTO {
  id: number;
  employeId?: number;
  nomCompletEmploye?: string;
  typeConge?: TypeCongeType;
  typeCongeLabel?: string;
  dateDebut?: string;
  dateFin?: string;
  nombreJours?: number;
  motif?: string;
  statut?: StatutCongeType;
  statutLabel?: string;
  commentaireApprobateur?: string;
}

// Forme attendue par le backend (CongeCreateRequest.java)
export interface CongeRequest {
  employeId: number;
  typeConge: TypeCongeType;
  dateDebut: string;
  dateFin: string;
  motif?: string;
}

// Aligné sur l'enum backend StatutPresence.java
export type StatutPresenceType =
  | 'PRESENT'
  | 'ABSENT'
  | 'RETARD'
  | 'DEMI_JOURNEE'
  | 'CONGE'
  | 'FERIE';

export const STATUT_PRESENCE_OPTIONS: { label: string; value: StatutPresenceType }[] = [
  { label: 'Présent', value: 'PRESENT' },
  { label: 'Absent', value: 'ABSENT' },
  { label: 'En retard', value: 'RETARD' },
  { label: 'Demi-journée', value: 'DEMI_JOURNEE' },
  { label: 'En congé', value: 'CONGE' },
  { label: 'Jour férié', value: 'FERIE' },
];

export interface PresenceDTO {
  id: number;
  // Champs à plat renvoyés par le backend
  employeId?: number | null;
  nomCompletEmploye?: string | null;
  matriculeEmploye?: string | null;
  statut?: StatutPresenceType;
  statutLabel?: string;
  notes?: string | null;
  date?: string;
  heureArrivee?: string;
  heureDepart?: string;
  casa?: CasaRef | null;
}

export interface PresenceRequest {
  date?: string;
  heureArrivee?: string;
  heureDepart?: string;
  employeId?: number;
  statut?: StatutPresenceType;
  notes?: string;
}

export interface FichePaieDTO {
  // Champs à plat renvoyés par le backend
  statut?: 'BROUILLON' | 'VALIDEE' | 'PAYEE' | 'ANNULEE';
  statutLabel?: string;
  nomCompletEmploye?: string | null;
  matriculeEmploye?: string | null;
  totalPrimes?: number | null;
  totalRetenues?: number | null;
  employeId?: number | null;
  id: number;
  mois?: number;
  annee?: number;
  salaireBase?: number | null;
  primes?: number | null;
  retenues?: number | null;
  salaireNet?: number | null;
  employe?: EmployeRef | null;
  casa?: CasaRef | null;
}

// Forme attendue par le backend (FichePaieCreateRequest.java) :
// primes et retenues sont des listes de lignes typées.
export interface FichePaieCreateRequest {
  employeId: number;
  mois: number;
  annee: number;
  salaireBase?: number;
  primes?: { typePrime: string; libelle?: string; montant: number }[];
  retenues?: {
    typePrime: string;
    typeRetenue: string;
    libelle?: string;
    montant: number;
  }[];
}

export interface FichePaieUpdateRequest {
  mois?: number;
  annee?: number;
  salaireBase?: number;
  primes?: number;
  retenues?: number;
  salaireNet?: number;
}
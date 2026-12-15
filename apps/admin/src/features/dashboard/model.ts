// Définition des indicateurs du tableau de bord : le calcul exact fait par le
// serveur (fonction admin_dashboard), expliqué en une phrase. Toute
// modification du calcul côté serveur se reporte ici.
export const KPI_FORMULAS = {
  revenue: "Somme des paiements enregistrés depuis le 1er du mois, quel que soit le moyen de paiement.",
  active: "Comptes qui ont au moins un abonnement en cours aujourd'hui (ni résilié, ni arrivé à son terme).",
  mrr: "Pour chaque abonné actif, prix de son offre la plus récente ; puis la somme. Une estimation de ce que rapporte une période d'abonnement.",
  newSubscribers: "Comptes dont le tout premier abonnement a commencé ce mois.",
  cancellations: "Abonnements résiliés depuis le 1er du mois.",
  accounts: "Comptes créés depuis le 1er du mois ; le total compte tous les comptes existants.",
  conversion: "Comptes déjà abonnés au moins une fois, divisés par le nombre total de comptes.",
  expiring: "Abonnés dont l'abonnement le plus récent se termine dans les 7 prochains jours : à relancer.",
  integrity: "Appareils actifs dont l'intégrité est basique ou en échec (téléphone modifié, application hors boutique).",
} as const;

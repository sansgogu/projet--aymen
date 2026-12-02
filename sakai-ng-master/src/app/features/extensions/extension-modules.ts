export interface ExtensionModuleDefinition {
    title: string;
    description: string;
    icon: string;
    features: string[];
    integration: string;
}

export const extensionModules = {
    messages: {
        title: 'Messagerie',
        description: 'Échangez avec les personnes liées à un trajet.',
        icon: 'pi pi-comments',
        features: ['Conversations liées aux réservations confirmées', 'Envoi et consultation des messages', 'Signalement ou blocage depuis une conversation'],
        integration: 'À connecter à une API de messagerie et à un système de modération.'
    },
    notifications: {
        title: 'Notifications',
        description: 'Suivez les changements importants de vos trajets.',
        icon: 'pi pi-bell',
        features: ['Nouvelle demande de réservation', 'Réponse du conducteur', 'Modification ou annulation d’un trajet'],
        integration: 'Prévoir notifications dans l’application ; push ou e-mail en évolution.'
    },
    map: {
        title: 'Carte et itinéraires',
        description: 'Visualisez le départ, la destination et les points de rencontre.',
        icon: 'pi pi-map',
        features: ['Carte du trajet', 'Points de rencontre et de dépose', 'Aperçu de l’itinéraire'],
        integration: 'Le calcul d’itinéraire s’ouvre dans Google Maps sans clé API côté application.'
    },
    reviews: {
        title: 'Évaluations',
        description: 'Partagez un avis après la réalisation d’un trajet.',
        icon: 'pi pi-star',
        features: ['Évaluer un conducteur ou un passager', 'Consulter les avis reçus', 'Modérer les avis signalés'],
        integration: 'Les avis doivent être liés à une réservation terminée.'
    },
    safety: {
        title: 'Sécurité et vérification',
        description: 'Renforcez la confiance entre les membres de la communauté.',
        icon: 'pi pi-shield',
        features: ['Vérification de l’adresse universitaire', 'Signalement d’un compte ou trajet', 'Suivi du traitement des incidents'],
        integration: 'Signalements de comptes ou de trajets transmis à la file de modération administrateur.'
    },
    payments: {
        title: 'Partage des frais',
        description: 'Consultez la participation aux frais d’un trajet.',
        icon: 'pi pi-wallet',
        features: ['Afficher le montant demandé par place', 'Consulter le statut de paiement', 'Retrouver l’historique des participations'],
        integration: 'Les dépenses sont saisies par le conducteur et réparties selon les places confirmées ; aucun paiement réel n’est effectué.'
    },
    favorites: {
        title: 'Favoris et alertes',
        description: 'Enregistrez vos itinéraires et retrouvez plus facilement les trajets recherchés.',
        icon: 'pi pi-heart',
        features: ['Enregistrer un itinéraire favori', 'Créer une alerte de recherche', 'Gérer ou supprimer ses alertes'],
        integration: 'Les alertes nécessitent une sauvegarde et un service de notification.'
    },
    vehicles: {
        title: 'Mes véhicules',
        description: 'Gérez les véhicules utilisés pour vos trajets.',
        icon: 'pi pi-car',
        features: ['Ajouter ou modifier un véhicule', 'Définir le nombre de places passagers', 'Choisir un véhicule lors de la publication'],
        integration: 'Les véhicules doivent être associés au profil conducteur.'
    },
    recurring: {
        title: 'Trajets réguliers',
        description: 'Préparez des trajets récurrents pour vos journées de cours ou de travail.',
        icon: 'pi pi-calendar-plus',
        features: ['Définir les jours de répétition', 'Choisir une date de fin', 'Modifier ou suspendre la récurrence'],
        integration: 'Les trajets sont publiés automatiquement sur un horizon glissant de 14 jours.'
    },
    statistics: {
        title: 'Statistiques',
        description: 'Suivez l’activité de covoiturage de votre compte ou du campus.',
        icon: 'pi pi-chart-bar',
        features: ['Trajets réalisés et places partagées', 'Activité des conducteurs', 'Vue agrégée pour l’administration'],
        integration: 'Les indicateurs seront calculés à partir des trajets et réservations enregistrés.'
    },
    campuses: {
        title: 'Gestion des campus',
        description: 'Administrez les établissements et les lieux de rencontre proposés.',
        icon: 'pi pi-building',
        features: ['Ajouter ou modifier un campus', 'Gérer les points de rendez-vous', 'Activer ou désactiver un lieu'],
        integration: 'Réservé à l’administrateur et à connecter au référentiel des campus.'
    }
} satisfies Record<string, ExtensionModuleDefinition>;

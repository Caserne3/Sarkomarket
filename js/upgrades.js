export const UPGRADES = {
    'cashier': {
        name: 'Caissier Stagiaire',
        baseCost: 15,
        baseIncome: 1.0,
        description: 'Un stagiaire qui scanne lentement mais sûrement. (+1 €/s)',
        costScaling: 1.15
    },
    'auto_checkout': {
        name: 'Caisse Automatique',
        baseCost: 1100,
        baseIncome: 12.0,
        description: 'Une machine qui ne se plaint jamais. (+12 €/s)',
        costScaling: 1.15
    },
    'drive_thru': {
        name: 'Le Drive',
        baseCost: 12000,
        baseIncome: 45.0,
        description: 'Les clients ne sortent même plus de leur voiture. Scan à la volée ! (+45 €/s)',
        costScaling: 1.15
    },
    'logistic_robot': {
        name: 'Robot Logistique',
        baseCost: 130000,
        baseIncome: 260.0,
        description: 'Un robot Kiva qui range les rayons à 20km/h. Bip boup. (+260 €/s)',
        costScaling: 1.15
    },
    'dark_store': {
        name: 'Réseau Dark Stores',
        baseCost: 1400000,
        baseIncome: 1400.0,
        description: 'Des magasins fantômes sans clients. Livraison par drone en 3 minutes. (+1 400 €/s)',
        costScaling: 1.15
    },
    'neuromarketing': {
        name: 'Centre de Neuromarketing',
        baseCost: 20000000,
        baseIncome: 7800.0,
        description: 'On hacke le cerveau des clients pour qu\'ils achètent en dormant. (+7 800 €/s)',
        costScaling: 1.15
    },
    'quantum_replicator': {
        name: 'Réplicateur Quantique',
        baseCost: 330000000,
        baseIncome: 44000.0,
        description: 'Matérialise les produits directement dans la poche du client. La magie de la science. (+44 000 €/s)',
        costScaling: 1.15
    },
    'pricing_algo': {
        name: 'Algorithme de Pricing',
        baseCost: 2000,
        baseIncome: 0,
        description: "Optimise les prix en temps réel. Augmente la valeur de TOUS les scans de +10% (cumulable).",
        costScaling: 2.2,
        isGlobalMultiplier: true
    }
};

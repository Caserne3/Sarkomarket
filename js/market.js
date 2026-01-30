import { ITEMS } from './items.js';

export class Market {
    constructor() {
        this.unlockedItems = ['01']; // Start with Mangue
    }

    getUnlockedItems() {
        return [...this.unlockedItems];
    }

    isUnlocked(itemId) {
        return this.unlockedItems.includes(itemId);
    }

    getUnlockCost(itemId) {
        const item = ITEMS[itemId];
        return item ? item.unlockCost : Infinity;
    }

    canAfford(itemId, money) {
        return money >= this.getUnlockCost(itemId);
    }

    purchaseLicense(itemId, money) {
        if (this.isUnlocked(itemId)) {
            return { success: false, message: "Déjà débloqué" };
        }

        const cost = this.getUnlockCost(itemId);
        if (money < cost) {
            return { success: false, message: "Fonds insuffisants" };
        }

        this.unlockedItems.push(itemId);
        return { success: true, cost: cost, item: ITEMS[itemId] };
    }
}

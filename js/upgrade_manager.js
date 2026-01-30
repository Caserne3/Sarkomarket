import { UPGRADES } from './upgrades.js';
import { BUFF_UPGRADES } from './buff_upgrades.js';

export class UpgradeManager {
    constructor() {
        this.owned = {}; // { id: count }
        this.ownedBuffs = []; // [buffId]

        // Initialize counts to 0
        Object.keys(UPGRADES).forEach(id => {
            this.owned[id] = 0;
        });
    }

    getAll() {
        // Convert object back to array for iterating in UI
        return Object.entries(UPGRADES).map(([id, data]) => ({
            id: id,
            ...data
        }));
    }

    getAllBuffs() {
        return Object.entries(BUFF_UPGRADES).map(([id, data]) => ({
            id: id,
            ...data
        }));
    }

    getOwnedCount(id) {
        return this.owned[id] || 0;
    }

    hasBuff(buffId) {
        return this.ownedBuffs.includes(buffId);
    }

    getCost(id) {
        const upgrade = UPGRADES[id];
        if (!upgrade) return Infinity;
        return upgrade.baseCost * Math.pow(upgrade.costScaling, this.owned[id]);
    }

    getTotalMPS() {
        let mps = 0;
        Object.entries(UPGRADES).forEach(([id, u]) => {
            let multiplier = 1;

            // Check for buffs targeting this upgrade
            Object.entries(BUFF_UPGRADES).forEach(([buffId, buff]) => {
                if (buff.targetId === id && this.ownedBuffs.includes(buffId)) {
                    multiplier *= buff.multiplier;
                }
            });

            mps += u.baseIncome * (this.owned[id] || 0) * multiplier;
        });
        return mps;
    }

    canAfford(id, money) {
        return money >= this.getCost(id);
    }

    canAffordBuff(buffId, money) {
        const buff = BUFF_UPGRADES[buffId];
        return buff && money >= buff.cost;
    }

    purchase(id, money) {
        const cost = this.getCost(id);
        if (money < cost) {
            return { success: false, message: "Fonds insuffisants" };
        }

        this.owned[id]++;
        return { success: true, cost: cost };
    }

    purchaseBuff(buffId, money) {
        if (this.ownedBuffs.includes(buffId)) {
            return { success: false, message: "Déjà acheté" };
        }

        const buff = BUFF_UPGRADES[buffId];
        if (!buff) return { success: false, message: "Inconnu" };

        if (money < buff.cost) {
            return { success: false, message: "Fonds insuffisants" };
        }

        this.ownedBuffs.push(buffId);
        return { success: true, cost: buff.cost, name: buff.name };
    }
}

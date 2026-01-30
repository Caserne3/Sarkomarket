import { parseBarcode } from './barcode.js';
import { UpgradeManager } from './upgrade_manager.js';
import { UIManager } from './ui.js';
import { Customer } from './customer.js';
import { Market } from './market.js';

export class Game {
    constructor() {
        this.money = 0;
        this.mps = 0; // Money Per Second
        this.upgradeManager = new UpgradeManager();
        this.market = new Market();
        this.ui = new UIManager();
        this.lastUpdate = performance.now();
        this.currentCustomer = null;
        this.isResetting = false; // Flag to prevent auto-save during reset

        // Spawn first customer
        this.load();
        if (!this.currentCustomer) this.nextCustomer();
    }

    start() {
        this.lastUpdate = performance.now();
        requestAnimationFrame((timestamp) => this.loop(timestamp));
        this.ui.updateCustomerUI(this.currentCustomer);
        this.ui.updateLicenseUI(this); // Initial render
        this.ui.updateShopUI(this); // Initial render of shop list

        // Auto-save every 10 seconds
        setInterval(() => this.save(), 10000);

        // Save on exit
        window.addEventListener('beforeunload', () => {
            this.save();
        });

        // Reset button
        const resetBtn = document.getElementById('reset-btn');
        if (resetBtn) {
            resetBtn.addEventListener('click', () => this.reset());
        }
    }

    reset() {
        if (confirm("ATTENTION : Vous êtes sur le point d'effacer TOUTE votre progression.\n\nÊtes-vous sûr de vouloir recommencer à zéro ?")) {
            this.isResetting = true;
            localStorage.removeItem('sarkomarket_save');
            location.reload();
        }
    }

    save() {
        if (this.isResetting) return;

        const saveState = {
            money: this.money,
            upgrades: this.upgradeManager.owned,
            ownedBuffs: this.upgradeManager.ownedBuffs,
            unlockedItems: this.market.unlockedItems,
            lastSaveTime: Date.now()
        };
        localStorage.setItem('sarkomarket_save', JSON.stringify(saveState));
    }

    load() {
        const dataStr = localStorage.getItem('sarkomarket_save');
        if (!dataStr) return;

        try {
            const data = JSON.parse(dataStr);
            if (data.money !== undefined) this.money = data.money;
            if (data.upgrades) this.upgradeManager.owned = data.upgrades;
            if (data.ownedBuffs) this.upgradeManager.ownedBuffs = data.ownedBuffs;
            if (data.unlockedItems) this.market.unlockedItems = data.unlockedItems;

            // Force re-evaluation of unlocked items for next customer
            this.nextCustomer();
        } catch (e) {
            console.error("Failed to load save:", e);
        }
    }

    loop(timestamp) {
        const dt = (timestamp - this.lastUpdate) / 1000; // Delta time in seconds
        this.lastUpdate = timestamp;

        this.update(dt);
        this.ui.updateUI(this);

        requestAnimationFrame((t) => this.loop(t));
    }

    update(dt) {
        this.mps = this.upgradeManager.getTotalMPS();
        if (this.mps > 0) {
            this.money += this.mps * dt;
        }
    }

    nextCustomer() {
        this.currentCustomer = new Customer(this.market.getUnlockedItems());
        this.ui.updateCustomerUI(this.currentCustomer);
    }

    processBarcode(code) {
        // Validate against current customer's requirement
        const required = this.currentCustomer.getCurrentRequirement();

        if (code !== required.barcode) {
            const parsed = parseBarcode(code);
            // Check if it's at least a valid structure but wrong item/code
            if (parsed.valid && parsed.item.name === required.item.name) {
                return { success: false, message: "Code valide mais pas celui demandé par le client !" };
            }
            return { success: false, message: "Code incorrect ou objet non demandé." };
        }

        // Success
        const pricingAlgoCount = this.upgradeManager.getOwnedCount('pricing_algo');
        const multiplier = Math.pow(1.1, pricingAlgoCount);
        const finalValue = required.item.value * multiplier;

        this.money += finalValue;
        const msg = `Vendu : ${required.item.name} (+${this.ui.formatNumber(finalValue)} €)`;

        // For now, 1 item per customer = customer done
        this.nextCustomer();

        return { success: true, message: msg };
    }

    buyUpgrade(upgradeId) {
        const result = this.upgradeManager.purchase(upgradeId, this.money);
        if (result.success) {
            this.money -= result.cost;
            this.ui.updateShopButtonState(this); // Update UI immediately
            return true;
        }
        return false;
    }

    buyLicense(itemId) {
        const result = this.market.purchaseLicense(itemId, this.money);

        if (result.success) {
            this.money -= result.cost;
            this.ui.updateLicenseUI(this); // Force update
            return { success: true, message: `Licence ${result.item.name} achetée !` };
        }
        return result;
    }

    buyBuff(buffId) {
        const result = this.upgradeManager.purchaseBuff(buffId, this.money);

        if (result.success) {
            this.money -= result.cost;
            this.ui.updateBuffUI(this); // Force update
            return { success: true, message: `Amélioration ${result.name} achetée !` };
        }
        return result;
    }
}

import { ITEMS } from './items.js';

export class UIManager {
    constructor() {
    }

    formatNumber(num) {
        if (num >= 1000000) {
            let val = num / 1000000;
            return parseFloat(val.toFixed(2)) + 'M';
        }
        return new Intl.NumberFormat('de-DE').format(Math.floor(num));
    }

    updateUI(game) {
        const moneyDisplay = document.getElementById('money-display');
        const mpsDisplay = document.getElementById('mps-display');

        if (moneyDisplay) moneyDisplay.textContent = this.formatNumber(game.money) + ' €';
        if (mpsDisplay) mpsDisplay.textContent = this.formatNumber(game.mps) + ' €/s';

        this.updateShopButtonState(game);
        this.updateLicenseUI(game);
        this.updateBuffUI(game);
    }

    updateCustomerUI(customer) {
        if (!customer) return;

        const req = customer.getCurrentRequirement();
        const display = document.getElementById('customer-barcode-display');
        const bubble = document.getElementById('customer-bubble');

        if (display && bubble) {
            display.textContent = req.barcode; // Show the challenge code
            bubble.textContent = `Je voudrais une ${req.item.name}, s'il vous plaît.`;
        }
    }

    updateShopUI(game) {
        const list = document.getElementById('upgrades-list');
        if (!list) return;

        if (list.children.length === 0) {
            game.upgradeManager.getAll().forEach(u => {
                const card = document.createElement('div');
                card.className = 'upgrade-card';
                card.innerHTML = `
                    <h3>${u.name}</h3>
                    <span class="upgrade-desc">${u.description}</span>
                    <span class="upgrade-cost">Coût: <span id="cost-${u.id}">0</span> €</span>
                    <div class="owned-count">Possédé: <span id="count-${u.id}">0</span></div>
                    <button id="btn-${u.id}">Acheter</button>
                `;

                const btn = card.querySelector('button');
                btn.onclick = () => {
                    game.buyUpgrade(u.id);
                };
                list.appendChild(card);
            });
        }
    }

    updateShopButtonState(game) {
        game.upgradeManager.getAll().forEach(u => {
            const btn = document.getElementById(`btn-${u.id}`);
            if (btn) {
                const cost = game.upgradeManager.getCost(u.id);
                btn.disabled = game.money < cost;

                const costDisplay = document.getElementById(`cost-${u.id}`);
                if (costDisplay) costDisplay.textContent = this.formatNumber(cost) + ' €';

                const countDisplay = document.getElementById(`count-${u.id}`);
                if (countDisplay) countDisplay.textContent = game.upgradeManager.getOwnedCount(u.id);
            }
        });
    }

    updateLicenseUI(game) {
        const list = document.getElementById('licenses-list');
        if (!list) return;

        Object.entries(ITEMS).forEach(([id, item]) => {
            const cardId = `lic-card-${id}`;
            let card = document.getElementById(cardId);
            const isUnlocked = game.market.isUnlocked(id);
            const isFree = item.unlockCost === 0;

            if (isUnlocked || isFree) {
                if (card) card.remove();
                return;
            }

            if (!card) {
                card = document.createElement('div');
                card.id = cardId;
                card.className = 'upgrade-card';
                card.innerHTML = `
                    <h3>Licence: ${item.name}</h3>
                    <span class="upgrade-desc">Permet de vendre des ${item.name}s. (Prix: ${this.formatNumber(item.value)}€)</span>
                    <span class="upgrade-cost">${this.formatNumber(item.unlockCost)} €</span>
                    <button id="btn-lic-${id}">Acheter</button>
                `;

                const btn = card.querySelector('button');
                btn.onclick = () => {
                    game.buyLicense(id);
                };

                list.appendChild(card);
            }

            const btn = document.getElementById(`btn-lic-${id}`);
            if (btn) {
                const canAfford = game.market.canAfford(id, game.money);
                btn.disabled = !canAfford;
            }
        });
    }

    updateBuffUI(game) {
        const list = document.getElementById('buffs-list');
        if (!list) return;

        game.upgradeManager.getAllBuffs().forEach(buff => {
            const parentCount = game.upgradeManager.getOwnedCount(buff.targetId);

            if (parentCount <= 0) {
                const existingCard = document.getElementById(`buff-card-${buff.id}`);
                if (existingCard) existingCard.remove();
                return;
            }

            const cardId = `buff-card-${buff.id}`;
            let card = document.getElementById(cardId);
            const isOwned = game.upgradeManager.hasBuff(buff.id);

            if (isOwned) {
                if (card) card.remove();
                return;
            }

            if (!card) {
                card = document.createElement('div');
                card.id = cardId;
                card.className = 'upgrade-card';
                card.innerHTML = `
                    <h3>${buff.name} ${buff.icon || ''}</h3>
                    <span class="upgrade-desc">${buff.description}</span>
                    <span class="upgrade-cost">${this.formatNumber(buff.cost)} €</span>
                    <button id="btn-buff-${buff.id}">Acheter</button>
                `;

                const btn = card.querySelector('button');
                btn.onclick = () => {
                    game.buyBuff(buff.id);
                };

                list.appendChild(card);
            }

            const btn = document.getElementById(`btn-buff-${buff.id}`);
            if (btn) {
                const canAfford = game.upgradeManager.canAffordBuff(buff.id, game.money);
                btn.disabled = !canAfford;
            }
        });
    }
}

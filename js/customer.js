import { ITEMS } from './items.js';
import { generateBarcode } from './barcode.js';

export class Customer {
    constructor(availableItemIds = ['01']) {
        this.items = [];
        this.generate(availableItemIds);
    }

    generate(availableItemIds) {
        // Simple logic: Pick 1 random item type from available ones
        // In the future: Multiple items
        console.log("Generating customer from pool:", availableItemIds);
        const randomKey = availableItemIds[Math.floor(Math.random() * availableItemIds.length)];
        const item = ITEMS[randomKey];

        const barcode = generateBarcode(randomKey);

        this.items.push({
            item: item,
            barcode: barcode
        });
    }

    getCurrentRequirement() {
        // Returns the first item that hasn't been scanned
        // For now we just return the first one as we only have 1 item per customer
        return this.items[0];
    }
}

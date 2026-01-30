import { ITEMS } from './items.js';

export function parseBarcode(code) {
    // Basic validation: Must be at least "ID-"
    if (code.length < 3 || !code.includes('-')) {
        return { valid: false, reason: "Format invalide" };
    }

    const parts = code.split('-');
    const id = parts[0];
    const item = ITEMS[id];

    if (!item) {
        return { valid: false, reason: `Objet inconnu (ID: ${id})` };
    }

    const idVal = parseInt(id, 10);

    if (idVal >= 6) {
        // Format: ID-XXXXXX-XXX (3 parts total)
        if (parts.length !== 3) {
            return { valid: false, reason: `Format invalide pour ${item.name} (Attendu: ID-XXXXXX-XXX)` };
        }
        if (!/^\d{6}$/.test(parts[1]) || !/^\d{3}$/.test(parts[2])) {
            return { valid: false, reason: `Format invalide pour ${item.name} (Segments incorrects)` };
        }
    } else if (idVal >= 4) {
        // Format: ID-XXXX-X (3 parts total)
        if (parts.length !== 3) {
            return { valid: false, reason: `Format invalide pour ${item.name} (Attendu: ID-XXXX-X)` };
        }
        if (!/^\d{4}$/.test(parts[1]) || !/^\d{1}$/.test(parts[2])) {
            return { valid: false, reason: `Format invalide pour ${item.name} (Segments incorrects)` };
        }
    } else {
        // Format: ID-RANDOM (2 parts)
        if (parts.length !== 2) {
            return { valid: false, reason: `Format invalide pour ${item.name} (Attendu: ID-X...)` };
        }
        // Length of random part must match the numeric ID
        const regex = new RegExp(`^\\d{${idVal}}$`);
        if (!regex.test(parts[1])) {
            return { valid: false, reason: `Format invalide pour ${item.name} (Attendu: ${idVal} chiffres)` };
        }
    }

    return {
        valid: true,
        item: item
    };
}

export function generateBarcode(itemId) {
    const item = ITEMS[itemId];
    if (!item) return null;

    const idVal = parseInt(itemId, 10);

    const generateDigits = (count) => {
        let str = '';
        for (let i = 0; i < count; i++) {
            str += Math.floor(Math.random() * 10);
        }
        return str;
    };

    if (idVal >= 6) {
        // ID-XXXXXX-XXX
        return `${itemId}-${generateDigits(idVal)}-${generateDigits(3)}`;
    } else if (idVal >= 4) {
        // ID-XXXX-X
        return `${itemId}-${generateDigits(idVal)}-${generateDigits(1)}`;
    } else {
        // ID-Length
        return `${itemId}-${generateDigits(idVal)}`;
    }
}

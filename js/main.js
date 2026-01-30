import { Game } from './game.js';

const game = new Game();

// Shop UI is initialized by game.start() -> game.updateShopUI()

function logMessage(msg, type = 'info') {
    const log = document.getElementById('scan-history');
    const entry = document.createElement('div');
    entry.className = `log-entry ${type}`;
    entry.textContent = `[${new Date().toLocaleTimeString()}] ${msg}`;
    log.prepend(entry);

    // Limit history
    if (log.children.length > 20) {
        log.lastChild.remove();
    }
}

// Event Listeners
document.getElementById('scan-btn').addEventListener('click', () => {
    const input = document.getElementById('barcode-input');
    const code = input.value.trim();
    const feedback = document.getElementById('scan-feedback');

    if (!code) return;

    const result = game.processBarcode(code);

    if (result.success) {
        feedback.textContent = result.message;
        feedback.className = 'feedback success';
        logMessage(result.message, 'success');
        input.value = ''; // Clear input on success
    } else {
        feedback.textContent = result.message;
        feedback.className = 'feedback error';
        logMessage(`Jeu: ${result.message}`, 'error');
    }

    input.focus();
});

// Allow Enter key to scan
document.getElementById('barcode-input').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        document.getElementById('scan-btn').click();
    }
});

// Start
game.start();

const state = {
    gold: 120,
    lives: 10,
    wave: 0,
    selectedTower: 'basic',
    towers: [],
    enemies: [],
    spawning: false,
    gameOver: false
};

function getCell(row, col) {
    return document.querySelector(
        `#board .cell[data-row="${row}"][data-col="${col}"]`
    );
}

function updateUI() {
    const goldEl = document.getElementById('gold');
    const livesEl = document.getElementById('lives');
    const waveEl = document.getElementById('wave');

    if (goldEl) goldEl.textContent = Math.floor(state.gold);
    if (livesEl) livesEl.textContent = state.lives;
    if (waveEl) waveEl.textContent = state.wave;
}

function showModal(text) {
    state.gameOver = true;

    const modal = document.getElementById('modal');
    const title = document.getElementById('modal-title');

    if (title) title.textContent = text;
    if (modal) modal.classList.remove('hidden');
}
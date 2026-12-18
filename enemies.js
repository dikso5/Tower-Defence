const MAP = [
    [1, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    [1, 1, 1, 1, 0, 0, 0, 0, 0, 0],
    [0, 0, 0, 1, 0, 0, 0, 0, 0, 0],
    [0, 1, 1, 1, 0, 1, 1, 1, 1, 0],
    [0, 1, 0, 0, 0, 1, 0, 0, 1, 0],
    [0, 1, 1, 1, 1, 1, 0, 0, 1, 0],
    [0, 0, 0, 0, 0, 0, 0, 0, 1, 0],
    [0, 0, 1, 1, 1, 1, 1, 1, 1, 0],
    [0, 0, 1, 0, 0, 0, 0, 0, 0, 0],
    [0, 0, 1, 1, 1, 1, 1, 1, 1, 2]
];

const PATH = [
  { row: 0, col: 0 },
  { row: 1, col: 0 }, { row: 1, col: 1 }, { row: 1, col: 2 }, { row: 1, col: 3 },
  { row: 2, col: 3 },
  { row: 3, col: 3 }, { row: 3, col: 2 }, { row: 3, col: 1 },
  { row: 4, col: 1 },
  { row: 5, col: 1 }, { row: 5, col: 2 }, { row: 5, col: 3 }, { row: 5, col: 4 }, { row: 5, col: 5 },
  { row: 4, col: 5 },
  { row: 3, col: 5 }, { row: 3, col: 6 }, { row: 3, col: 7 }, { row: 3, col: 8 },
  { row: 4, col: 8 }, { row: 5, col: 8 }, { row: 6, col: 8 }, { row: 7, col: 8 },
  { row: 7, col: 7 }, { row: 7, col: 6 }, { row: 7, col: 5 }, { row: 7, col: 4 }, { row: 7, col: 3 }, { row: 7, col: 2 },
  { row: 8, col: 2 },
  { row: 9, col: 2 }, { row: 9, col: 3 }, { row: 9, col: 4 }, { row: 9, col: 5 }, { row: 9, col: 6 }, { row: 9, col: 7 }, { row: 9, col: 8 }, { row: 9, col: 9 }
];

const ENEMY_TYPES = {
    normal: { icon: '👾', hp: 100, speed: 1, reward: 10 },
    fast: { icon: '⚡️', hp: 60, speed: 2, reward: 15 },
    tank: { icon: '🛡', hp: 300, speed: 0.5, reward: 25 }
};

const WAVES = [
    ['normal', 'normal', 'normal', 'normal', 'normal', 'normal'],
    ['normal', 'normal', 'fast', 'normal', 'fast', 'fast', 'normal'],
    ['fast', 'fast', 'tank', 'normal', 'normal', 'tank', 'fast', 'normal'],
    ['tank', 'fast', 'fast', 'tank', 'fast', 'tank', 'tank', 'fast', 'fast', 'fast', 'tank'],
    ['tank', 'tank', 'fast', 'fast', 'tank', 'tank', 'fast', 'tank', 'tank', 'tank', 'tank', 'tank', 'tank']
];

function getCellEl(row, col) {
    return document.querySelector(`.cell[data-row="${row}"][data-col="${col}"]`);
}

function renderMap() {
    const board = document.getElementById('board');
    board.innerHTML = '';
    for (let row = 0; row < 10; row++) {
        for (let col = 0; col < 10; col++) {
            const cell = document.createElement('div');
            cell.classList.add('cell');
            cell.dataset.row = row;
            cell.dataset.col = col;
            if (MAP[row][col] === 0) cell.classList.add('grass');
            else if (MAP[row][col] === 1) cell.classList.add('road');
            else if (MAP[row][col] === 2) {
                cell.classList.add('base');
                cell.textContent = '🏰';
            }
            board.appendChild(cell);
        }
    }
}

function startWave() {
    if (state.spawning || state.wave >= WAVES.length) return;
    document.getElementById('start-btn').disabled = true;
    const waveEnemies = WAVES[state.wave];
    state.wave++;
    state.spawning = true;
    if (typeof updateUI === 'function') updateUI();

    let index = 0;
    const spawnInterval = setInterval(() => {
        const typeKey = waveEnemies[index];
        const template = ENEMY_TYPES[typeKey];
        const startCell = getCellEl(PATH[0].row, PATH[0].col);

        const el = document.createElement('div');
        el.className = 'enemy';
        el.innerHTML = `${template.icon}<div class="hp-bar"><div class="hp-fill" style="width: 100%"></div></div>`;
        startCell.appendChild(el);

        state.enemies.push({
            type: typeKey,
            hp: template.hp,
            maxHp: template.hp,
            speed: template.speed,
            reward: template.reward,
            pathIndex: 0,
            progress: 0,
            slowTicks: 0,
            el
        });

        index++;
        if (index >= waveEnemies.length) {
            clearInterval(spawnInterval);
            state.spawning = false;
        }
    }, 1000);
}

function moveEnemies() {
    for (let i = state.enemies.length - 1; i >= 0; i--) {
        const enemy = state.enemies[i];
        let currentSpeed = enemy.speed;

        if (enemy.slowTicks > 0) {
            currentSpeed *= 0.5;
            enemy.slowTicks--;
        }

        enemy.progress += currentSpeed;

        if (enemy.progress >= 1) {
            enemy.progress -= 1;
            enemy.pathIndex++;

            if (enemy.pathIndex >= PATH.length) {
                enemy.el.remove();
                state.enemies.splice(i, 1);
                state.lives--;
                if (typeof updateUI === 'function') updateUI();
                if (state.lives <= 0) {
                    showModal('Поражение!');
                    return;
                }
            } else {
                const nextPos = PATH[enemy.pathIndex];
                const nextCell = getCellEl(nextPos.row, nextPos.col);
                if (nextCell) nextCell.appendChild(enemy.el);
            }
        }
    }
}

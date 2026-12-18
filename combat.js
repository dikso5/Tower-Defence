let combatIntervalId = null;

function getTowerRange(tower) {
  if (typeof tower.range === 'number') return tower.range;
  if (typeof tower.radius === 'number') return tower.radius;
  return 2;
}

function getTowerFireRate(tower) {
  if (typeof tower.fireRate === 'number') return tower.fireRate;
  if (typeof tower.attackspeed === 'number') return tower.attackspeed;
  return 1;
}

function findTarget(tower) {
  const range = getTowerRange(tower);
  let closestEnemy = null;
  let minDistance = Infinity;

  for (let i = 0; i < state.enemies.length; i++) {
    const enemy = state.enemies[i];
    if (enemy.hp <= 0) continue;

    const distance = Math.hypot(enemy.row - tower.row, enemy.col - tower.col);
    if (distance <= range && distance < minDistance) {
      minDistance = distance;
      closestEnemy = enemy;
    }
  }

  return closestEnemy;
}

function updateEnemyHpBar(enemy) {
  if (!enemy.el) return;
  const hpFill = enemy.el.querySelector('.hp-fill') || enemy.el.querySelector('.hp-bar-fill');
  if (hpFill) {
    const percent = Math.max(0, (enemy.hp / enemy.maxHp) * 100);
    hpFill.style.width = `${percent}%`;
  }
}

function flashEffect(el, className, duration = 200) {
  if (!el) return;
  el.classList.add(className);
  setTimeout(() => {
    if (el && el.classList) {
      el.classList.remove(className);
    }
  }, duration);
}

function removeEnemyAt(index) {
  const enemy = state.enemies[index];
  if (!enemy) return;

  if (enemy.el && enemy.el.parentNode) {
    enemy.el.parentNode.removeChild(enemy.el);
  }
  state.enemies.splice(index, 1);
}

function syncEnemiesState() {
  for (let i = 0; i < state.enemies.length; i++) {
    const enemy = state.enemies[i];
    if (typeof PATH !== 'undefined' && PATH[enemy.pathIndex]) {
      enemy.row = PATH[enemy.pathIndex].row;
      enemy.col = PATH[enemy.pathIndex].col;
    }
    if (enemy.el && enemy.slowTicks <= 0) {
      enemy.el.classList.remove('slowed');
    }
  }
}

function shootTarget(tower, enemy) {
  enemy.hp -= tower.damage;
  updateEnemyHpBar(enemy);

  if (tower.slow) {
    enemy.slowTicks = 100;
    if (enemy.el) enemy.el.classList.add('slowed');
  }

  const towerCell = getCell(tower.row, tower.col);
  flashEffect(towerCell, 'shooting', 200);
  flashEffect(enemy.el, 'hit', 200);
}

function checkWaveEnd() {
  if (state.gameOver) return;

  const startBtn = document.getElementById('start-btn');
  const totalWaves = typeof WAVES !== 'undefined' && Array.isArray(WAVES) ? WAVES.length : 0;

  if (!state.spawning && state.enemies.length === 0 && state.wave > 0) {
    if (totalWaves > 0 && state.wave >= totalWaves) {
      showModal('Победа!');
    } else if (startBtn) {
      startBtn.disabled = false;
    }
  }
}

function combatTick() {
  if (state.gameOver) {
    if (combatIntervalId !== null) {
      clearInterval(combatIntervalId);
      combatIntervalId = null;
    }
    return;
  }

  if (typeof moveEnemies === 'function') {
    moveEnemies();
  }
  syncEnemiesState();

  if (state.gameOver) return;

  for (let i = 0; i < state.towers.length; i++) {
    const tower = state.towers[i];

    if (typeof tower.cooldown !== 'number') {
      tower.cooldown = 0;
    }
    if (tower.cooldown > 0) {
      tower.cooldown -= 1;
    }

    if (tower.cooldown <= 0) {
      const target = findTarget(tower);
      if (target) {
        shootTarget(tower, target);
        const rate = Math.max(1, getTowerFireRate(tower));
        tower.cooldown = Math.max(1, Math.round(4 / rate));
      }
    }
  }

  for (let i = state.enemies.length - 1; i >= 0; i--) {
    const enemy = state.enemies[i];
    if (enemy.hp <= 0) {
      const reward = enemy.reward || 0;
      removeEnemyAt(i);
      state.gold += reward;
      updateUI();
    }
  }

  checkWaveEnd();
}

function initGame() {
  if (typeof renderMap === 'function') renderMap();
  if (typeof initShop === 'function') initShop();
  updateUI();

  const startBtn = document.getElementById('start-btn');
  if (startBtn && typeof startWave === 'function') {
    startBtn.addEventListener('click', startWave);
  }

  const restartBtn = document.getElementById('restart-btn');
  if (restartBtn) {
    restartBtn.addEventListener('click', () => location.reload());
  }

  combatIntervalId = setInterval(combatTick, 500);
}

document.addEventListener('DOMContentLoaded', initGame);

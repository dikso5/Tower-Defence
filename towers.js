const TOWER_TYPES={
    basic :{
        emodji: '🏹',
        price: 50,
        damage: 20,
        radius: 2,
        attackspeed: 2
    },
    ice:{
        emodji: '❄️',
        price: 70,
        damage: 10,
        radius: 2,
        attackspeed: 2,
        slow: true
    },
    sniper:{
        emodji: '🎯',
        price: 100,
        damage: 50,
        radius: 4,
        attackspeed: 4
    }
}
function initShop(){
    const shop=document.getElementById("shop")
    const cards=shop.querySelectorAll(".tower-card")
    cards.forEach(function (card){
        card.addEventListener("click",function(){
            const towerType=card.dataset.towerType
            state.selectedTower=towerType
            cards.forEach(function(item){
                item.classList.remove("selected")
            })
            cards.classList.add("selected");
        })
    })
}
function initBoard(){
    board=document.getElementById("board")
    board.addEventListener("click",function(event){
        const cell=event.target.closest(".cell")
        if(!cell){
            return
        }
        const row=Number(cell.dataset.row)
        const col=Number(cell.dataset.col)

        const tower=state.towers.find(function(item){
            return item.row===row && item.col===col;
        })
        if (tower){
            if(tower.level===1){
                const upgradePrice=tower.price/2
                if(state.gold<upgradePrice){
                    return
                }
                state.gold-=upgradePrice
                tower.damage=tower.damage*1.5
                tower.level=2
                cell.classList.add('upgrade')
                updateUI()
            }
            return
        }
        if(!cell.classList.contains('grass')){
            return
        }
        const type=TOWER_TYPES[state.selectedTower]
        if(!type){
            return
        }
        if(state.gold<type.price){
            return
        }
        state.gold-=type.price
        const newTower={
            row: row,
            col: col,
            type: state.selectedTower,
            emodji: type.emodji,
            price: type.price,
            damage: type.damage,
            radius: type.radius,
            attackspeed: type.attackspeed,
            slow: type.slow || false,
            level: 1
        }
        state.towers.push(newTower)
        cell.textContent=type.emodji;
        updateUI();
    })
}
function initSell(){
    const board=document.getElementById("board")
    board.addEventListener("contextmenu",function(event){
        event.preventDefault()
        const cell=event.target.closest(".cell")
        if(!cell){
            return
        }
        const row=Number(cell.dataset.row)
        const col=Number(cell.dataset.col)
        const TowerIndex=state.towers.findIndex(function(tower){
            return tower.row===row && tower.col===col
        })
        if(TowerIndex===-1){
            return
        }
        const tower=state.towers[TowerIndex]
        const sellprice=tower.price*0.5
        state.gold+=sellprice
        state.towers.splice(TowerIndex,1)
        cell.textContent='';
        cell.classList.remove("upgraded")
        updateUI()

    })
}

function Rangeattack(){
    const board=document.getElementById("board")
    board.addEventListener("mouseover", function(event){
        const cell=event.target.closest(".cell")
        if(!cell){
            return
        }
        const row=Number(cell.dataset.row)
        const col=Number(cell.dataset.col)
        const tower=state.towers.find(function(tower){
            return tower.row===row && tower.col===col
        })
        if(!tower){
            return
        }
        const cells=board.querySelectorAll(".cell")
        cells.forEach(function(othercell){
            const otherRow=Number(othercell.dataset.row)
            const otherCol=Number(othercell.dataset.col)
            const distance=Math.hypot(
                otherRow-tower.row,
                otherCol-tower.col

            )
            if(distance<=tower.range){
                othercell.classList.add("in-range")
            }
        })
    })
    board.addEventListener("mouseout",function(event){
        const cell=event.target.closest(".cell")
        if(!cell){
            return
        }
        const cells=board.querySelectorAll(".cell")
        cells.forEach(function(othercell){
            othercell.classList.remove('in-range') // добавить в ксс класс .in-range
        })
    })
}

initShop()
initBoard()
initSell()
Rangeattack()

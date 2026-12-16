addLayer("p", {
    name: "???",
    symbol: "!",
    resource: "сигнал",
    startData() {
    return {
        unlocked: true,
        points: new Decimal(0),
        upgrades: [],
    };
},

    color: "#ff0000",                       // The color for this layer, which affects many elements.            // The name of this layer's main prestige resource.
    row: 0,                                 // The row this layer is on (0 is the first row).

    baseResource: "деградация",                 // The name of the resource your prestige gain is based on.
    baseAmount() { return player.points },  // A function to return the current amount of baseResource.

    requires() {
        let lol = new Decimal(0)
        if (hasUpgrade("s", 12))
            if (hasUpgrade("p", 12))
                lol = lol.add(2)
         if (hasMilestone("s", 1))
            lol = lol.add(1)
        return new Decimal(10).sub(lol);
         },           
                                            // Also the amount required to unlock the layer.

    type: "normal",                         // Determines the formula used for calculating prestige currency.
    exponent: 0.0,                          // "normal" prestige gain is (currency^exponent).
   
upgrades: {
    11: {
        title: "1 стадия",
        description: "Умножает деградацию в зависимости от сигнала",
        cost: new Decimal(1),
        effect() {
            let yxy = 0
            if (hasUpgrade("s", 11))
                yxy = 0.01
            return new Decimal(0.95).sub(yxy).pow(player.p.points);
        },
        effectDisplay() {
            return format(this.effect()) + "x";
        },
    },
    12: {
        title() {
            if (hasUpgrade("s", 12))
                return "рвота"
            else 
                return "переход"
        },
        description() {
            if (hasUpgrade("s", 12))
                return "И да, я не шутил! Ты ДОЛЖЕН теперь каждый раз это улучшение ПОКУПАТЬ! Но в качестве компенсации - -2 базовой цены за покупку!"
            else 
                return "Открывает новый слой"
        },
        cost: new Decimal(10),
        unlocked() {
       return hasUpgrade(this.layer, 11);
    },
        onPurchase() {
            player.b.unlocked = true
        },
    },
},

doReset(resettingLayer) {
    let keptUpgrades = [];
    if (hasMilestone("b", 0) && hasUpgrade(this.layer, 11)) {
        keptUpgrades.push(11);
    }

    if (layers[resettingLayer].row > this.row) {
        layerDataReset(this.layer, []);

        if (keptUpgrades.length > 0) {
            player[this.layer].upgrades = keptUpgrades;
        }
    }
},


    gainMult() {                            // Returns your multiplier to your gain of the prestige resource.
        let x = new Decimal(1);

    if (hasUpgrade("s", 11))
        x = x.times(2);

    return x;
},

    gainExp() {                             // Returns your exponent to your gain of the prestige resource.
        return new Decimal(1)
    },

    layerShown() { return true }            // Returns a bool for if this layer's node should be visible in the tree.

})

addLayer("b", {
    name: "???",
    symbol: "!!",
    position: 1,
    row: 1,
    color: "#ce0303",
    resource: "звоночек",
    baseResource: "сигнал",
    branches: ["p", "c"],
    baseAmount() { 
        return player.p.points 
    },
    requires() {
        let y = new Decimal(1)

    if (hasUpgrade("s", 13)) {
         y = new Decimal(player.c.points);
    }

    let x = new Decimal(10).add(
        hasMilestone("b", 2)
            ? player.b.points.div(10).floor()
            : 0
    );

    let z = new Decimal(0)
    if (hasMilestone("s", 1))
        z = z.add(1)

    if (hasUpgrade("s", 12) && !hasUpgrade("p", 12) || hasUpgrade("s", 21) && !hasMilestone("c", 0)) 
        return new Decimal("1.89e308");

    return x.add(y.max(1).log(2).floor()).sub(z);
},
    type: "normal",
    exponent: 0.5,


    milestones: {
    0: {
        requirementDescription: "1-ый звоночек(вторая стадия)",
        mult() {
            let y = new Decimal(0);
    if (hasMilestone(this.layer, 1)) {
        y = player[this.layer].points.div(5).floor().mul(0.01);
    }

    return new Decimal(0.95).sub(y).pow(player[this.layer].points);
},
        effectDescription() {
            return "Первые звоночки! Каждый звоночек создаёт 0.95x к деградации (переумножаемо!): " + format(this.mult()) + "x.";
        },
        done() {
            return player[this.layer].points.gte(1);
        },
    },
1: {
    requirementDescription: "5-ый звоночек (ухудшение)",
    effectDescription() {
        let y = new Decimal(0);
    if (hasMilestone(this.layer, 1)) {
        y = player.b.points.div(5).floor().mul(0.01);
    }
        return "звоночик стали больше! Каждый 5-ый звоночек уменьшает формулу стадии 2 на: " + format(y) + "-";
    },
    done() {
        return player.b.points.gte(5);
    },
},
2: {
    requirementDescription: "10-ый звоночек(поход к врачу)",
    effectDescription() {
        return "Вы узнали от врача, что у вас первые симптомы! Но какие не сказал, так как подчерк неразборчив... А так же неприятный сюрприз: иммунитет просыпается..."
    },

    done() {
        return player.b.points.gte(10);
    },

    onComplete() {
            player.s.unlocked = true; 
        },
}
},

upgrades: {
    11: {
        title: "кашлянуть",
        description: "после кашля +1 к звоночку! Никаких НО!!!! ",
        cost: new Decimal(5),
        unlocked() {
        return hasUpgrade("s", 14);
       },
    },
},

    startData() { return {
        unlocked: false,
        points: new Decimal(0),
    }},

    gainMult() {  
        let lev = new Decimal(1);

        if (hasUpgrade("b", 11))
            lev = lev.add(1);

        return lev;             // Factor in any bonuses multiplying gain here.
    },
    gainExp() {                             // Returns your exponent to your gain of the prestige resource.
        return new Decimal(1)
    },

    layerShown() {
        return player[this.layer].unlocked;
    },
})

addLayer("s", {
    name: "???",
    symbol: "!!!",
    resource: "симптомы",
    branches: ["b", "k"],
    startData() {
    return {
        unlocked: false,
        points: new Decimal(0),
        total: new Decimal(0),
    };
},

    color: "#940000",                       // The color for this layer, which affects many elements.            // The name of this layer's main prestige resource.
    row: 2,                                 // The row this layer is on (0 is the first row).

    baseResource: "звоночек",                 // The name of the resource your prestige gain is based on.
    baseAmount() { return player.b.points },  // A function to return the current amount of baseResource.

    requires() {
        let x = new Decimal(0)
        if (hasMilestone([this.layer], 1))
            x = x.add(1)
        if (hasUpgrade("s", 22) && !hasUpgrade("k", 21))
            return new Decimal ("1.67e308")
        return new Decimal(11).sub(x)
    },
                                            // Also the amount required to unlock the layer.

    type: "normal",                         // Determines the formula used for calculating prestige currency.
    exponent: 0.5,                          // "normal" prestige gain is (currency^exponent).

    milestones: {
    0: {
        requirementDescription: "Всего 1 симптом (3 стадия)",
        effectDescription() {
            return "за последствия нужно отвечать! Тоже самое, что и со 2 стадией. Почти: " + format(new Decimal(0.95).pow(player.s.total)) + "x"
    },
    done() {
        return player.s.total.gte(1)
    }
    },

    1: {
        requirementDescription: "Всего 4 симптома (облегчение проникновения)",
        effectDescription() {
            return "Из за симптовом все базовые цены (на этом этапе развития) уменьшились на 1! И никаких НО?"
    },
    done() {
        return player.s.total.gte(4)
    }
    },
},

    upgrades: {
    11: {
        title() {
            if (hasUpgrade("s", 11))
                return "слабость"
            else 
                return "????????"
        },
        description() {
            if (hasUpgrade("s", 11))
                return "Умножает (сигнал) в 2 раза! Но уменьшает формулу стадии 1 до 0.94x."
            else
                return "???????? ???????? ? ? ????? ?? ???????? ??????? ?????? ? ?? ?????"
        },
        cost: new Decimal(1),
    },
    12: {
        title() {
            if (hasUpgrade("s", 12))
                return "тошнота"
            else 
                return "???????"
        },
        description() {
            if (hasUpgrade("s", 12))
                return "Помнишь (переход)? Из за тошноты он изменился на (рвоту)! Если не купишь его, то дальше не продвинешься!! Хехе)"
            else
                return "??????? ?????????? ?? ?? ??????? ?? ????????? ?? ???????? ???? ?? ?????? ???? ?? ?????? ?? ?????????????? ?????"
        },
        cost: new Decimal(1),
    },

13: {
        title() {
            if (hasUpgrade("s", 13))
                return "сопли"
            else 
                return "?????"
        },
        description() {
            if (hasUpgrade("s", 13))
                return "И вы думаете : (как я могу ещё усложнить начальный этап c помощью соплей?)"
            else
                return "? ?? ??????? ? ???? ? ???? ??? ????????? ????????? ???? ? ??????? ????????"
        },
        cost: new Decimal(1),
        onPurchase() {
            player.c.unlocked = true
        },
    },

14: {
        title() {
            if (hasUpgrade("s", 14))
                return "кашель"
            else 
                return "??????"
        },
        description() {
            if (hasUpgrade("s", 14))
                return "Ладно("
            else
                return "ЭТУ КНОПКУ НЕ НАЖИМАТЬ!"
        },
        cost: new Decimal(1),
    },
21: {
        title() {
            if (hasUpgrade("s", 21))
                return "Он"
            else 
                return "??"
        },
        description() {
            if (hasUpgrade("s", 21))
                return "Теперь сопли тоже требуют! 8 соплей чтобы пройти дальше, иначе никак"
            else
                return "Так как все симптомы лёгкого типа приобретены, то вместо вопроса будут небольшие загадки: Этот даёт больше прав соплей"
        },
        cost: new Decimal(1),
        unlocked() {
    return [11, 12, 13, 14].every(id =>
        hasUpgrade(this.layer, id)
    );
},
    },
22: {
        title() {
            if (hasUpgrade("s", 22))
                return "Показывал"
            else 
                return "?????????"
        },
        description() {
            if (hasUpgrade("s", 22))
                return "Конечно же новый КОНТЕНТ! Добавляет новый суб-слой, без которого не узнаешь новые симптомы!"
            else
                return "Загадка: то, что хотят многие но не хотят здесь"
        },
        cost: new Decimal(1),
        unlocked() {
    return [11, 12, 13, 14].every(id =>
        hasUpgrade(this.layer, id)
    );
},
    },
},

    gainMult() {                            // Returns your multiplier to your gain of the prestige resource.
        return new Decimal(1)               // Factor in any bonuses multiplying gain here.
    },
    gainExp() {                             // Returns your exponent to your gain of the prestige resource.
        return new Decimal(1)
    },

    layerShown() { 
     return player[this.layer].unlocked;
    },            // Returns a bool for if this layer's node should be visible in the tree.

})

addLayer("c", {
    name: "????",
    symbol: "?",
    resource: "сопли",
    startData() {
    return {
        unlocked: false,
        points: new Decimal(0),
        upgrades: [],
    };
},

    color: "#ff9100",                       // The color for this layer, which affects many elements.            // The name of this layer's main prestige resource.
    row: 0,                                 // The row this layer is on (0 is the first row).

    baseResource: "сопли",                 // The name of the resource your prestige gain is based on.
    baseAmount() { return player.c.points },  // A function to return the current amount of baseResource.

    requires: new Decimal(10),
                                            // Also the amount required to unlock the layer.

    type: "none",                         // Determines the formula used for calculating prestige currency.                         // "normal" prestige gain is (currency^exponent).


    effectDescription() {
    let v = new Decimal(1);

    if (hasUpgrade("k", 11))
        v = v.add(1);
    if (hasUpgrade("k", 12))
         v = v.times(new Decimal(1.1).pow(player.b.points));
    if (hasUpgrade("k", 13))
         v = v.times(new Decimal(0.975).pow(player.p.points));
    return "s: " +
        format(new Decimal(0.03).times(v)) +
        " соплей";
},

    update(diff) {
        let v = new Decimal(1)
        if (hasUpgrade("k", 11))
         v = v.add(1)
        if (hasUpgrade("k", 12))
         v = v.times(new Decimal(1.1).pow(player.b.points)); 
        if (hasUpgrade("k", 13))
         v = v.times(new Decimal(0.975).pow(player.p.points));
     player.c.points = player.c.points.add(
     new Decimal(0.03).times(v).times(diff) );
},

milestones: {
    0: {
        requirementDescription: "8 соплей (V2 рвота: без рвот)",
        effectDescription() {
            return "Тут даже нечего говорить"
    },
    done() {
        return hasUpgrade("s", 21) && player.c.points.gte(8)
    },
    unlocked() {
        return hasUpgrade("s", 21)
    }
}
},

    gainMult() {                            // Returns your multiplier to your gain of the prestige resource.
    return new Decimal(1);
},

    gainExp() {                             // Returns your exponent to your gain of the prestige resource.
        return new Decimal(1)
    },

    layerShown() { return player[this.layer].unlocked; }            // Returns a bool for if this layer's node should be visible in the tree.

})
addLayer("k", {
    name: "????",
    symbol: "??",
    resource: "дыхание",
    branches: ["c"],
    startData() {
    return {
        unlocked: true,
        points: new Decimal(0),
        upgrades: [],
    };
},

    color: "#d87a00",                       // The color for this layer, which affects many elements.            // The name of this layer's main prestige resource.
    row: 1,                                 // The row this layer is on (0 is the first row).

    baseResource: "сопли",                 // The name of the resource your prestige gain is based on.
    baseAmount() { return player.c.points },  // A function to return the current amount of baseResource.

    requires: new Decimal(10),
                                            // Also the amount required to unlock the layer.

    type: "normal",                      
    exponent: 0.1,                         

    upgrades: {
    11: {
        title: "Быстрые сопли!",
        description: "Умножает соплей в 2 раза",
        cost() {
            let x = ["11", "12", "13", "14"].filter(id =>
             hasUpgrade("k", id)
            ).length;
            return new Decimal(1).times(new Decimal(2).pow(x));
        }
    },
    12: {
        title: "Звоночки из соплей",
        description: "Сопли умножаются в зависимости от звоночек",
        cost() {
            let x = ["11", "12", "13", "14"].filter(id =>
             hasUpgrade("k", id)
            ).length;
            return new Decimal(1).times(new Decimal(2).pow(x));
        },
        effectDisplay() {
            let v = new Decimal(1)
            return format(v.times(new Decimal(1.1).pow(player.b.points))) + "x";
        },
    },
    13: {
        title: "Сигнал в соплях",
        description: "Сопли умножаются (но уже в негативную сторону) в зависимости от сигналов",
        cost() {
            let x = ["11", "12", "13", "14"].filter(id =>
             hasUpgrade("k", id)
            ).length;
            return new Decimal(1).times(new Decimal(2).pow(x));
        },
        effectDisplay() {
            let v = new Decimal(1)
            return format(v.times(new Decimal(0.975).pow(player.p.points))) + "x";
        },
    },
    14: {
        title: "Больше дыханий",
        description: "+1 к дыханию",
        cost() {
            let x = ["11", "12", "13", "14"].filter(id =>
             hasUpgrade("k", id)
            ).length;
            return new Decimal(1).times(new Decimal(2).pow(x));
        }
    },
    21: {
        title: "Доп. посещения к врачу",
        description: "И наконец-то открывает симптомы...",
        cost() {
            let x = ["11", "12", "13", "14"].filter(id =>
             hasUpgrade("k", id)
            ).length;
            return new Decimal(1).times(new Decimal(2).pow(x));
        },
   unlocked() {
    return [11, 12, 13, 14].every(id =>
        hasUpgrade(this.layer, id)
    );
},
    },  
},

    gainMult() { 
    let n = new Decimal(0)
    if (hasUpgrade("k", 14))
        n = n.add(1)
    return new Decimal(1).add(n)
},

    gainExp() {                             // Returns your exponent to your gain of the prestige resource.
        return new Decimal(1)
    },

    layerShown() { return hasUpgrade("s", 22) }            // Returns a bool for if this layer's node should be visible in the tree.

})
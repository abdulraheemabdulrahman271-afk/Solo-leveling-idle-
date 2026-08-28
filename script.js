let level =1;
let exp = 0;
let hp;
let maxHp;
let baseHp = 100;
let gold = 0;
let souls = 0;
let shadows = 0;
let str = 10;
let agi = 10;
let vit = 10;
let sen = 10;
let int = 10;
let mp = 100;
let inventory =[];
let equipItems={str:null, vit:null}
let isFighting = false;

function loadGame(){
    let saved = localStorage.getItem("solo4");
    if(saved){
        let data = JSON.parse(saved);
        level = data.level ?? 1;
		gold = data.gold ?? 0;
		hp = data.hp ?? 100;
		maxHp = data.maxHp ?? 100;
		exp = data.exp ?? 0;
		mp = data.mp ?? 100;
		str = data.str ?? 10;
		agi = data.agi ?? 10;
		sen = data.sen ?? 10;
		vit = data.vit ?? 10;
		int = data.int ?? 10;
		souls = data.souls ?? 0;
		shadows = data.shadows ?? 0;
		inventory=data.inventory ?? [];
		equipItems=data.equipItems ?? {str:null, vit:null};
	};
	maxHpCal(false); 
	renderShop()
	renderStore();
	update();
	logmsg("Game Loaded")
};

function saveGame(){
	let data = {level,gold,hp,maxHp,exp,mp,str,agi,sen,vit,int,souls,shadows,inventory,equipItems};
	localStorage.setItem("solo4",JSON.stringify(data))
}

function f(n){
    if(n >= 1000000000) return (n/1000000000).toFixed(2) + "B";
    if(n >= 1000000) return (n/1000000).toFixed(2) + "M";
    if(n >= 1000) return (n/1000).toFixed(1) + "K";
    return "" + n.toLocaleString("en-NG");
};

function update(){
    document.getElementById("lvl").textContent = f(level);
    document.getElementById("exp").textContent =`${exp}/${expNeeded(level)}`;
    document.getElementById("hp").textContent = `${hp}/${maxHp}`;
    document.getElementById("str").textContent = f(str);
    document.getElementById("gold").textContent = f(gold);
    document.getElementById("agi").textContent = f(agi);
    document.getElementById("vit").textContent = f(vit);
    document.getElementById("sen").textContent = f(sen);
    document.getElementById("mp").textContent = f(mp);
    document.getElementById("int").textContent = f(int);
	document.getElementById("souls").textContent = f(souls);
    document.getElementById("shadows").textContent = f(shadows);
    saveGame()
};

function maxHpCal(healFull = false){
    maxHp = baseHp + (level*15) + (vit*8);
    if(healFull)hp = maxHp;
    update();
};

function expNeeded(lev){
    return Math.floor(100 * Math.pow(lev,1.5))
};

function logmsg(text,type=""){
    let logg = document.createElement("li");
    logg.innerHTML = `[SYSTEM] ${text}`;
    document.getElementById("logs").appendChild(logg);
    document.getElementById("log").scrollTop = 99999;
    
    if(type=="lose"){
        logg.style.color="red";
    }
    if(type=="win"){
        logg.style.color="#00C853";
    }
    if(type=="wrong"){
        logg.style.color="#F44336";
    }
    if(type=="dmg"){
        logg.style.color="yellow";
    }
    if(type=="endmg"){
        logg.style.color="red";
    }
    if(type=="enter"){
        logg.style.color="#0091EA";
    }
    if(type=="kill"){
        logg.style.color="gold";
    }
    if(type=="lvl"){
        logg.style.color="#AA00FF";
    }
    if(type=="hp"){
        logg.style.color="#FF9800";
    }
    
    saveGame()
};

function levelUp(){
    while(exp >= expNeeded(level)){
        exp -= expNeeded(level);
        level++;
        str += 2;
        agi += 2;
        vit += 2;
        sen += 2;
        int += 2;
        mp += 20;
        logmsg(`LEVELED UP! You have Reached Level ${level}`,"lvl");
        maxHpCal();
        update();
       saveGame();
    }
};

function heal(){
    let healHp = 50;
    let healHp2= hp - healHp;
    if(gold < 100){
        logmsg(` Insufficient Gold (100 Gold)`,"wrong");
        return;
    };
    if(hp > maxHp){
        logmsg(`HP Full!!`,"hp");
        return;
    }
        gold -= 100;
        hp += healHp;
        if(hp>maxHp){
            hp = maxHp;
        }
        logmsg(`You Have Healed +${healHp} Hp`,"heal");
    
    //maxHpCal();
    update();
    saveGame();
};

function shops(){
    document.getElementById("shoparea").style.display="block";
}

function canShop(){
    document.getElementById("shoparea").style.display="none";
}

function stores(){
    document.getElementById("storearea").style.display="block";
}

function canStore(){
    document.getElementById("storearea").style.display="none";
}


class Shop {
    constructor(name,price,bonus,type,about,type2,sell){
        this.name=name;
        this.price=price;
        this.bonus=Number(bonus);
        this.type=type;
        this.about=about;
        this.type2=type2;
        this.sell=Number(sell)
    };
    
    buy(){
        if(gold < this.price){
            logmsg(`Insufficient Balance`,"wrong");
            update()
            return;
        }
        
        gold -= this.price;
        logmsg(`You Have Bought a ${this.name}`,"buy");
        store(this.name,this.type,this.about,this.bonus,this.type2,this.sell)
        update();
        saveGame()
    }
};

const shopItems = [
    new Shop("Sword ⚔️",15000,60,"equip","Increase ATK","str",2000),
    new Shop("Dagger  🗡️",16000,70,"equip","Increase ATK","str",2200),
    new Shop("Shield 🛡️",15000,60,"equip","Increase DEF","vit",2200),
    new Shop("Potion 💊",500,30,"use","Heals Your ","hp",20),
    new Shop("Cloth 🧥",16000,30,"equip"," Protective +DEF","vit",3000),
];
    
function renderShop(){
    document.getElementById("shop").innerHTML = shopItems.map((item,index) => `
    <div class="">
      <h4>${item.name}</h4>
      <p>+${item.bonus} ${item.type2}</p>
      <p>${item.about}</p>
      <p>🪙${item.price}</p>
      <button onclick="buyItem(${index})">BUY</button>
    </div>
    `).join("")
    update()
};

//renderShop();

function buyItem(index){
    shopItems[index].buy()
}

function store(name,type,about,bonus=0,type2,sell){
    let exist = inventory.find(item => item.name===name);
    
    if(exist){
        exist.qty++;
        logmsg(`You Owned ${exist.qty} ${name} `,"");
        renderStore()
        return
    };
    
    inventory.push({
        name:name,
        type:type,
        about:about,
        bonus:bonus,
        type2:type2,
        sell:sell,
        qty:1,
        equipped:false
    })
    renderStore();
    saveGame();
}

function renderStore(){
    let container =document.getElementById("store");
    container.innerHTML="";
    
    inventory.forEach((item,index) => {
        let store2 = document.createElement("div");
        
        if(item.type.includes("use")){
            store2.innerHTML=`
            <div class="store1">
              <h4>${item.name}</h4>
              <p>${item.about}</p>
              <p>×${item.qty}</p>
              <button onclick="use(${index})">Use</button>
              <button onclick="sells(${index})">Sell</button>
            </div>
            `
        };
        
        let btnText = item.equipped? "Unequip":"Equip";
        let btnFunc =item.equipped?`unequipItem(${index})`:`equipItem(${index})`
        
        if(item.type.includes("equip")){
             store2.innerHTML=`
            <div class="store2">
              <h4>${item.name}</h4>
              <p>${item.about}</p>
              <p>×${item.qty}</p>
              <button onclick="${btnFunc}">${btnText}</button>
              <button onclick="sells(${index})">Sell</button>
            </div>
            `
        }
        
        container.appendChild(store2)
    })
};


function equipItem(index){
    let item = inventory[index]
    
    if(equipItems[item.type2]){
        logmsg(`You Have Already Equipt ${equipItems[item.type2]}. Unequipt it First`,"wrong")
        return;
    }
    
    
   item.equipped=true;
    equipItems[item.type2] = item.name;

    if(item.type2==="str"){
        str += item.bonus;
    }
    if(item.type2==="vit"){
        vit += item.bonus;
    }
    maxHpCal();
    logmsg(`You Have Equipt ${item.name}`,"equip");
    update();
    saveGame();
    renderStore();
};

function unequipItem(index){
    let item= inventory[index];
    
    item.equipped=false;
    equipItems[item.type2] = null;
    
    if(item.type2==="str"){
        str -= item.bonus;
    }
    if(item.type2==="vit"){
        vit -= item.bonus;
    }
    maxHpCal();
    logmsg(`You Have Unequipt ${item.name}`,"equip");
    update();
    saveGame();
    renderStore();
}

function use(index){
    let item = inventory[index];
    
    item.qty--;
    logmsg(`You Have Used ${item.name}`,"equip");
    if(item.type2 ==="hp"){
        hp += item.bonus;
        if(hp > maxHp) hp = maxHp;
    }
    if(item.qty<=0){
        inventory.splice(index,1)
    }
    update();
    saveGame()
    renderStore()
}

function sells(index){
    let item = inventory[index];
    
    if(item.equipped){
        logmsg(`You cannot Sell an Item That is Already Equipt`,"wrong");
        return;
    }
    item.qty--;
    gold += Number(item.sell);
    logmsg(`You Have Sold ${item.name}`,"equip");
    if(item.qty<=0){
        inventory.splice(index,1)
    }
    
    update();
    saveGame();
    renderStore()
}

const enemies = {
	E:{
		name:["Goblin","Ant","Spider","Slime","Kobold","Baek","Rat Beast"],
        hp:[30,35,30,20,35,40,22],
        p:[15,20,17,10,20,30,11],
        exp:[15,17,30,10,20,40,11]

	},
	D:{
		name:["Blue Goblins","Giant Ants","Dire Wolf","Ice Bears","Blue Orc","Stone Golem"],
        hp:[70,80,75,90,70,120],
        p:[50,60,55,65,50,45],
        exp:[50,60,65,50,70,70]
	},
	C:{
		name:["Ogre","Python","Wyvern pup","Minotour","Lyncan","Giant Spider"],
        hp:[120,130,140,160,110,140],
        p:[80,90,85,95,75,95],
        exp:[100,110,115,120,90,120]

	},
	B:{
		name:["Giant","Wyvern","Troll","Cyclope","Kraken Tentacles","White Ant"],
        hp:[200,250,220,240,210,230],
        p:[120,150,130,140,125,120],
        exp:[200,250,220,240,210,200]
	},
	A:{
		name:["Dragonling","Basilisk","Bahemoth","Chimera","Ice Dragon","Ice Lord"],
        hp:[400,380,500,420,450,400],
        p:[200,190,220,210,230,230],
        exp:[400,380,500,420,450,400]

	},
	S:{
		name:["Ant Queen","Ant King","Baran","Golden Bahemoth","Kaisel","Dragon Knewt"],
        hp:[1200,1500,1100,2000,900,1100],
        p:[300,600,470,800,300,400],
        exp:[1200,1500,1100,2000,1000,1100]
	},
};

function genEnemies(rank){
	let data = enemies[rank];
	let count = Math.floor(Math.random() * (30-20))+25;
	let pack =[];
	
	for(let i=0; i<count; i++){
		let index = Math.floor(Math.random() * data.name.length);
		pack.push({
			name:data.name[index],
			hp:data.hp[index],
			p:data.p[index],
			exp:data.exp[index]
		});
	};
	return pack;
};

function gate(rank){
	if(rank === "D" && level < 10){
		logmsg("You Must Be At Level 10 or Above To Access a D-Rank Gate","wrong");
		return;
	};
	if(rank === "C" && level < 25){
		logmsg("You Must Be At Level 25 or Above To Access a C-Rank Gate","wrong");
		return;
	};
	if(rank === "B" && level < 45){
		logmsg("You Must Be At Level 45 or Above To Access a B-Rank Gate","wrong");
		return;
	}
	if(rank === "A" && level < 60){
		logmsg("You Must Be At Level 60 or Above To Access a A-Rank Gate","wrong");
		return;
	};
	if(rank === "S" && level < 80){
		logmsg("You Must Be At Level 80 or Above To Access a S-Rank Gate","wrong");
		return;
	}
	if(hp <=0){
	    logmsg(`HP Too Low To Enter Gate`,"lose");
	    return;
	}
	if(isFighting) return;
	isFighting = true;
	let pack = genEnemies(rank);
	
	logmsg(`You Have Entered ${rank}-Rank Gate`,"enter");
	logmsg(`You Have Encountered ${pack.length} Enemies `,"enter");
	
	let i = 0;
	let turn = setInterval(() => {
		if(hp <= 0){
			clearInterval(turn);
			isFighting = false;
			logmsg(`You Died......Gate Failed`,"lose");
			update();
			return;
		};
		if(i >= pack.length){
			clearInterval(turn);
			isFighting = false;
			logmsg(`Gate Cleared!!.`,"win");
			hp = maxHp;
			update();
			return;
		};
		
		let en = pack[i];
		
		let dmg = Math.floor(str * 2);
		en.hp -= dmg;
		logmsg(`You Dealt ${dmg} Damage to ${en.name} `,"dmg");
		
		if(en.hp <= 0){
			logmsg(`You Killed ${en.name} +${en.exp} EXP +${en.exp/2} GOLD`,"kill");
			exp += en.exp;
			gold += en.exp/2;
			soul();
			i++;
		}
		else{
			let endmg = Math.floor(en.p * (100/(100+vit)));
			logmsg(`${en.name} Dealt ${endmg} Damage To You!!`,"endmg");
			hp -= endmg;
		}
		levelUp();
		update();
	},1500)
	saveGame();
};

function soul(){
	if(level < 45){
	    return;
	};
	souls+=1;
	update();
};

function extract(){
	if(level < 45){
		logmsg(`You Must Reach Level 45 To Unlock Shadow Extraction!!.`,"wrong");
		return;
	}
	if(souls < 1){
		logmsg("Insufficient Souls","wrong");
		return;
	};
	souls--;
	shadows++;
	str ++;
    agi ++;
    vit += 4;
    sen ++;
    int += 2;
    mp += 10;
	exp += 100;
	logmsg(`You Have Arised a Shadow!!!!!.`,"shadow");
	maxHpCal();
	update();
	saveGame()
}

document.addEventListener("DOMContentLoaded",() => {
    loadGame();
    levelUp();
    update();
    logmsg(`Game Loaded`)
})
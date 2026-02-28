// 全局变量
let luckyValue = 0;
let honorPoints = 0;
let crystals = 0;
let dianquan = 0;
const MAX_LUCKY_VALUE = 361; // 幸运值达到361时必出荣耀水晶
const CRYSTAL_PROBABILITY = 0.008; // 0.8%
const SINGLE_DRAW_COST = 60; // 单次抽奖消耗积分
const FIVE_DRAW_COST = 270; // 五连抽消耗积分
const POINTS_PER_PURCHASE = 60; // 每次购买获得的积分
const PRICE_PER_POINTS = 60; // 购买积分消耗的点券

// 奖励池配置
const rewards = [
    { name: '皮肤', type: 'skin', probability: 0.02, amounts: [1] }, // 2%
    { name: '英雄', type: 'hero', probability: 0.015, amounts: [1] }, // 1.5%
    { name: '英雄碎片', type: 'fragment', probability: 0.2, amounts: [1, 5] }, // 20%
    { name: '皮肤碎片', type: 'fragment', probability: 0.15, amounts: [1, 5] }, // 15%
    { name: '战令币', type: 'coin', probability: 0.15, amounts: [30] }, // 15%
    { name: '钻石', type: 'coin', probability: 0.1, amounts: [50] }, // 10%
    { name: '铭文碎片', type: 'fragment', probability: 0.15, amounts: [100, 400, 1600] }, // 15%
    { name: '战令经验宝箱', type: 'experience', probability: 0.05, amounts: [1] }, // 5%
    { name: '亲密玫瑰', type: 'rose', probability: 0.1, amounts: [1] }, // 10%
    { name: '浓情玫瑰', type: 'rose', probability: 0.075, amounts: [1] } // 7.5%
];

// 单独处理荣耀水晶的概率
const CRYSTAL_DRAW_PROBABILITY = 0.004; // 0.4%

// 皮肤兑换列表
const skins = [
    '武则天',
    '安琪拉-颠倒童话·魔镜',
    '程咬金-活力突击',
    '貂蝉-幻阙歌',
    '伽罗-最初的交响',
    '关羽-赤影疾锋',
    '花木兰-九霄神辉',
    '铠-银白咏叹调',
    '李白-鸣剑曳影',
    '吕布-千魇归渊',
    '鲁班七号-星空梦想',
    '芈月-大秦宣太后',
    '孙尚香-杀手不太冷',
    '孙悟空-全息碎影',
    '夏侯惇-无限飓风号',
    '小乔-天鹅之梦',
    '瑶-拾光映像',
    '虞姬-神鉴启示录',
    '诸葛亮-星域神启',
    '武则天-倪克斯神谕',
    '韩信-弑枪猎影'
];

// DOM元素
const luckyValueElement = document.getElementById('lucky-value');
const honorPointsElement = document.getElementById('honor-points');
const crystalsElement = document.getElementById('crystals');
const dianquanElement = document.getElementById('dianquan');
const lotteryButton = document.getElementById('lottery-button');
const fiveTimesButton = document.getElementById('five-times-button');
const resultContainer = document.getElementById('result-container');
const historyContainer = document.getElementById('history-container');
const resetButton = document.getElementById('reset-button');
const buyPointsButton = document.getElementById('buy-points-button');
const buyPointsSlider = document.getElementById('buy-points-slider');
const buyPointsAmount = document.getElementById('buy-points-amount');
const buyPointsCost = document.getElementById('buy-points-cost');
const rechargeButtons = document.querySelectorAll('.recharge-button');
const exchangeList = document.getElementById('exchange-list');
const crystalAnimation = document.getElementById('crystal-animation');
const exchangeAnimation = document.getElementById('exchange-animation');
const exchangeSkinName = document.getElementById('exchange-skin-name');

// 初始化
function init() {
    updateDisplays();
    updateBuyPointsSlider();
    bindEvents();
    generateExchangeList();
}

// 绑定事件
function bindEvents() {
    lotteryButton.addEventListener('click', () => draw(1));
    fiveTimesButton.addEventListener('click', () => draw(5));
    resetButton.addEventListener('click', resetLuckyValue);
    buyPointsButton.addEventListener('click', buyPoints);
    
    // 绑定滑条变化事件
    buyPointsSlider.addEventListener('input', updateBuyPointsInfo);
    
    // 绑定充值按钮事件
    rechargeButtons.forEach(button => {
        button.addEventListener('click', () => {
            const amount = parseInt(button.dataset.amount);
            recharge(amount);
        });
    });
    
    // 绑定兑换按钮事件（动态生成）
    exchangeList.addEventListener('click', (e) => {
        if (e.target.classList.contains('exchange-button')) {
            const skinName = e.target.dataset.skin;
            exchangeSkin(skinName);
        }
    });
    
    // 点击动画区域关闭动画
    crystalAnimation.addEventListener('click', () => {
        crystalAnimation.classList.remove('active');
    });
    
    // 点击兑换动画区域关闭动画
    exchangeAnimation.addEventListener('click', () => {
        exchangeAnimation.classList.remove('active');
    });
}

// 更新显示
function updateDisplays() {
    luckyValueElement.textContent = luckyValue;
    honorPointsElement.textContent = honorPoints;
    crystalsElement.textContent = crystals;
    dianquanElement.textContent = dianquan;
    updateBuyPointsSlider();
}

// 更新购买积分滑条
function updateBuyPointsSlider() {
    const maxAmount = Math.floor(dianquan / PRICE_PER_POINTS);
    buyPointsSlider.max = maxAmount > 0 ? maxAmount : 1;
    buyPointsSlider.value = 1;
    updateBuyPointsInfo();
}

// 更新购买积分信息
function updateBuyPointsInfo() {
    const amount = parseInt(buyPointsSlider.value);
    const cost = amount * PRICE_PER_POINTS;
    buyPointsAmount.textContent = amount;
    buyPointsCost.textContent = cost;
}

// 充值函数
function recharge(amount) {
    const pointsGained = amount * 10;
    dianquan += pointsGained;
    updateDisplays();
    alert(`充值成功！获得 ${pointsGained} 点券`);
    addToHistory({ name: `充值 ${amount} 元`, type: 'coin' });
}

// 购买积分
function buyPoints() {
    const amount = parseInt(buyPointsSlider.value);
    const cost = amount * PRICE_PER_POINTS;
    
    if (dianquan >= cost) {
        dianquan -= cost;
        honorPoints += amount * POINTS_PER_PURCHASE;
        updateDisplays();
        alert(`购买成功！获得 ${amount * POINTS_PER_PURCHASE} 荣耀积分`);
        addToHistory({ name: `购买${amount * POINTS_PER_PURCHASE}荣耀积分`, type: 'coin' });
    } else {
        alert('点券不足！');
    }
}

// 抽奖函数
function draw(count) {
    const cost = count === 1 ? SINGLE_DRAW_COST : FIVE_DRAW_COST;
    
    if (honorPoints < cost) {
        alert('荣耀积分不足！');
        return;
    }
    
    honorPoints -= cost;
    updateDisplays();
    
    const results = [];
    
    for (let i = 0; i < count; i++) {
        luckyValue++;
        updateDisplays();
        
        let reward;
        
        // 幸运值达到361时必定获得荣耀水晶
        if (luckyValue >= MAX_LUCKY_VALUE) {
            reward = { name: '荣耀水晶', type: 'crystal', amount: 1 };
            luckyValue = 0; // 重置幸运值
            updateDisplays();
            showCrystalAnimation();
        } else {
            // 概率抽奖
            reward = getRandomReward();
            
            // 如果抽中荣耀水晶，重置幸运值
            if (reward.type === 'crystal') {
                luckyValue = 0;
                updateDisplays();
                showCrystalAnimation();
            }
        }
        
        results.push(reward);
        addToHistory(reward);
        
        // 如果抽中荣耀水晶，增加水晶数量
        if (reward.type === 'crystal') {
            crystals++;
            updateDisplays();
            generateExchangeList(); // 更新兑换按钮状态
        }
    }
    
    showResults(results);
}

// 根据概率获取随机奖励
function getRandomReward() {
    // 根据幸运值计算荣耀水晶的概率（多个梯度过渡，从低到高逐渐增加）
    let crystalProbability;
    if (luckyValue <= 60) {
        crystalProbability = 0.0001; // 前60抽：0.01%
    } else if (luckyValue <= 120) {
        crystalProbability = 0.0002; // 61-120抽：0.02%
    } else if (luckyValue <= 180) {
        crystalProbability = 0.0005; // 121-180抽：0.05%
    } else if (luckyValue <= 240) {
        crystalProbability = 0.001; // 181-240抽：0.1%
    } else if (luckyValue <= 300) {
        crystalProbability = 0.002; // 241-300抽：0.2%
    } else if (luckyValue <= 330) {
        crystalProbability = 0.005; // 301-330抽：0.5%
    } else if (luckyValue <= 345) {
        crystalProbability = 0.008; // 331-345抽：1.0%
    } else if (luckyValue <= 360) {
        crystalProbability = 0.01; // 346-360抽：3.0%
    } else {
        crystalProbability = 1; // 361抽：必出
    }
    
    // 检查是否抽中荣耀水晶
    const random = Math.random();
    if (random <= crystalProbability) {
        return { name: '荣耀水晶', type: 'crystal', amount: 1 };
    }
    
    // 如果没有抽中荣耀水晶，从其他奖励池中抽取
    const remainingRandom = (random - crystalProbability) / (1 - crystalProbability);
    let cumulativeProbability = 0;
    
    for (const reward of rewards) {
        cumulativeProbability += reward.probability;
        if (remainingRandom <= cumulativeProbability) {
            // 处理奖励数量
            const result = { ...reward };
            if (reward.amounts) {
                // 随机选择一个数量，小数字概率更大
                const randomAmount = Math.random();
                if (reward.amounts.length === 2) {
                    result.amount = randomAmount < 0.7 ? reward.amounts[0] : reward.amounts[1];
                } else if (reward.amounts.length === 3) {
                    // 对于三个数量选项，小数字概率更大
                    if (randomAmount < 0.6) {
                        result.amount = reward.amounts[0];
                    } else if (randomAmount < 0.9) {
                        result.amount = reward.amounts[1];
                    } else {
                        result.amount = reward.amounts[2];
                    }
                } else {
                    result.amount = reward.amounts[0];
                }
            } else {
                result.amount = 1;
            }
            return result;
        }
    }
    
    // 默认返回最后一个奖励
    const lastReward = { ...rewards[rewards.length - 1] };
    lastReward.amount = lastReward.amounts ? lastReward.amounts[0] : 1;
    return lastReward;
}

// 显示抽奖结果
function showResults(results) {
    // 清空结果容器
    resultContainer.innerHTML = '';
    
    // 添加结果
    results.forEach(reward => {
        const rewardElement = document.createElement('div');
        rewardElement.className = `reward-item ${reward.type}`;
        rewardElement.textContent = `${reward.name} ×${reward.amount}`;
        resultContainer.appendChild(rewardElement);
    });
}

// 添加到历史记录
function addToHistory(reward) {
    const historyElement = document.createElement('div');
    historyElement.className = `history-item ${reward.type}`;
    historyElement.textContent = `抽中: ${reward.name} ×${reward.amount} (幸运值: ${luckyValue})`;
    
    // 添加到历史记录开头
    historyContainer.insertBefore(historyElement, historyContainer.firstChild);
    
    // 限制历史记录数量
    if (historyContainer.children.length > 50) {
        historyContainer.removeChild(historyContainer.lastChild);
    }
}

// 重置幸运值
function resetLuckyValue() {
    if (confirm('确定要重置幸运值吗？')) {
        luckyValue = 0;
        updateDisplays();
        resultContainer.innerHTML = '';
        historyContainer.innerHTML = '';
    }
}

// 生成兑换列表
function generateExchangeList() {
    exchangeList.innerHTML = '';
    
    skins.forEach(skin => {
        const exchangeItem = document.createElement('div');
        exchangeItem.className = 'exchange-item';
        const isDisabled = crystals < 1;
        exchangeItem.innerHTML = `
            <h4>${skin}</h4>
            <p>需要: 1 荣耀水晶</p>
            <button class="exchange-button" data-skin="${skin}" ${isDisabled ? 'disabled' : ''}>
                兑换
            </button>
        `;
        exchangeList.appendChild(exchangeItem);
    });
}

// 兑换皮肤
function exchangeSkin(skinName) {
    if (crystals >= 1) {
        crystals--;
        updateDisplays();
        generateExchangeList();
        showExchangeAnimation(skinName);
        addToHistory({ name: `兑换皮肤: ${skinName}`, type: 'skin' });
    } else {
        alert('荣耀水晶不足！');
    }
}

// 显示荣耀水晶抽中动画
function showCrystalAnimation() {
    crystalAnimation.classList.add('active');
    
    // 3秒后自动关闭动画
    setTimeout(() => {
        crystalAnimation.classList.remove('active');
    }, 3000);
}

// 显示兑换成功动画
function showExchangeAnimation(skinName) {
    exchangeSkinName.textContent = skinName;
    exchangeAnimation.classList.add('active');
    
    // 3秒后自动关闭动画
    setTimeout(() => {
        exchangeAnimation.classList.remove('active');
    }, 3000);
}

// 初始化应用
init();
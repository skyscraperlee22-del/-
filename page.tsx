'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Card, Button, ProgressBar, Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogClose } from '@/components/aily';
import { motion } from 'framer-motion';
import { ItemType, Customer, GameState } from '@/types';
import { ITEMS, generateCustomer, formatTime, calculatePrice } from '@/utils/gameUtils';
import CustomerSlot from '@/components/CustomerSlot';
import ItemCard from '@/components/ItemCard';

type Inventory = Record<ItemType, number>;

const INITIAL_INVENTORY: Inventory = {
  '狂雷运动饮料': 0,
  '周小六钢笔': 0,
  '我雷个豆': 0
};

const BangbangStoreGame = () => {
  const [gameState, setGameState] = useState<GameState>('idle');
  const [timeLeft, setTimeLeft] = useState(60);
  const [gold, setGold] = useState(0);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [selectedItem, setSelectedItem] = useState<ItemType | null>(null);
  const [cooldowns, setCooldowns] = useState<Record<ItemType, number>>({
    '狂雷运动饮料': 0,
    '周小六钢笔': 0,
    '我雷个豆': 0
  });
  const [playerMessage, setPlayerMessage] = useState<string | null>(null);
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [round, setRound] = useState(1);
  const [inventory, setInventory] = useState<Inventory>({
    '狂雷运动饮料': 0,
    '周小六钢笔': 0, 
    '我雷个豆': 0
  });

  // 初始化游戏
  const startGame = () => {
    setGameState('playing');
    setTimeLeft(60);
    setGold(0);
    setCustomers([]);
    setRound(1);
    setCooldowns({
      '狂雷运动饮料': 0,
      '周小六钢笔': 0,
      '我雷个豆': 0
    });
    setInventory({
      '狂雷运动饮料': 0,
      '周小六钢笔': 0, 
      '我雷个豆': 0
    });
  };

  // 处理物品准备
  const prepareItem = (item: ItemType) => {
    if (cooldowns[item] > 0 || gameState !== 'playing') return;
    
    setCooldowns(prev => ({
      ...prev,
      [item]: 5
    }));
    
    // 5秒后增加库存
    setTimeout(() => {
      setInventory(prev => ({
        ...prev,
        [item]: prev[item] + 1
      }));
    }, 5000);
  };

  // 服务顾客
  const serveCustomer = (customerId: number) => {
    if (!selectedItem || gameState !== 'playing' || inventory[selectedItem] <= 0) return;
    
    const customerIndex = customers.findIndex(c => c.id === customerId);
    if (customerIndex === -1 || customers[customerIndex].itemNeeded !== selectedItem) return;
    
    const price = calculatePrice(selectedItem);
    
    // 先显示广告语
    let itemMessage = '';
    if (selectedItem === '狂雷运动饮料') {
      itemMessage = '狂雷运动饮料，爆发你的洪荒之力';
    } else if (selectedItem === '周小六钢笔') {
      itemMessage = '我扎死你';
    } else if (selectedItem === '我雷个豆') {
      itemMessage = '我雷个豆，天天吃回扣';
    }
    
    setPlayerMessage(itemMessage);
    
    // 2秒后显示价格
    setTimeout(() => {
      setPlayerMessage(`收到 ${price} 元`);
      setGold(prev => prev + price);
      setInventory(prev => ({
        ...prev,
        [selectedItem]: prev[selectedItem] - 1
      }));
      
      // 移除顾客
      setCustomers(prev => prev.filter(c => c.id !== customerId));
      setSelectedItem(null);
      
      // 如果价格低则显示生气消息
      if (price < 6) {
        setTimeout(() => {
          setPlayerMessage('你是穷光蛋吗？');
          setTimeout(() => setPlayerMessage(null), 2000);
        }, 2000);
      } else {
        setTimeout(() => setPlayerMessage(null), 2000);
      }
    }, 2000);
  };

  // 更新冷却时间
  useEffect(() => {
    if (gameState !== 'playing') return;
    
    const timer = setInterval(() => {
      setCooldowns(prev => {
        const newCooldowns = {...prev};
        Object.keys(newCooldowns).forEach(item => {
          if (newCooldowns[item as ItemType] > 0) {
            newCooldowns[item as ItemType] -= 1;
          }
        });
        return newCooldowns;
      });
    }, 1000);
    
    return () => clearInterval(timer);
  }, [gameState]);

  // 回合计时器
  useEffect(() => {
    if (gameState !== 'playing') return;
    
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          setGameState('roundEnd');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    
    return () => clearInterval(timer);
  }, [gameState]);

  // 生成顾客
  useEffect(() => {
    if (gameState !== 'playing' || customers.length >= 3) return;
    
    const customerTimer = setInterval(() => {
      if (customers.length < 3) {
        setCustomers(prev => [...prev, generateCustomer(prev.length)]);
      }
    }, 5000);
    
    return () => clearInterval(customerTimer);
  }, [customers.length, gameState]);

  // 开始新回合
  const startNewRound = () => {
    setGameState('playing');
    setTimeLeft(60);
    setCustomers([]);
    setRound(prev => prev + 1);
    setCooldowns({
      '狂雷运动饮料': 0,
      '周小六钢笔': 0,
      '我雷个豆': 0
    });
    setInventory({
      '狂雷运动饮料': 0,
      '周小六钢笔': 0, 
      '我雷个豆': 0
    });
  };

  return (
    <div className="min-h-[75vh] bg-gradient-to-br from-indigo-50 to-purple-100 p-4 sm:p-8">
      <div className="max-w-4xl mx-auto">
        {/* 游戏标题和状态栏 */}
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-3xl font-bold text-indigo-900">棒棒小卖部</h1>
          <div className="flex items-center space-x-4">
            <Card className="px-4 py-2 bg-white/80 backdrop-blur-sm">
              <div className="flex items-center">
                <span className="text-yellow-600 mr-1">💰</span>
                <span className="font-semibold">{gold} 金币</span>
              </div>
            </Card>
            <Card className="px-4 py-2 bg-white/80 backdrop-blur-sm whitespace-nowrap">
              <div className="flex items-center">
                <span className="text-blue-600 mr-1">⏱️</span>
                <span className="font-semibold">第 {round} 回合</span>
              </div>
            </Card>
            <Button variant="secondary" onClick={() => setIsHelpOpen(true)}>
              游戏规则
            </Button>
          </div>
        </div>

        {/* 倒计时条 */}
        <div className="mb-4">
          <div className="flex justify-between mb-1">
            <span className="text-sm font-medium text-gray-700">剩余时间</span>
            <span className="text-sm font-medium text-gray-700">{formatTime(timeLeft)}</span>
          </div>
          <ProgressBar value={(timeLeft / 60) * 100} className="h-3" />
        </div>

        {/* 小卖部场景 */}
        <Card className="relative overflow-hidden bg-gradient-to-r from-amber-100 to-orange-50 p-4 mb-6 h-[320px]">
          {/* 背景装饰 */}
          <div className="absolute inset-0 z-0">
            <div className="absolute top-4 left-4 w-16 h-16 bg-yellow-300 rounded-full opacity-20"></div>
            <div className="absolute bottom-8 right-8 w-24 h-24 bg-orange-300 rounded-full opacity-20"></div>
          </div>
          
          {/* 玩家角色 */}
          <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 z-10">
            <div className="relative">
              <div className="w-16 h-16 bg-blue-500 rounded-full flex items-center justify-center">
                <span className="text-2xl">👨‍🍳</span>
              </div>
              
              {/* 玩家对话气泡 - 修改为横向右侧且不换行 */}
              {playerMessage && (
                <motion.div 
                  className="absolute bottom-1/2 left-full transform translate-x-2 ml-2 bg-white px-3 py-2 rounded-lg shadow-lg whitespace-nowrap"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                >
                  <div className="text-sm font-medium text-gray-800">{playerMessage}</div>
                  <div className="absolute left-0 top-1/2 transform -translate-x-1/2 -translate-y-1/2 w-4 h-4 bg-white rotate-45"></div>
                </motion.div>
              )}
            </div>
          </div>
          
          {/* 顾客区域 - 修改为在黄色区域上方 */}
          <div className="flex justify-between h-[60%] relative z-10">
            {[0, 1, 2].map(position => (
              <CustomerSlot 
                key={position}
                position={position}
                customer={customers.find(c => c.position === position)}
                selectedItem={selectedItem}
                onServe={serveCustomer}
              />
            ))}
          </div>
          
          {/* 游戏状态提示 */}
          {gameState === 'idle' && (
            <div className="absolute inset-0 bg-black/30 flex items-center justify-center z-20">
              <div className="bg-white p-8 rounded-xl text-center max-w-md">
                <h2 className="text-2xl font-bold mb-4">欢迎来到棒棒小卖部！</h2>
                <p className="mb-6 text-gray-700">准备好经营你的小卖部了吗？点击开始按钮迎接第一位顾客吧！</p>
                <Button onClick={startGame} className="w-full">开始游戏</Button>
              </div>
            </div>
          )}
          
          {gameState === 'roundEnd' && (
            <div className="absolute inset-0 bg-black/30 flex items-center justify-center z-20">
              <div className="bg-white p-8 rounded-xl text-center max-w-md">
                <h2 className="text-2xl font-bold mb-4">第 {round} 回合结束！</h2>
                <p className="mb-4 text-gray-700">本回合你赚取了 <span className="font-bold text-yellow-600">{gold} 金币</span></p>
                <Button onClick={startNewRound} className="w-full">开始第 {round + 1} 回合</Button>
              </div>
            </div>
          )}
        </Card>

        {/* 物品栏 */}
        <Card className="p-3 bg-white/80 backdrop-blur-sm">
          <h3 className="text-lg font-semibold mb-4">商品库存</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {ITEMS.map(item => (
              <ItemCard 
                key={item}
                item={item}
                cooldown={cooldowns[item]}
                isSelected={selectedItem === item}
                inventory={inventory[item]}
                onPrepare={() => prepareItem(item)}
                onSelect={() => setSelectedItem(item)}
              />
            ))}
          </div>
        </Card>
      </div>

      {/* 游戏规则模态框 */}
      <Dialog open={isHelpOpen} onOpenChange={setIsHelpOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>棒棒小卖部游戏规则</DialogTitle>
            <DialogDescription>
              欢迎来到棒棒小卖部！以下是游戏玩法说明：
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            <div>
              <h4 className="font-semibold">游戏目标</h4>
              <p>在每回合60秒内，尽可能服务更多顾客，赚取金币！</p>
            </div>
            <div>
              <h4 className="font-semibold">游戏流程</h4>
              <ol className="list-decimal pl-5 space-y-2">
                <li>顾客会随机出现在三个位置之一</li>
                <li>顾客头顶会显示他们需要的商品</li>
                <li>点击商品进行准备（需要5秒冷却时间）</li>
                <li>准备好商品后，点击商品选中它</li>
                <li>点击顾客将商品卖给他们</li>
                <li>根据商品获得随机金币</li>
              </ol>
            </div>
            <div>
              <h4 className="font-semibold">特殊机制</h4>
              <p>如果顾客支付少于6金币，老板会生气地说："你是穷光蛋吗？"</p>
            </div>
          </div>
          <DialogClose asChild>
            <Button className="mt-6 w-full">开始游戏</Button>
          </DialogClose>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default BangbangStoreGame;
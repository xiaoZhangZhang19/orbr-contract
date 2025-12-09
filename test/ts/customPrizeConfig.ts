// 🎁 自定义奖品配置示例
// 这个文件展示了如何创建和使用自定义的奖品配置

import PrizeConfigManager, { PrizeConfiguration } from "./prizeConfig";

// 示例1: 圣诞节活动配置
export const CHRISTMAS_EVENT_CONFIG: PrizeConfiguration = {
  merkleRoot: "0xc924b0fa5e4fcf341939f0e4665483b14303700ba0c8c5e2c4eff0ca836370ba",
  totalWeight: 106947,
  types: {
    legendary: {
      count: 5,
      name: "🎄 Legendary Christmas Gifts",
      description: "传说级圣诞礼物 - 超级稀有！"
    },
    epic: {
      count: 15,
      name: "🎅 Epic Santa Rewards", 
      description: "史诗级圣诞奖励 - 极其珍贵！"
    },
    rare: {
      count: 30,
      name: "⭐ Rare Holiday Treats",
      description: "稀有节日好礼 - 值得收藏！"
    },
    common: {
      count: 50,
      name: "🎁 Christmas Goodies",
      description: "圣诞节小礼品 - 节日祝福！"
    }
  }
};

// 示例2: 生日派对配置
export const BIRTHDAY_PARTY_CONFIG: PrizeConfiguration = {
  merkleRoot: "0xc924b0fa5e4fcf341939f0e4665483b14303700ba0c8c5e2c4eff0ca836370ba",
  totalWeight: 106947,
  types: {
    birthday_special: {
      count: 1,
      name: "🎂 Birthday Special",
      description: "生日特别奖 - 独一无二！"
    },
    vip_prizes: {
      count: 10,
      name: "👑 VIP Birthday Prizes",
      description: "VIP生日奖品 - 贵宾专享！"
    },
    party_favors: {
      count: 20,
      name: "🎉 Party Favors",
      description: "派对小礼品 - 欢乐分享！"
    }
  }
};

// 示例3: 周年庆典配置
export const ANNIVERSARY_CONFIG: PrizeConfiguration = {
  merkleRoot: "0xc924b0fa5e4fcf341939f0e4665483b14303700ba0c8c5e2c4eff0ca836370ba",
  totalWeight: 106947,
  types: {
    diamond: {
      count: 3,
      name: "💎 Diamond Anniversary",
      description: "钻石周年纪念 - 永恒珍贵！"
    },
    gold: {
      count: 12,
      name: "🏆 Gold Anniversary", 
      description: "黄金周年奖励 - 金光闪闪！"
    },
    silver: {
      count: 25,
      name: "🥈 Silver Anniversary",
      description: "银质周年礼品 - 光荣纪念！"
    },
    bronze: {
      count: 60,
      name: "🥉 Bronze Anniversary",
      description: "铜质周年奖品 - 纪念参与！"
    }
  }
};

// 示例4: 新手友好配置（更多基础奖品）
export const NEWBIE_FRIENDLY_CONFIG: PrizeConfiguration = {
  merkleRoot: "0xc924b0fa5e4fcf341939f0e4665483b14303700ba0c8c5e2c4eff0ca836370ba",
  totalWeight: 106947,
  types: {
    welcome_bonus: {
      count: 100,
      name: "🤝 Welcome Bonus",
      description: "新手欢迎奖励 - 人人有份！"
    },
    starter_pack: {
      count: 50,
      name: "📦 Starter Pack",
      description: "新手礼包 - 助你起步！"
    },
    lucky_draw: {
      count: 20,
      name: "🍀 Lucky Draw",
      description: "幸运抽奖 - 试试手气！"
    },
    grand_prize: {
      count: 5,
      name: "🏆 Grand Prize",
      description: "终极大奖 - 梦想成真！"
    }
  }
};

// 示例使用函数
export function demonstrateConfigs() {
  console.log("🎪 展示不同的奖品配置：\n");

  const configs = [
    { name: "圣诞节活动", config: CHRISTMAS_EVENT_CONFIG },
    { name: "生日派对", config: BIRTHDAY_PARTY_CONFIG },
    { name: "周年庆典", config: ANNIVERSARY_CONFIG },
    { name: "新手友好", config: NEWBIE_FRIENDLY_CONFIG }
  ];

  configs.forEach(({ name, config }) => {
    console.log(`📋 ${name}配置:`);
    const manager = new PrizeConfigManager(config);
    manager.printConfigSummary();
    console.log("─".repeat(50));
  });
}

// 创建自定义配置的帮助函数
export function createCustomConfig(
  merkleRoot: string,
  totalWeight: number,
  prizeTypes: Array<{
    key: string;
    count: number;
    name: string;
    description?: string;
  }>
): PrizeConfiguration {
  const types: Record<string, any> = {};
  
  prizeTypes.forEach(({ key, count, name, description }) => {
    types[key] = { count, name, description };
  });

  return {
    merkleRoot,
    totalWeight,
    types
  };
}

// 示例：动态创建配置
export function createMyEventConfig(): PrizeConfiguration {
  return createCustomConfig(
    "0xc924b0fa5e4fcf341939f0e4665483b14303700ba0c8c5e2c4eff0ca836370ba",
    106947,
    [
      { key: "ultra_rare", count: 2, name: "🌟 Ultra Rare", description: "超级稀有奖品" },
      { key: "super_rare", count: 8, name: "✨ Super Rare", description: "超稀有奖品" },
      { key: "rare", count: 20, name: "⭐ Rare", description: "稀有奖品" },
      { key: "uncommon", count: 40, name: "🔸 Uncommon", description: "不常见奖品" },
      { key: "common", count: 80, name: "📦 Common", description: "常见奖品" }
    ]
  );
}

// 如果直接运行此文件，则展示所有配置
if (require.main === module) {
  demonstrateConfigs();
  
  console.log("\n🔧 自定义配置示例:");
  const customConfig = createMyEventConfig();
  const customManager = new PrizeConfigManager(customConfig);
  customManager.printConfigSummary();
}

export default {
  CHRISTMAS_EVENT_CONFIG,
  BIRTHDAY_PARTY_CONFIG,
  ANNIVERSARY_CONFIG,
  NEWBIE_FRIENDLY_CONFIG,
  createCustomConfig,
  createMyEventConfig,
  demonstrateConfigs
}; 
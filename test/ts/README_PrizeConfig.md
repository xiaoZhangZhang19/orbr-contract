# 🎁 奖品配置系统使用指南

这个系统让你可以灵活配置抽奖活动的奖品类型和数量，无需修改核心抽奖逻辑。

## 📁 文件结构

- `prizeConfig.ts` - 核心配置管理器和默认配置
- `customPrizeConfig.ts` - 自定义配置示例
- `opreatorRaffle.ts` - 主抽奖脚本
- `README_PrizeConfig.md` - 本说明文档

## 🚀 快速开始

### 1. 使用预设配置

在 `opreatorRaffle.ts` 中修改这一行来选择不同的配置：

```typescript
// 选择其中一个配置：
const prizeConfig = new PrizeConfigManager(DEFAULT_PRIZE_CONFIG);   // 默认：100个奖品
// const prizeConfig = new PrizeConfigManager(SMALL_TEST_CONFIG);    // 测试：10个奖品  
// const prizeConfig = new PrizeConfigManager(LARGE_EVENT_CONFIG);   // 大型：500个奖品
```

### 2. 创建自定义配置

#### 方法1：直接定义配置对象

```typescript
import PrizeConfigManager, { PrizeConfiguration } from "./prizeConfig";

const MY_CUSTOM_CONFIG: PrizeConfiguration = {
  merkleRoot: "0xc924b0fa5e4fcf341939f0e4665483b14303700ba0c8c5e2c4eff0ca836370ba",
  totalWeight: 106947,
  types: {
    premium: {
      count: 10,
      name: "🏆 Premium Prizes",
      description: "高级奖品 - 最珍贵的奖励"
    },
    standard: {
      count: 40,
      name: "🎁 Standard Prizes", 
      description: "标准奖品 - 优质奖励"
    },
    basic: {
      count: 50,
      name: "🎫 Basic Prizes",
      description: "基础奖品 - 参与奖励"
    }
  }
};
```

#### 方法2：使用帮助函数

```typescript
import { createCustomConfig } from "./customPrizeConfig";

const myConfig = createCustomConfig(
  "0xc924b0fa5e4fcf341939f0e4665483b14303700ba0c8c5e2c4eff0ca836370ba",
  106947,
  [
    { key: "legendary", count: 5, name: "⚡ Legendary", description: "传说级奖品" },
    { key: "epic", count: 15, name: "🌟 Epic", description: "史诗级奖品" },
    { key: "rare", count: 30, name: "💎 Rare", description: "稀有奖品" },
    { key: "common", count: 50, name: "🎁 Common", description: "普通奖品" }
  ]
);
```

## 🎯 预设配置说明

### DEFAULT_PRIZE_CONFIG (100个奖品)
- **Premium Prizes**: 30个 (ID: 1-30)
- **Rare Prizes**: 25个 (ID: 31-55)
- **Common Prizes**: 25个 (ID: 56-80)
- **Basic Prizes**: 20个 (ID: 81-100)

### SMALL_TEST_CONFIG (10个奖品)
- **Test Premium**: 3个 (ID: 1-3)
- **Test Rare**: 3个 (ID: 4-6)
- **Test Common**: 2个 (ID: 7-8)
- **Test Basic**: 2个 (ID: 9-10)

### LARGE_EVENT_CONFIG (500个奖品)
- **Grand Prizes**: 50个 (ID: 1-50)
- **Major Prizes**: 100个 (ID: 51-150)
- **Standard Prizes**: 150个 (ID: 151-300)
- **Participation Prizes**: 200个 (ID: 301-500)

## 🛠️ 主要功能

### PrizeConfigManager 类

```typescript
const manager = new PrizeConfigManager(yourConfig);

// 获取总奖品数量
const total = manager.getTotalPrizes();

// 获取奖品类型数量
const typeCount = manager.getTypeCount();

// 根据奖品ID获取详细信息
const prizeInfo = manager.getPrizeTypeAndRange(25);
// 返回: { type: 2, typeName: "Rare Prizes", rangeName: "Rare Prizes(31-55)", ... }

// 打印配置摘要
manager.printConfigSummary();

// 获取每个类型的奖品ID列表
const idsByType = manager.getPrizeIdsByType();
// 返回: { type1: [1,2,3,...], type2: [31,32,33,...], ... }
```

## 🎪 示例配置

查看 `customPrizeConfig.ts` 文件中的多种示例配置：

- **圣诞节活动配置** - 节日主题奖品
- **生日派对配置** - 生日庆祝奖品
- **周年庆典配置** - 周年纪念奖品
- **新手友好配置** - 更多基础奖品

运行示例：
```bash
npx ts-node test/ts/customPrizeConfig.ts
```

## ⚙️ 配置参数说明

### PrizeConfiguration 接口

```typescript
interface PrizeConfiguration {
  merkleRoot: string;        // Merkle树根哈希
  totalWeight: number;       // 总权重
  types: Record<string, PrizeTypeConfig>;  // 奖品类型配置
}

interface PrizeTypeConfig {
  count: number;           // 该类型的奖品数量
  name: string;           // 类型显示名称
  description?: string;   // 类型描述（可选）
}
```

## 🔧 修改现有配置

### 1. 修改奖品数量

在 `prizeConfig.ts` 中修改 `DEFAULT_PRIZE_CONFIG`：

```typescript
export const DEFAULT_PRIZE_CONFIG: PrizeConfiguration = {
  // ... 其他配置保持不变
  types: {
    type1: {
      count: 50,  // 从30改为50
      name: "Premium Prizes",
      description: "高级奖品 - 最稀有的奖励"
    },
    // ... 其他类型
  }
};
```

### 2. 添加新的奖品类型

```typescript
types: {
  // ... 现有类型
  type5: {
    count: 10,
    name: "🎆 Special Edition",
    description: "特别版奖品 - 限量发行！"
  }
}
```

### 3. 修改奖品类型名称和描述

```typescript
type1: {
  count: 30,
  name: "🏆 VIP奖品",           // 修改名称
  description: "VIP专属奖励"      // 修改描述
}
```

## 📊 配置验证

系统会自动验证配置：
- ✅ 至少需要一个奖品类型
- ✅ 每个类型的奖品数量必须大于0
- ✅ 奖品ID自动分配，无重复

## 🎯 使用建议

1. **测试时使用 `SMALL_TEST_CONFIG`** - 减少测试时间
2. **生产环境使用 `DEFAULT_PRIZE_CONFIG`** - 平衡的奖品分配
3. **大型活动使用 `LARGE_EVENT_CONFIG`** - 更多奖品，更多参与者
4. **自定义配置用于特殊活动** - 节日、庆典等主题活动

## 🚨 注意事项

1. **Merkle Root**: 确保 `merkleRoot` 与实际的Merkle树根哈希匹配
2. **Total Weight**: 确保 `totalWeight` 与参与者总权重匹配
3. **合约兼容性**: 确保合约支持你配置的奖品类型数量
4. **奖品ID连续性**: 系统自动分配连续的奖品ID，从1开始

## 💡 高级用法

### 动态配置加载

```typescript
// 从文件加载配置
import fs from 'fs';

const configFile = './my-event-config.json';
const customConfig = JSON.parse(fs.readFileSync(configFile, 'utf8'));
const manager = new PrizeConfigManager(customConfig);
```

### 根据环境选择配置

```typescript
const getConfigForEnvironment = () => {
  switch (process.env.NODE_ENV) {
    case 'test':
      return SMALL_TEST_CONFIG;
    case 'production':
      return DEFAULT_PRIZE_CONFIG;
    case 'staging':
      return LARGE_EVENT_CONFIG;
    default:
      return DEFAULT_PRIZE_CONFIG;
  }
};

const prizeConfig = new PrizeConfigManager(getConfigForEnvironment());
```

---

🎉 现在你可以轻松配置各种类型的抽奖活动了！如有问题，请查看示例代码或联系开发团队。 
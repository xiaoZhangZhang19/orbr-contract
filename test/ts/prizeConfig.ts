// 🎁 奖品配置文件
// 在这里可以轻松调整每个类型的奖品数量

export interface PrizeTypeConfig {
  count: number;      // 该类型的奖品数量
  name: string;       // 类型名称
  description?: string; // 类型描述
}

export interface PrizeConfiguration {
  merkleRoot: string;
  totalWeight: number;
  types: Record<string, PrizeTypeConfig>;
}

// 默认配置
export const DEFAULT_PRIZE_CONFIG: PrizeConfiguration = {
  merkleRoot: "0x18a0042508a694ed2312a1f102ac0b455ce9a1f4f269f7e5daa92cb8c6f4e934",
  totalWeight: 106900,
  types: {
    type1: {
      count: 20,
      name: "Gate branded wallet touch",
      description: "Gate branded wallet touch"
    },
    type2: {
      count: 10,
      name: "Gate branded umbrella", 
      description: "Gate branded umbrella"
    },
    type3: {
      count: 10,
      name: "Gate branded multi-function charger",
      description: "Gate branded multi-function charger"
    },
    type4: {
      count: 15,
      name: "Gate brand quick drying sport suit (white)",
      description: "Gate brand quick drying sport suit (white)"
    },
    type5: {
      count: 25,
      name: "Gate VIP Tier+1",
      description: "Gate VIP Tier+1"
    },
    type6: {
      count: 15,
      name: "Gate fee saver (5USDT equivalent)",
      description: "Gate fee saver (5USDT equivalent)"
    },
    type7: {
      count: 10,
      name: "Gate fee saver (10 USDT equivalent)",
      description: "Gate fee saver (10 USDT equivalent)"
    },
    type8: {
      count: 7,
      name: "Gate fee saver (20USDT equivalent)",
      description: "Gate fee saver (20USDT equivalent)"
    },
    type9: {
      count: 12,
      name: "GT token airdrop ($23 each roughly)",
      description: "GT token airdrop ($23 each roughly)"
    },
    type10: {
      count: 15,
      name: "ORBR Co-Branded Cup",
      description: "ORBR Co-Branded Cup"
    }
  }
};


// 工具函数
export class PrizeConfigManager {
  private config: PrizeConfiguration;

  constructor(config: PrizeConfiguration = DEFAULT_PRIZE_CONFIG) {
    this.config = config;
    this.validateConfig();
  }

  private validateConfig(): void {
    const typeKeys = Object.keys(this.config.types);
    if (typeKeys.length === 0) {
      throw new Error("至少需要配置一个奖品类型");
    }

    for (const [key, typeConfig] of Object.entries(this.config.types)) {
      if (typeConfig.count <= 0) {
        throw new Error(`类型 ${key} 的奖品数量必须大于0`);
      }
    }
  }

  // 获取总奖品数量
  getTotalPrizes(): number {
    return Object.values(this.config.types).reduce((sum, type) => sum + type.count, 0);
  }

  // 获取类型数量
  getTypeCount(): number {
    return Object.keys(this.config.types).length;
  }

  // 根据奖品ID计算奖品类型和范围
  getPrizeTypeAndRange(prizeId: number): { 
    type: number, 
    typeKey: string,
    typeName: string,
    rangeName: string, 
    startId: number, 
    endId: number,
    description?: string
  } {
    if (prizeId < 1 || prizeId > this.getTotalPrizes()) {
      throw new Error(`奖品ID ${prizeId} 超出范围。必须在 1-${this.getTotalPrizes()} 之间`);
    }

    let currentId = 1;
    let typeIndex = 1;

    for (const [typeKey, typeConfig] of Object.entries(this.config.types)) {
      const endId = currentId + typeConfig.count - 1;
      
      if (prizeId >= currentId && prizeId <= endId) {
        return {
          type: typeIndex,
          typeKey,
          typeName: typeConfig.name,
          rangeName: `${typeConfig.name}(${currentId}-${endId})`,
          startId: currentId,
          endId: endId,
          description: typeConfig.description
        };
      }
      
      currentId += typeConfig.count;
      typeIndex++;
    }

    throw new Error(`无法找到奖品ID ${prizeId} 对应的类型`);
  }

  // 获取配置信息
  getConfig(): PrizeConfiguration {
    return this.config;
  }

  // 打印配置摘要
  printConfigSummary(): void {
    console.log("\n📊 奖品配置摘要:");
    console.log(`总奖品数量: ${this.getTotalPrizes()}`);
    console.log(`奖品类型数: ${this.getTypeCount()}`);
    
    let currentId = 1;
    for (const [typeKey, typeConfig] of Object.entries(this.config.types)) {
      const endId = currentId + typeConfig.count - 1;
      console.log(`  ${typeConfig.name}: ${typeConfig.count}个 (ID: ${currentId}-${endId})`);
      if (typeConfig.description) {
        console.log(`    描述: ${typeConfig.description}`);
      }
      currentId += typeConfig.count;
    }
    console.log("");
  }

  // 获取每个类型的奖品ID列表
  getPrizeIdsByType(): Record<string, number[]> {
    const result: Record<string, number[]> = {};
    let currentId = 1;

    for (const [typeKey, typeConfig] of Object.entries(this.config.types)) {
      const ids: number[] = [];
      for (let i = 0; i < typeConfig.count; i++) {
        ids.push(currentId + i);
      }
      result[typeKey] = ids;
      currentId += typeConfig.count;
    }

    return result;
  }
}

export default PrizeConfigManager; 
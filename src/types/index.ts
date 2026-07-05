// ========== 角色定义 ==========
export interface Character {
  series: number;    // 系列编号 1-60
  name: string;      // 角色名
}

// ========== 游戏状态 ==========
export type GameStatus = 'setup' | 'banning' | 'picking' | 'voting' | 'round_summary' | 'completed';

export interface Game {
  id: string;
  code: string;
  status: GameStatus;
  character_pool: Character[];  // 本局角色池
  max_rounds: number;           // 总回合数 10-20
  current_round: number;        // 当前回合
  current_phase: GameStatus;    // 当前阶段
  host_id: string;
  created_at: string;
  updated_at: string;
}

// ========== 玩家 ==========
export interface Player {
  id: string;
  game_id: string;
  display_name: string;
  original_order: number;  // 初始顺序 1=N
  is_host: boolean;
}

// ========== Ban 记录 ==========
export interface Ban {
  id: string;
  game_id: string;
  round_number: number;
  player_id: string;
  character_name: string;
  ban_slot: number;  // 1 或 2
}

// ========== Pick 记录 ==========
export interface Pick {
  id: string;
  game_id: string;
  round_number: number;
  player_id: string;
  character_name: string;
  pick_order: number;
}

// ========== 回合获胜者 ==========
export interface RoundWinner {
  id: string;
  game_id: string;
  round_number: number;
  player_id: string;
}

// ========== 投票 ==========
export interface Vote {
  id: string;
  game_id: string;
  round_number: number;
  voter_id: string;
  voted_for_id: string;
}

// ========== 当前回合顺序 ==========
export interface TurnOrder {
  player_id: string;
  display_name: string;
  original_order: number;
}

// ========== 统计数据 ==========
export interface CharacterStats {
  character_name: string;
  series: number;
  ban_count: number;
  pick_count: number;
  win_count: number;
  ban_rate: number;
  pick_rate: number;
  win_rate: number;
  total_games: number;
}

// ========== 系列使用追踪 ==========
export interface SeriesUsage {
  [seriesNumber: number]: number;  // 该系列已被选次数
}

// ========== 当前回合的临时状态 ==========
export interface RoundState {
  bans: Ban[];
  picks: Pick[];
  votes: Vote[];
  winner: RoundWinner | null;
}

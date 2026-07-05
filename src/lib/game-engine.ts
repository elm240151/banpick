import type { Character, Player, Ban, Pick, TurnOrder, SeriesUsage } from '../types';
import { BANS_PER_PLAYER, SPECIAL_SERIES_MAX, SPECIAL_SERIES_PICK_LIMIT, NORMAL_SERIES_PICK_LIMIT } from './constants';

/**
 * 计算当前回合的玩家顺序
 */
export function getTurnOrder(
  players: Player[],
  previousWinnerId: string | null,
): TurnOrder[] {
  // 按 original_order 排序
  const sorted = [...players].sort((a, b) => a.original_order - b.original_order);

  if (!previousWinnerId) {
    // 第1回合：按原始顺序
    return sorted.map((p) => ({
      player_id: p.id,
      display_name: p.display_name,
      original_order: p.original_order,
    }));
  }

  // 后续回合：获胜者排第1，其余按原始顺序
  const winner = sorted.find((p) => p.id === previousWinnerId);
  const rest = sorted.filter((p) => p.id !== previousWinnerId);

  if (!winner) return sorted.map((p) => ({
    player_id: p.id,
    display_name: p.display_name,
    original_order: p.original_order,
  }));

  return [winner, ...rest].map((p) => ({
    player_id: p.id,
    display_name: p.display_name,
    original_order: p.original_order,
  }));
}

/**
 * 获取当前回合已被 Ban 的角色名列表
 */
export function getBannedInRound(bans: Ban[], roundNumber: number): string[] {
  return bans
    .filter((b) => b.round_number === roundNumber)
    .map((b) => b.character_name);
}

/**
 * 获取当前回合已被 Pick 的角色名列表
 */
export function getPickedInRound(picks: Pick[], roundNumber: number): string[] {
  return picks
    .filter((p) => p.round_number === roundNumber)
    .map((p) => p.character_name);
}

/**
 * 获取某玩家整局已 Pick 的角色名列表
 */
export function getPlayerPastPicks(picks: Pick[], playerId: string): string[] {
  return picks
    .filter((p) => p.player_id === playerId)
    .map((p) => p.character_name);
}

/**
 * 计算某玩家各系列的使用次数
 */
export function getSeriesUsage(
  characterPool: Character[],
  picks: Pick[],
  playerId: string,
): SeriesUsage {
  const usage: SeriesUsage = {};
  const playerPicks = picks.filter((p) => p.player_id === playerId);

  for (const pick of playerPicks) {
    const char = characterPool.find((c) => c.name === pick.character_name);
    if (char) {
      usage[char.series] = (usage[char.series] || 0) + 1;
    }
  }

  return usage;
}

/**
 * 获取某玩家当前回合可 Ban 的角色
 * Ban 规则：不能 Ban 当前回合已被 Ban 的角色
 */
export function getAvailableBans(
  characterPool: Character[],
  bansInRound: string[],
): Character[] {
  const bannedSet = new Set(bansInRound);
  return characterPool.filter((c) => !bannedSet.has(c.name));
}

/**
 * 获取某玩家当前回合可 Pick 的角色
 * Pick 规则：
 * 1. 不能选当前回合已被 Ban 的角色
 * 2. 不能选当前回合已被其他玩家 Pick 的角色
 * 3. 不能选自己之前选过的角色
 * 4. 系列1-8：该玩家已选2次则该系列全部禁用
 * 5. 系列9+：该玩家已选1次则该系列全部禁用
 */
export function getAvailablePicks(
  characterPool: Character[],
  bansInRound: string[],
  picksInRound: string[],
  playerPastPicks: string[],
  seriesUsage: SeriesUsage,
): Character[] {
  const bannedSet = new Set(bansInRound);
  const pickedSet = new Set(picksInRound);
  const pastSet = new Set(playerPastPicks);

  return characterPool.filter((c) => {
    // 规则1：已 Ban
    if (bannedSet.has(c.name)) return false;
    // 规则2：本轮已被 Pick
    if (pickedSet.has(c.name)) return false;
    // 规则3：自己选过
    if (pastSet.has(c.name)) return false;

    // 规则4&5：系列限制
    const used = seriesUsage[c.series] || 0;
    if (c.series <= SPECIAL_SERIES_MAX) {
      // 系列1-8，最多选2次
      if (used >= SPECIAL_SERIES_PICK_LIMIT) return false;
    } else {
      // 系列9+，最多选1次
      if (used >= NORMAL_SERIES_PICK_LIMIT) return false;
    }

    return true;
  });
}

/**
 * 判断 Ban 阶段是否完成
 * 完成条件：所有玩家都完成了 BANS_PER_PLAYER 次 Ban
 */
export function isBanPhaseComplete(
  bans: Ban[],
  roundNumber: number,
  playerCount: number,
): boolean {
  const roundBans = bans.filter((b) => b.round_number === roundNumber);
  return roundBans.length >= playerCount * BANS_PER_PLAYER;
}

/**
 * 判断 Pick 阶段是否完成
 * 完成条件：所有玩家都完成了1次 Pick
 */
export function isPickPhaseComplete(
  picks: Pick[],
  roundNumber: number,
  playerCount: number,
): boolean {
  const roundPicks = picks.filter((p) => p.round_number === roundNumber);
  return roundPicks.length >= playerCount;
}

/**
 * 判断投票阶段是否完成
 * 完成条件：所有玩家都已投票
 */
export function isVotePhaseComplete(
  votes: { voter_id: string }[],
  playerCount: number,
): boolean {
  return votes.length >= playerCount;
}

/**
 * 从投票结果中确定获胜者（得票最多的人）
 */
export function determineWinner(
  votes: { voted_for_id: string }[],
): string | null {
  if (votes.length === 0) return null;

  const tally: Record<string, number> = {};
  for (const v of votes) {
    tally[v.voted_for_id] = (tally[v.voted_for_id] || 0) + 1;
  }

  let maxVotes = 0;
  let winner: string | null = null;
  for (const [playerId, count] of Object.entries(tally)) {
    if (count > maxVotes) {
      maxVotes = count;
      winner = playerId;
    }
  }

  return winner;
}

/**
 * 获取下一个阶段
 */
export function getNextPhase(current: string): string {
  const phases = ['setup', 'banning', 'picking', 'voting', 'round_summary'];
  const idx = phases.indexOf(current);
  if (idx === -1 || idx === phases.length - 1) return 'banning';
  return phases[idx + 1];
}

/**
 * 加载角色池（从 txt 内容解析）
 * 格式：编号 角色1、角色2、...
 */
export function parseCharacterPool(text: string): Character[] {
  const characters: Character[] = [];
  const lines = text.trim().split('\n');

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    // 匹配 "编号 角色列表"
    const match = trimmed.match(/^(\d+)\s+(.+)$/);
    if (!match) continue;

    const series = parseInt(match[1], 10);
    const namesStr = match[2];

    // 用中文顿号分割角色名
    const names = namesStr.split('、').map((n) => n.trim()).filter(Boolean);

    for (const name of names) {
      characters.push({ series, name });
    }
  }

  return characters;
}

import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import type { CharacterStats } from '../types';

export function useStats() {
  const [stats, setStats] = useState<CharacterStats[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  async function loadStats() {
    setLoading(true);

    // 获取总局数
    const { count: totalGames } = await supabase
      .from('games')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'completed');

    const gameCount = totalGames || 1;

    // 获取所有 Ban 记录
    const { data: allBans } = await supabase.from('bans').select('character_name');
    // 获取所有 Pick 记录
    const { data: allPicks } = await supabase.from('picks').select('character_name, player_id, game_id, round_number');
    // 获取所有获胜记录
    const { data: allWinners } = await supabase.from('round_winners').select('player_id, game_id, round_number');

    // 统计数据
    const banCount: Record<string, number> = {};
    const pickCount: Record<string, number> = {};
    const winCount: Record<string, number> = {};

    for (const b of (allBans || [])) {
      banCount[b.character_name] = (banCount[b.character_name] || 0) + 1;
    }

    // 构建 (game_id, round_number) → winner player_id 的映射
    const winnerMap = new Map<string, string>();
    for (const w of (allWinners || [])) {
      winnerMap.set(`${w.game_id}-${w.round_number}`, w.player_id);
    }

    for (const p of (allPicks || [])) {
      pickCount[p.character_name] = (pickCount[p.character_name] || 0) + 1;

      // 检查该角色所在回合是否获胜
      const key = `${p.game_id}-${p.round_number}`;
      if (winnerMap.get(key) === p.player_id) {
        winCount[p.character_name] = (winCount[p.character_name] || 0) + 1;
      }
    }

    // 合并统计
    const allNames = new Set([...Object.keys(banCount), ...Object.keys(pickCount)]);
    const result: CharacterStats[] = [];

    for (const name of allNames) {
      const picks = pickCount[name] || 0;
      const wins = winCount[name] || 0;
      result.push({
        character_name: name,
        series: 0,
        ban_count: banCount[name] || 0,
        pick_count: picks,
        win_count: wins,
        ban_rate: ((banCount[name] || 0) / gameCount) * 100,
        pick_rate: (picks / gameCount) * 100,
        win_rate: picks > 0 ? (wins / picks) * 100 : 0,
        total_games: gameCount,
      });
    }

    result.sort((a, b) => b.pick_count - a.pick_count);
    setStats(result);
    setLoading(false);
  }

  return { stats, loading, refresh: loadStats };
}

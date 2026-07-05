import { supabase } from '../lib/supabase';

const STORAGE_KEY = 'bp_player_id';
const NAME_KEY = 'bp_player_name';

export function getLocalPlayerId(): string {
  let id = localStorage.getItem(STORAGE_KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(STORAGE_KEY, id);
  }
  return id;
}

export function getLocalPlayerName(): string {
  return localStorage.getItem(NAME_KEY) || '';
}

export function setLocalPlayerName(name: string): void {
  localStorage.setItem(NAME_KEY, name);
}

/**
 * 检查本地玩家是否已在游戏中（通过 Supabase 查询）
 */
export async function findExistingPlayer(gameId: string): Promise<string | null> {
  const playerId = getLocalPlayerId();
  const { data } = await supabase
    .from('players')
    .select('id')
    .eq('game_id', gameId)
    .eq('id', playerId)
    .single();

  return data?.id || null;
}

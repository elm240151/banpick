import { useState } from 'react';
import type { Character, Ban, TurnOrder } from '../../types';
import { BANS_PER_PLAYER } from '../../lib/constants';
import { supabase } from '../../lib/supabase';
import CharacterGrid from './CharacterGrid';
import Button from '../ui/Button';

interface BanPhaseProps {
  gameId: string;
  roundNumber: number;
  characterPool: Character[];
  bans: Ban[];
  turnOrder: TurnOrder[];
  currentBanIndex: number;  // 当前是第几个人在 Ban (0-based)
  currentBanSlot: number;   // 当前是该玩家的第几个 Ban (1 或 2)
  isMyTurn: boolean;
  myPlayerId: string;
}

export default function BanPhase({
  gameId,
  roundNumber,
  characterPool,
  bans,
  turnOrder,
  currentBanIndex,
  currentBanSlot,
  isMyTurn,
  myPlayerId,
}: BanPhaseProps) {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [submitting, setSubmitting] = useState(false);

  const bannedNames = new Set(bans.filter((b) => b.round_number === roundNumber).map((b) => b.character_name));
  const currentBanner = turnOrder[currentBanIndex];

  const handleSelect = (char: Character) => {
    if (!isMyTurn) return;
    const next = new Set(selected);
    if (next.has(char.name)) {
      next.delete(char.name);
    } else {
      if (next.size >= 1) next.clear(); // 每次只能选1个
      next.add(char.name);
    }
    setSelected(next);
  };

  const handleSubmit = async () => {
    if (selected.size === 0 || !isMyTurn) return;
    setSubmitting(true);

    const charName = [...selected][0];
    const { error } = await supabase.from('bans').insert({
      game_id: gameId,
      round_number: roundNumber,
      player_id: myPlayerId,
      character_name: charName,
      ban_slot: currentBanSlot,
    });

    if (error) {
      alert('Ban 失败：' + error.message);
    } else {
      setSelected(new Set());
    }
    setSubmitting(false);
  };

  const totalBansNeeded = turnOrder.length * BANS_PER_PLAYER;
  const currentProgress = bans.filter((b) => b.round_number === roundNumber).length;

  return (
    <div className="space-y-4">
      <div className="text-center">
        <h2 className="text-lg font-bold text-text-primary">
          第 {roundNumber} 回合 · Ban 阶段
        </h2>
        <p className="text-sm text-text-secondary">
          进度：{currentProgress}/{totalBansNeeded} · 第 {currentBanIndex + 1} 人第 {currentBanSlot} 次 Ban
        </p>
        {isMyTurn ? (
          <p className="text-blue-dark font-medium mt-1">🎯 轮到你了！请选择 1 个角色 Ban 掉</p>
        ) : (
          <p className="text-text-secondary mt-1">
            等待 {currentBanner?.display_name || '...'} Ban 角色...
          </p>
        )}
      </div>

      <CharacterGrid
        characters={characterPool}
        selectedNames={selected}
        disabledNames={bannedNames}
        variant="ban"
        onSelect={handleSelect}
        maxSelect={1}
      />

      {isMyTurn && (
        <div className="flex justify-center pt-2">
          <Button
            onClick={handleSubmit}
            disabled={selected.size === 0 || submitting}
            variant="danger"
            size="lg"
          >
            {submitting ? '提交中...' : `确认 Ban：${[...selected][0] || ''}`}
          </Button>
        </div>
      )}
    </div>
  );
}

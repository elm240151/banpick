import { useState } from 'react';
import type { Character, Ban, Pick, TurnOrder, SeriesUsage } from '../../types';
import { supabase } from '../../lib/supabase';
import { getAvailablePicks } from '../../lib/game-engine';
import CharacterGrid from './CharacterGrid';
import Button from '../ui/Button';

interface PickPhaseProps {
  gameId: string;
  roundNumber: number;
  characterPool: Character[];
  bans: Ban[];
  picks: Pick[];
  turnOrder: TurnOrder[];
  currentPickIndex: number;  // 当前是第几个人在 Pick (0-based)
  isMyTurn: boolean;
  myPlayerId: string;
  seriesUsage: SeriesUsage;
}

export default function PickPhase({
  gameId,
  roundNumber,
  characterPool,
  bans,
  picks,
  turnOrder,
  currentPickIndex,
  isMyTurn,
  myPlayerId,
  seriesUsage,
}: PickPhaseProps) {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [submitting, setSubmitting] = useState(false);

  const currentPicker = turnOrder[currentPickIndex];

  const bannedInRound = bans
    .filter((b) => b.round_number === roundNumber)
    .map((b) => b.character_name);
  const pickedInRound = picks
    .filter((p) => p.round_number === roundNumber)
    .map((p) => p.character_name);
  const myPastPicks = picks
    .filter((p) => p.player_id === myPlayerId)
    .map((p) => p.character_name);

  const availableChars = getAvailablePicks(
    characterPool, bannedInRound, pickedInRound, myPastPicks, seriesUsage,
  );

  const availableNames = new Set(availableChars.map((c) => c.name));

  const handleSelect = (char: Character) => {
    if (!isMyTurn) return;
    if (!availableNames.has(char.name)) return;

    const next = new Set(selected);
    if (next.has(char.name)) {
      next.delete(char.name);
    } else {
      if (next.size >= 1) next.clear();
      next.add(char.name);
    }
    setSelected(next);
  };

  const handleSubmit = async () => {
    if (selected.size === 0 || !isMyTurn) return;
    setSubmitting(true);

    const charName = [...selected][0];
    const { error } = await supabase.from('picks').insert({
      game_id: gameId,
      round_number: roundNumber,
      player_id: myPlayerId,
      character_name: charName,
      pick_order: currentPickIndex + 1,
    });

    if (error) {
      alert('Pick 失败：' + error.message);
    } else {
      setSelected(new Set());
    }
    setSubmitting(false);
  };

  const progress = picks.filter((p) => p.round_number === roundNumber).length;

  return (
    <div className="space-y-4">
      <div className="text-center">
        <h2 className="text-lg font-bold text-text-primary">
          第 {roundNumber} 回合 · Pick 阶段
        </h2>
        <p className="text-sm text-text-secondary">
          进度：{progress}/{turnOrder.length} 人已选
        </p>
        {isMyTurn ? (
          <p className="text-blue-dark font-medium mt-1">🎯 轮到你了！请选择 1 个角色</p>
        ) : (
          <p className="text-text-secondary mt-1">
            等待 {currentPicker?.display_name || '...'} 选择角色...
          </p>
        )}
      </div>

      <CharacterGrid
        characters={characterPool}
        selectedNames={selected}
        disabledNames={new Set([...characterPool.filter((c) => !availableNames.has(c.name)).map((c) => c.name)])}
        variant="pick"
        onSelect={handleSelect}
        maxSelect={1}
      />

      {isMyTurn && (
        <div className="flex justify-center pt-2">
          <Button
            onClick={handleSubmit}
            disabled={selected.size === 0 || submitting}
            variant="secondary"
            size="lg"
          >
            {submitting ? '提交中...' : `确认 Pick：${[...selected][0] || ''}`}
          </Button>
        </div>
      )}
    </div>
  );
}

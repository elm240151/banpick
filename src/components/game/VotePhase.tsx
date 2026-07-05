import { useState } from 'react';
import type { Player, Vote } from '../../types';
import { supabase } from '../../lib/supabase';
import Button from '../ui/Button';

interface VotePhaseProps {
  gameId: string;
  roundNumber: number;
  players: Player[];
  votes: Vote[];
  myPlayerId: string;
}

export default function VotePhase({
  gameId,
  roundNumber,
  players,
  votes,
  myPlayerId,
}: VotePhaseProps) {
  const [voting, setVoting] = useState<string | null>(null);

  const myVote = votes.find((v) => v.voter_id === myPlayerId);
  const hasVoted = !!myVote;

  // 只能投票给其他玩家
  const candidates = players.filter((p) => p.id !== myPlayerId);

  const handleVote = async (votedForId: string) => {
    if (hasVoted) return;
    setVoting(votedForId);

    const { error } = await supabase.from('votes').insert({
      game_id: gameId,
      round_number: roundNumber,
      voter_id: myPlayerId,
      voted_for_id: votedForId,
    });

    if (error) {
      alert('投票失败：' + error.message);
    }
    setVoting(null);
  };

  const voteCounts: Record<string, number> = {};
  for (const v of votes) {
    voteCounts[v.voted_for_id] = (voteCounts[v.voted_for_id] || 0) + 1;
  }

  return (
    <div className="space-y-4">
      <div className="text-center">
        <h2 className="text-lg font-bold text-text-primary">
          第 {roundNumber} 回合 · 投票选获胜者
        </h2>
        <p className="text-sm text-text-secondary">
          投票进度：{votes.length}/{players.length}
          {hasVoted && ' ✅ 你已投票'}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {candidates.map((p) => {
          const count = voteCounts[p.id] || 0;
          const isVoted = myVote?.voted_for_id === p.id;
          return (
            <button
              key={p.id}
              onClick={() => handleVote(p.id)}
              disabled={hasVoted || voting !== null}
              className={`p-4 rounded-xl border-2 text-center transition-all
                ${isVoted
                  ? 'border-pink-medium bg-pink-light'
                  : 'border-beige-dark bg-surface hover:border-blue-light'
                }
                ${hasVoted ? 'cursor-default' : 'cursor-pointer active:scale-95'}
              `}
            >
              <div className="font-semibold text-lg">{p.display_name}</div>
              <div className="text-sm text-text-secondary">{count} 票</div>
              {isVoted && <div className="text-pink-dark text-xs mt-1">你的选择</div>}
            </button>
          );
        })}
      </div>
    </div>
  );
}

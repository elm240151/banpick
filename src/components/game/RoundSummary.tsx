import type { Ban, Pick, Player } from '../../types';
import Button from '../ui/Button';
import Card from '../ui/Card';

interface RoundSummaryProps {
  roundNumber: number;
  bans: Ban[];
  picks: Pick[];
  winnerId: string | null;
  players: Player[];
  isLastRound: boolean;
  isHost: boolean;
  onNextRound: () => void;
  onFinishGame: () => void;
}

export default function RoundSummary({
  roundNumber,
  bans,
  picks,
  winnerId,
  players,
  isLastRound,
  isHost,
  onNextRound,
  onFinishGame,
}: RoundSummaryProps) {
  const roundBans = bans.filter((b) => b.round_number === roundNumber);
  const roundPicks = picks.filter((p) => p.round_number === roundNumber);
  const winner = players.find((p) => p.id === winnerId);

  const getPlayerName = (id: string) => players.find((p) => p.id === id)?.display_name || '未知';

  return (
    <div className="space-y-4">
      <div className="text-center">
        <h2 className="text-lg font-bold text-text-primary">
          第 {roundNumber} 回合结束
        </h2>
        {winner && (
          <div className="mt-2 inline-block px-4 py-2 bg-pink-light rounded-full">
            <span className="text-pink-dark font-bold text-lg">🏆 {winner.display_name}</span>
          </div>
        )}
      </div>

      <Card>
        <h3 className="font-semibold text-sm text-text-secondary mb-2">Ban 列表</h3>
        <div className="flex flex-wrap gap-2">
          {roundBans.map((b, i) => (
            <span key={i} className="px-2 py-1 bg-red-50 text-red-600 text-sm rounded-lg">
              {b.character_name} <span className="text-xs opacity-70">({getPlayerName(b.player_id)})</span>
            </span>
          ))}
        </div>
      </Card>

      <Card>
        <h3 className="font-semibold text-sm text-text-secondary mb-2">Pick 列表</h3>
        <div className="space-y-2">
          {roundPicks.map((p) => (
            <div key={p.id} className="flex items-center gap-2 px-3 py-2 bg-blue-50 rounded-lg">
              <span className="font-medium text-blue-700">{p.character_name}</span>
              <span className="text-xs text-text-secondary ml-auto">{getPlayerName(p.player_id)}</span>
            </div>
          ))}
        </div>
      </Card>

      {isHost && (
        <div className="flex justify-center pt-2">
          {isLastRound ? (
            <Button onClick={onFinishGame} size="lg">
              结束游戏，查看结果
            </Button>
          ) : (
            <Button onClick={onNextRound} size="lg">
              进入第 {roundNumber + 1} 回合
            </Button>
          )}
        </div>
      )}

      {!isHost && (
        <p className="text-center text-sm text-text-secondary">
          等待房主{isLastRound ? '结束游戏...' : '开始下一回合...'}
        </p>
      )}
    </div>
  );
}

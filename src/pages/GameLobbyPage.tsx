import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { getLocalPlayerId } from '../hooks/useLocalPlayer';
import { useGame } from '../hooks/useGame';
import { usePlayers } from '../hooks/usePlayers';
import GameCodeDisplay from '../components/game/GameCodeDisplay';
import PlayerList from '../components/game/PlayerList';
import Button from '../components/ui/Button';
import LoadingSpinner from '../components/ui/LoadingSpinner';

export default function GameLobbyPage() {
  const { code } = useParams<{ code: string }>();
  const navigate = useNavigate();
  const { game, loading: gameLoading } = useGame(code);
  const { players, loading: playersLoading } = usePlayers(game?.id);

  const localPlayerId = getLocalPlayerId();
  const isHost = game?.host_id === localPlayerId;

  const handleStart = async () => {
    if (!game || !isHost) return;

    // 按当前顺序更新 players 的 original_order
    // 这里先用当前列表顺序，保持加入顺序
    const { error } = await supabase
      .from('games')
      .update({
        status: 'banning',
        current_phase: 'banning',
        current_round: 1,
      })
      .eq('id', game.id);

    if (error) {
      alert('开始失败：' + error.message);
    } else {
      navigate(`/game/${code}`);
    }
  };

  if (gameLoading || playersLoading) return <LoadingSpinner text="加载房间..." />;
  if (!game) return <div className="p-6 text-center text-red-500">房间不存在</div>;

  // 如果游戏已开始，直接跳转
  if (game.status !== 'setup') {
    navigate(`/game/${code}`, { replace: true });
    return null;
  }

  return (
    <div className="min-h-screen bg-beige px-4 py-6 max-w-lg mx-auto">
      <GameCodeDisplay code={game.code} />

      <div className="mt-6">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold">
            玩家列表 ({players.length}人)
          </h2>
        </div>
        <PlayerList players={players} hostId={game.host_id} />
      </div>

      <div className="mt-6 flex flex-col gap-3">
        {isHost ? (
          <Button onClick={handleStart} size="lg" className="w-full">
            🚀 开始游戏
          </Button>
        ) : (
          <p className="text-center text-text-secondary text-sm">
            等待房主开始游戏...
          </p>
        )}
      </div>
    </div>
  );
}

import { useParams, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { getLocalPlayerId } from '../hooks/useLocalPlayer';
import { useGame } from '../hooks/useGame';
import { usePlayers } from '../hooks/usePlayers';
import { useRoundActions } from '../hooks/useRoundActions';
import {
  getTurnOrder, getSeriesUsage, isBanPhaseComplete,
  isPickPhaseComplete, isVotePhaseComplete, determineWinner,
} from '../lib/game-engine';
import { BANS_PER_PLAYER } from '../lib/constants';
import type { RoundWinner } from '../types';
import TurnOrderDisplay from '../components/game/TurnOrderDisplay';
import BanPhase from '../components/game/BanPhase';
import PickPhase from '../components/game/PickPhase';
import VotePhase from '../components/game/VotePhase';
import RoundSummary from '../components/game/RoundSummary';
import Button from '../components/ui/Button';
import LoadingSpinner from '../components/ui/LoadingSpinner';

export default function GamePlayPage() {
  const { code } = useParams<{ code: string }>();
  const navigate = useNavigate();
  const { game, loading: gameLoading } = useGame(code);
  const { players, loading: playersLoading } = usePlayers(game?.id);
  const roundNumber = game?.current_round || 1;
  const { bans, picks, votes, winner, loading: actionsLoading } = useRoundActions(game?.id, roundNumber);
  const [prevWinnerId, setPrevWinnerId] = useState<string | null>(null);

  const localPlayerId = getLocalPlayerId();
  const isHost = game?.host_id === localPlayerId;

  // 获取上一回合获胜者（用于排序）
  useEffect(() => {
    if (!game?.id || roundNumber <= 1) {
      setPrevWinnerId(null);
      return;
    }
    supabase
      .from('round_winners')
      .select('*')
      .eq('game_id', game.id)
      .eq('round_number', roundNumber - 1)
      .single()
      .then(({ data }) => {
        setPrevWinnerId((data as RoundWinner)?.player_id || null);
      });
  }, [game?.id, roundNumber]);

  if (gameLoading || playersLoading || actionsLoading) {
    return <LoadingSpinner text="加载游戏中..." />;
  }
  if (!game) return <div className="p-6 text-center text-red-500">游戏不存在</div>;

  const turnOrder = getTurnOrder(players, prevWinnerId);
  const phase = game.current_phase;

  // 计算 Ban 进度
  const currentBanCount = bans.filter((b) => b.round_number === roundNumber).length;
  const currentBanIndex = Math.floor(currentBanCount / BANS_PER_PLAYER) % turnOrder.length;
  const currentBanSlot = (currentBanCount % BANS_PER_PLAYER) + 1;
  const isMyBanTurn = turnOrder[currentBanIndex]?.player_id === localPlayerId;

  // 计算 Pick 进度
  const currentPickCount = picks.filter((p) => p.round_number === roundNumber).length;
  const currentPickIndex = currentPickCount;
  const isMyPickTurn = turnOrder[currentPickIndex]?.player_id === localPlayerId;

  // 系列使用情况
  const seriesUsage = getSeriesUsage(game.character_pool, picks, localPlayerId);

  // 检查阶段是否完成
  const banComplete = isBanPhaseComplete(bans, roundNumber, players.length);

  // ========== 房主操作：推进阶段 ==========
  const advancePhase = async (nextPhase: string, nextRound?: number) => {
    const updates: Record<string, unknown> = { current_phase: nextPhase };
    if (nextRound) updates.current_round = nextRound;

    const { error } = await supabase
      .from('games')
      .update(updates)
      .eq('id', game.id);

    if (error) alert('操作失败：' + error.message);
  };

  const handleAdvanceToPick = () => advancePhase('picking');
  const handleAdvanceToVote = () => advancePhase('voting');

  const handleConfirmWinner = async () => {
    const winnerId = determineWinner(votes);
    if (!winnerId) {
      alert('无法确定获胜者');
      return;
    }

    // 记录获胜者
    await supabase.from('round_winners').insert({
      game_id: game.id,
      round_number: roundNumber,
      player_id: winnerId,
    });

    advancePhase('round_summary');
  };

  const handleNextRound = () => advancePhase('banning', roundNumber + 1);

  const handleFinishGame = () => {
    supabase.from('games').update({ status: 'completed', current_phase: 'completed' }).eq('id', game.id);
    navigate(`/complete/${code}`);
  };

  // ========== 渲染不同阶段 ==========
  return (
    <div className="min-h-screen bg-beige px-3 py-4 max-w-lg mx-auto">
      {/* 顶栏 */}
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm font-medium text-text-secondary">
          第 {roundNumber}/{game.max_rounds} 回合
        </span>
        <span className="text-xs px-2 py-1 bg-surface rounded-full text-text-secondary">
          {phase === 'banning' ? 'Ban阶段' : phase === 'picking' ? 'Pick阶段' : phase === 'voting' ? '投票' : '结算'}
        </span>
      </div>

      {/* 顺序展示 */}
      {phase !== 'round_summary' && (
        <div className="mb-4">
          <TurnOrderDisplay
            order={turnOrder}
            currentPlayerId={
              phase === 'banning' ? turnOrder[currentBanIndex]?.player_id :
              phase === 'picking' ? turnOrder[currentPickIndex]?.player_id :
              null
            }
            phase={phase}
          />
        </div>
      )}

      {/* 阶段内容 */}
      {phase === 'banning' && (
        <>
          <BanPhase
            gameId={game.id}
            roundNumber={roundNumber}
            characterPool={game.character_pool}
            bans={bans}
            turnOrder={turnOrder}
            currentBanIndex={currentBanIndex}
            currentBanSlot={currentBanSlot}
            isMyTurn={isMyBanTurn}
            myPlayerId={localPlayerId}
          />
          {isHost && banComplete && (
            <div className="flex justify-center mt-4">
              <Button onClick={handleAdvanceToPick}>Ban 完成，进入 Pick →</Button>
            </div>
          )}
          {!isHost && banComplete && (
            <p className="text-center text-sm text-text-secondary mt-4">
              等待房主进入 Pick 阶段...
            </p>
          )}
        </>
      )}

      {phase === 'picking' && (
        <>
          <PickPhase
            gameId={game.id}
            roundNumber={roundNumber}
            characterPool={game.character_pool}
            bans={bans}
            picks={picks}
            turnOrder={turnOrder}
            currentPickIndex={currentPickIndex}
            isMyTurn={isMyPickTurn}
            myPlayerId={localPlayerId}
            seriesUsage={seriesUsage}
          />
          {isHost && isPickPhaseComplete(picks, roundNumber, players.length) && (
            <div className="flex justify-center mt-4">
              <Button onClick={handleAdvanceToVote} variant="secondary">Pick 完成，进入投票 →</Button>
            </div>
          )}
          {!isHost && isPickPhaseComplete(picks, roundNumber, players.length) && (
            <p className="text-center text-sm text-text-secondary mt-4">
              等待房主进入投票阶段...
            </p>
          )}
        </>
      )}

      {phase === 'voting' && (
        <>
          <VotePhase
            gameId={game.id}
            roundNumber={roundNumber}
            players={players}
            votes={votes}
            myPlayerId={localPlayerId}
          />
          {isHost && isVotePhaseComplete(votes, players.length) && (
            <div className="flex justify-center mt-4">
              <Button onClick={handleConfirmWinner} variant="secondary">
                确认获胜者 →
              </Button>
            </div>
          )}
          {!isHost && isVotePhaseComplete(votes, players.length) && (
            <p className="text-center text-sm text-text-secondary mt-4">
              等待房主确认获胜者...
            </p>
          )}
        </>
      )}

      {phase === 'round_summary' && (
        <RoundSummary
          roundNumber={roundNumber}
          bans={bans}
          picks={picks}
          winnerId={winner?.player_id || null}
          players={players}
          isLastRound={roundNumber >= game.max_rounds}
          isHost={isHost}
          onNextRound={handleNextRound}
          onFinishGame={handleFinishGame}
        />
      )}
    </div>
  );
}

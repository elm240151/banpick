import { useParams, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import type { Game, Player, Ban, Pick, RoundWinner } from '../types';
import { exportToExcel } from '../lib/export-excel';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import LoadingSpinner from '../components/ui/LoadingSpinner';

export default function GameCompletePage() {
  const { code } = useParams<{ code: string }>();
  const navigate = useNavigate();
  const [game, setGame] = useState<Game | null>(null);
  const [players, setPlayers] = useState<Player[]>([]);
  const [bans, setBans] = useState<Ban[]>([]);
  const [picks, setPicks] = useState<Pick[]>([]);
  const [winners, setWinners] = useState<RoundWinner[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!code) return;
    loadData();
  }, [code]);

  async function loadData() {
    const { data: g } = await supabase.from('games').select('*').eq('code', code?.toUpperCase()).single();
    if (!g) return;
    setGame(g as Game);

    const [pRes, bRes, pkRes, wRes] = await Promise.all([
      supabase.from('players').select('*').eq('game_id', g.id).order('original_order'),
      supabase.from('bans').select('*').eq('game_id', g.id).order('round_number'),
      supabase.from('picks').select('*').eq('game_id', g.id).order('round_number'),
      supabase.from('round_winners').select('*').eq('game_id', g.id).order('round_number'),
    ]);

    if (pRes.data) setPlayers(pRes.data as Player[]);
    if (bRes.data) setBans(bRes.data as Ban[]);
    if (pkRes.data) setPicks(pkRes.data as Pick[]);
    if (wRes.data) setWinners(wRes.data as RoundWinner[]);
    setLoading(false);
  }

  const handleExport = () => {
    if (!game) return;
    exportToExcel({ game, players, bans, picks, winners });
  };

  if (loading) return <LoadingSpinner text="加载结果..." />;
  if (!game) return <div className="p-6 text-center text-red-500">游戏不存在</div>;

  // 统计胜场
  const playerWins: Record<string, number> = {};
  for (const w of winners) {
    playerWins[w.player_id] = (playerWins[w.player_id] || 0) + 1;
  }

  const ranked = [...players].sort((a, b) => (playerWins[b.id] || 0) - (playerWins[a.id] || 0));

  return (
    <div className="min-h-screen bg-beige px-4 py-6 max-w-lg mx-auto">
      <div className="text-center mb-6">
        <h1 className="text-2xl font-bold text-text-primary">🎉 游戏结束！</h1>
        <p className="text-text-secondary text-sm mt-1">房间码：{game.code}</p>
      </div>

      {/* 排名 */}
      <Card className="mb-4">
        <h2 className="font-semibold text-text-primary mb-3">最终排名</h2>
        <div className="space-y-2">
          {ranked.map((p, idx) => {
            const wins = playerWins[p.id] || 0;
            const medals = ['🥇', '🥈', '🥉'];
            return (
              <div
                key={p.id}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl
                  ${idx === 0 ? 'bg-pink-light' : 'bg-surface-alt'}`}
              >
                <span className="text-xl">{medals[idx] || `#${idx + 1}`}</span>
                <span className="font-medium flex-1">{p.display_name}</span>
                <span className="text-lg font-bold text-blue-dark">{wins}胜</span>
              </div>
            );
          })}
        </div>
      </Card>

      {/* 回合明细 */}
      <Card className="mb-4">
        <h2 className="font-semibold text-text-primary mb-3">回合回顾</h2>
        <div className="space-y-2 max-h-64 overflow-y-auto">
          {Array.from({ length: game.max_rounds }, (_, i) => i + 1).map((r) => {
            const winner = winners.find((w) => w.round_number === r);
            const winnerName = winner
              ? players.find((pl) => pl.id === winner.player_id)?.display_name
              : '—';
            return (
              <div key={r} className="flex items-center gap-2 text-sm px-3 py-1.5 bg-surface-alt rounded-lg">
                <span className="text-text-secondary w-16">第{r}回合</span>
                <span>🏆 {winnerName}</span>
              </div>
            );
          })}
        </div>
      </Card>

      <div className="space-y-3">
        <Button onClick={handleExport} size="lg" className="w-full">
          📥 导出 Excel
        </Button>
        <Button onClick={() => navigate('/stats')} variant="secondary" className="w-full">
          📊 查看全局统计
        </Button>
        <Button onClick={() => navigate('/')} variant="ghost" className="w-full">
          🏠 返回首页
        </Button>
      </div>
    </div>
  );
}

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { getLocalPlayerId, setLocalPlayerName } from '../hooks/useLocalPlayer';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';

export default function JoinGamePage() {
  const navigate = useNavigate();
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [joining, setJoining] = useState(false);
  const [error, setError] = useState('');

  const handleJoin = async () => {
    if (!code.trim() || !name.trim()) return;
    setJoining(true);
    setError('');

    const upperCode = code.trim().toUpperCase();
    const playerId = getLocalPlayerId();

    // 查找游戏
    const { data: game, error: gameErr } = await supabase
      .from('games')
      .select('id, status')
      .eq('code', upperCode)
      .single();

    if (gameErr || !game) {
      setError('房间不存在，请检查房间码');
      setJoining(false);
      return;
    }

    if (game.status !== 'setup') {
      setError('游戏已经开始，无法加入');
      setJoining(false);
      return;
    }

    // 检查名字是否重复
    const { data: existing } = await supabase
      .from('players')
      .select('id')
      .eq('game_id', game.id)
      .eq('display_name', name.trim())
      .single();

    if (existing) {
      setError('该昵称已被使用，请换一个');
      setJoining(false);
      return;
    }

    // 获取当前最大 order
    const { data: players } = await supabase
      .from('players')
      .select('original_order')
      .eq('game_id', game.id)
      .order('original_order', { ascending: false })
      .limit(1);

    const nextOrder = (players?.[0]?.original_order || 0) + 1;

    // 加入
    const { error: joinErr } = await supabase
      .from('players')
      .insert({
        id: playerId,
        game_id: game.id,
        display_name: name.trim(),
        original_order: nextOrder,
        is_host: false,
      });

    if (joinErr) {
      setError('加入失败：' + joinErr.message);
      setJoining(false);
      return;
    }

    setLocalPlayerName(name.trim());
    navigate(`/lobby/${upperCode}`);
  };

  return (
    <div className="min-h-screen bg-beige px-4 py-6 max-w-lg mx-auto">
      <h1 className="text-2xl font-bold text-text-primary mb-6">加入游戏</h1>

      <div className="space-y-5">
        <Input
          label="房间码"
          placeholder="输入房间码，如 AZURE-FOX"
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          maxLength={12}
        />

        <Input
          label="你的昵称"
          placeholder="输入你的名字"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        {error && (
          <p className="text-red-500 text-sm text-center">{error}</p>
        )}

        <Button
          onClick={handleJoin}
          disabled={!code.trim() || !name.trim() || joining}
          size="lg"
          className="w-full"
        >
          {joining ? '加入中...' : '加入游戏'}
        </Button>
      </div>
    </div>
  );
}

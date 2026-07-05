import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { generateGameCode } from '../lib/game-code';
import { parseCharacterPool } from '../lib/game-engine';
import { getLocalPlayerId, setLocalPlayerName } from '../hooks/useLocalPlayer';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Card from '../components/ui/Card';

// 从 txt 文件加载默认角色池
import defaultPoolText from '../../角色池.txt?raw';

export default function CreateGamePage() {
  const navigate = useNavigate();
  const [playerCount, setPlayerCount] = useState(3);
  const [maxRounds, setMaxRounds] = useState(10);
  const [hostName, setHostName] = useState('');
  const [poolText, setPoolText] = useState(defaultPoolText);
  const [creating, setCreating] = useState(false);

  const characters = parseCharacterPool(poolText);

  const handleCreate = async () => {
    if (!hostName.trim()) return;
    if (characters.length === 0) return;

    setCreating(true);
    const code = generateGameCode();
    const hostId = getLocalPlayerId();
    setLocalPlayerName(hostName.trim());

    // 创建游戏
    const { data: game, error: gameErr } = await supabase
      .from('games')
      .insert({
        code,
        character_pool: characters,
        max_rounds: maxRounds,
        status: 'setup',
        current_round: 0,
        current_phase: 'setup',
        host_id: hostId,
      })
      .select()
      .single();

    if (gameErr || !game) {
      alert('创建失败：' + (gameErr?.message || '未知错误'));
      setCreating(false);
      return;
    }

    // 加入房主
    const { error: playerErr } = await supabase
      .from('players')
      .insert({
        id: hostId,
        game_id: game.id,
        display_name: hostName.trim(),
        original_order: 1,
        is_host: true,
      });

    if (playerErr) {
      alert('加入失败：' + playerErr.message);
      setCreating(false);
      return;
    }

    setCreating(false);
    navigate(`/lobby/${code}`);
  };

  return (
    <div className="min-h-screen bg-beige px-4 py-6 max-w-lg mx-auto">
      <h1 className="text-2xl font-bold text-text-primary mb-6">创建新游戏</h1>

      <div className="space-y-5">
        <Input
          label="你的昵称"
          placeholder="输入你的名字"
          value={hostName}
          onChange={(e) => setHostName(e.target.value)}
        />

        <Card>
          <label className="block text-sm font-medium text-text-secondary mb-2">玩家数量</label>
          <div className="flex gap-2">
            {[3, 4, 5].map((n) => (
              <button
                key={n}
                onClick={() => setPlayerCount(n)}
                className={`flex-1 py-2 rounded-xl text-lg font-bold transition-all cursor-pointer
                  ${playerCount === n
                    ? 'bg-blue-medium text-white'
                    : 'bg-surface-alt text-text-secondary hover:bg-beige-dark'
                  }`}
              >
                {n}人
              </button>
            ))}
          </div>
        </Card>

        <Card>
          <label className="block text-sm font-medium text-text-secondary mb-2">总回合数</label>
          <div className="flex gap-2 flex-wrap">
            {[10, 12, 15, 18, 20].map((n) => (
              <button
                key={n}
                onClick={() => setMaxRounds(n)}
                className={`px-4 py-2 rounded-xl font-bold transition-all cursor-pointer
                  ${maxRounds === n
                    ? 'bg-blue-medium text-white'
                    : 'bg-surface-alt text-text-secondary hover:bg-beige-dark'
                  }`}
              >
                {n}回合
              </button>
            ))}
          </div>
        </Card>

        <Card>
          <label className="block text-sm font-medium text-text-secondary mb-2">
            角色池（可编辑，每行格式：编号 角色1、角色2、...）
          </label>
          <textarea
            value={poolText}
            onChange={(e) => setPoolText(e.target.value)}
            className="w-full h-48 px-3 py-2 bg-surface-alt border border-beige-dark rounded-xl
              text-sm text-text-primary focus:outline-none focus:border-blue-medium resize-y"
          />
          <p className="text-xs text-text-secondary mt-1">
            已识别 {characters.length} 个角色
          </p>
        </Card>

        <Button
          onClick={handleCreate}
          disabled={!hostName.trim() || characters.length === 0 || creating}
          size="lg"
          className="w-full"
        >
          {creating ? '创建中...' : '创建游戏'}
        </Button>
      </div>
    </div>
  );
}

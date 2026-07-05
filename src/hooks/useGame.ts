import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import type { Game } from '../types';

export function useGame(gameCode: string | undefined) {
  const [game, setGame] = useState<Game | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!gameCode) {
      setLoading(false);
      return;
    }

    // 初始加载
    const loadGame = async () => {
      const { data, error: err } = await supabase
        .from('games')
        .select('*')
        .eq('code', gameCode.toUpperCase())
        .single();

      if (err) {
        setError('游戏房间不存在');
        setLoading(false);
        return;
      }

      setGame(data as Game);
      setLoading(false);
    };

    loadGame();

    // 实时订阅
    const channel = supabase
      .channel(`game:${gameCode}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'games',
          filter: `code=eq.${gameCode.toUpperCase()}`,
        },
        (payload) => {
          setGame(payload.new as Game);
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [gameCode]);

  return { game, loading, error };
}

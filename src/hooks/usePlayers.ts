import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import type { Player } from '../types';

export function usePlayers(gameId: string | undefined) {
  const [players, setPlayers] = useState<Player[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!gameId) {
      setLoading(false);
      return;
    }

    const loadPlayers = async () => {
      const { data, error } = await supabase
        .from('players')
        .select('*')
        .eq('game_id', gameId)
        .order('original_order');

      if (!error && data) {
        setPlayers(data as Player[]);
      }
      setLoading(false);
    };

    loadPlayers();

    const channel = supabase
      .channel(`players:${gameId}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'players', filter: `game_id=eq.${gameId}` },
        () => { loadPlayers(); },
      )
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [gameId]);

  return { players, loading };
}

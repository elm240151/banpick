import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import type { Ban, Pick, Vote, RoundWinner } from '../types';

export function useRoundActions(gameId: string | undefined, roundNumber: number) {
  const [bans, setBans] = useState<Ban[]>([]);
  const [picks, setPicks] = useState<Pick[]>([]);
  const [votes, setVotes] = useState<Vote[]>([]);
  const [winner, setWinner] = useState<RoundWinner | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!gameId || roundNumber < 1) {
      setLoading(false);
      return;
    }

    const loadAll = async () => {
      setLoading(true);
      const [bansRes, picksRes, votesRes, winnerRes] = await Promise.all([
        supabase.from('bans').select('*').eq('game_id', gameId).eq('round_number', roundNumber).order('ban_slot'),
        supabase.from('picks').select('*').eq('game_id', gameId).eq('round_number', roundNumber).order('pick_order'),
        supabase.from('votes').select('*').eq('game_id', gameId).eq('round_number', roundNumber),
        supabase.from('round_winners').select('*').eq('game_id', gameId).eq('round_number', roundNumber).single(),
      ]);

      if (!bansRes.error) setBans(bansRes.data as Ban[]);
      if (!picksRes.error) setPicks(picksRes.data as Pick[]);
      if (!votesRes.error) setVotes(votesRes.data as Vote[]);
      if (!winnerRes.error) setWinner(winnerRes.data as RoundWinner);
      setLoading(false);
    };

    loadAll();

    // 实时订阅
    const channel = supabase
      .channel(`actions:${gameId}:${roundNumber}`)
      .on('postgres_changes',
        { event: '*', schema: 'public', table: 'bans', filter: `game_id=eq.${gameId}` },
        () => { loadAll(); })
      .on('postgres_changes',
        { event: '*', schema: 'public', table: 'picks', filter: `game_id=eq.${gameId}` },
        () => { loadAll(); })
      .on('postgres_changes',
        { event: '*', schema: 'public', table: 'votes', filter: `game_id=eq.${gameId}` },
        () => { loadAll(); })
      .on('postgres_changes',
        { event: '*', schema: 'public', table: 'round_winners', filter: `game_id=eq.${gameId}` },
        () => { loadAll(); })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [gameId, roundNumber]);

  return { bans, picks, votes, winner, loading };
}

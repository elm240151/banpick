import type { Player } from '../../types';

interface PlayerListProps {
  players: Player[];
  hostId?: string;
  draggable?: boolean;
  onReorder?: (fromIdx: number, toIdx: number) => void;
}

export default function PlayerList({ players, hostId }: PlayerListProps) {
  const sorted = [...players].sort((a, b) => a.original_order - b.original_order);

  return (
    <div className="space-y-2">
      {sorted.map((p, idx) => (
        <div
          key={p.id}
          className="flex items-center gap-3 px-4 py-3 bg-surface-alt rounded-xl"
        >
          <span className="w-6 h-6 rounded-full bg-blue-light text-blue-dark text-xs font-bold
            flex items-center justify-center flex-shrink-0">
            {idx + 1}
          </span>
          <span className="font-medium flex-1">{p.display_name}</span>
          {p.is_host && (
            <span className="text-xs px-2 py-0.5 bg-pink-light text-pink-dark rounded-full font-medium">
              房主
            </span>
          )}
        </div>
      ))}
    </div>
  );
}

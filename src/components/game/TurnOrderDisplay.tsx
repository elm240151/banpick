import type { TurnOrder } from '../../types';

interface TurnOrderDisplayProps {
  order: TurnOrder[];
  currentPlayerId: string | null;
  phase: string;
}

export default function TurnOrderDisplay({ order, currentPlayerId, phase }: TurnOrderDisplayProps) {
  const phaseLabel: Record<string, string> = {
    banning: 'Ban 阶段',
    picking: 'Pick 阶段',
    voting: '投票阶段',
  };

  return (
    <div className="bg-surface-alt rounded-xl p-3">
      <div className="text-xs text-text-secondary mb-2">
        {phaseLabel[phase] || phase} · 当前顺序
      </div>
      <div className="flex gap-2 overflow-x-auto">
        {order.map((p, idx) => {
          const isCurrent = p.player_id === currentPlayerId;
          return (
            <div
              key={p.player_id}
              className={`flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium
                transition-all
                ${isCurrent
                  ? 'bg-blue-medium text-white shadow-sm'
                  : 'bg-surface border border-beige-dark text-text-secondary'
                }`}
            >
              <span className="text-xs opacity-70">#{idx + 1}</span>
              {p.display_name}
              {isCurrent && <span className="text-xs ml-0.5">👈</span>}
            </div>
          );
        })}
      </div>
    </div>
  );
}

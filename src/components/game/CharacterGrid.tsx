import type { Character } from '../../types';
import CharacterCard from '../ui/CharacterCard';

interface CharacterGridProps {
  characters: Character[];
  selectedNames: Set<string>;
  disabledNames: Set<string>;
  variant?: 'ban' | 'pick';
  onSelect: (character: Character) => void;
  maxSelect?: number;
}

export default function CharacterGrid({
  characters,
  selectedNames,
  disabledNames,
  variant = 'pick',
  onSelect,
  maxSelect = 1,
}: CharacterGridProps) {
  // 按系列分组
  const grouped: Record<number, Character[]> = {};
  for (const c of characters) {
    if (!grouped[c.series]) grouped[c.series] = [];
    grouped[c.series].push(c);
  }

  const seriesNumbers = Object.keys(grouped).map(Number).sort((a, b) => a - b);
  const canSelectMore = selectedNames.size < maxSelect;

  return (
    <div className="space-y-4">
      {seriesNumbers.map((series) => (
        <div key={series}>
          <div className="text-xs text-text-secondary font-medium mb-1.5 px-1">
            系列 {series}
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
            {grouped[series].map((char) => {
              const isSelected = selectedNames.has(char.name);
              const isDisabled = disabledNames.has(char.name) || (!isSelected && !canSelectMore);
              return (
                <CharacterCard
                  key={char.name}
                  character={char}
                  selected={isSelected}
                  disabled={isDisabled}
                  variant={variant}
                  onClick={() => onSelect(char)}
                />
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

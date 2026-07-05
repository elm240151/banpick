import type { Character } from '../../types';

interface CharacterCardProps {
  character: Character;
  selected?: boolean;
  disabled?: boolean;
  variant?: 'ban' | 'pick' | 'default';
  onClick?: () => void;
}

const variantStyles = {
  ban: 'border-red-300 bg-red-50 text-red-700',
  pick: 'border-blue-300 bg-blue-50 text-blue-700',
  default: 'border-beige-dark bg-surface hover:border-blue-light hover:shadow-md',
};

const variantBadge = {
  ban: 'BAN',
  pick: 'PICK',
  default: '',
};

export default function CharacterCard({
  character,
  selected = false,
  disabled = false,
  variant = 'default',
  onClick,
}: CharacterCardProps) {
  const style = selected ? variantStyles[variant] : variantStyles.default;

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`relative w-full px-3 py-2.5 rounded-xl border-2 text-sm font-medium
        transition-all duration-200 text-center
        ${style}
        ${disabled ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer active:scale-95'}
        ${selected ? 'ring-2 ring-offset-1 ' + (variant === 'ban' ? 'ring-red-300' : 'ring-blue-300') : ''}
      `}
    >
      {selected && variantBadge[variant] && (
        <span className={`absolute -top-2 -right-2 text-xs px-1.5 py-0.5 rounded-full font-bold
          ${variant === 'ban' ? 'bg-red-400 text-white' : 'bg-blue-medium text-white'}`}>
          {variantBadge[variant]}
        </span>
      )}
      <span className="text-xs text-text-secondary block">S{character.series}</span>
      <span className="block truncate">{character.name}</span>
    </button>
  );
}

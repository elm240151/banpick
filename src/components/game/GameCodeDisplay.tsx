import { useState } from 'react';

interface GameCodeDisplayProps {
  code: string;
}

export default function GameCodeDisplay({ code }: GameCodeDisplayProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="text-center">
      <p className="text-sm text-text-secondary mb-2">房间码</p>
      <button
        onClick={handleCopy}
        className="text-3xl font-bold tracking-widest text-blue-dark hover:text-blue-medium
          transition-colors cursor-pointer select-all"
      >
        {code}
      </button>
      <p className="text-xs text-text-secondary mt-1">
        {copied ? '✅ 已复制！' : '点击复制，分享给朋友'}
      </p>
    </div>
  );
}

export default function LoadingSpinner({ text = '加载中...' }: { text?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 gap-3">
      <div className="w-8 h-8 border-3 border-beige-dark border-t-blue-medium rounded-full animate-spin" />
      <span className="text-sm text-text-secondary">{text}</span>
    </div>
  );
}

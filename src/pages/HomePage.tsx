import { useNavigate } from 'react-router-dom';
import Button from '../components/ui/Button';

export default function HomePage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 py-12 bg-beige">
      <div className="text-center mb-10">
        <h1 className="text-4xl font-bold text-text-primary mb-2">🎮 BanPick</h1>
        <p className="text-text-secondary">和朋友一起玩角色 Ban/Pick 对战</p>
      </div>

      <div className="w-full max-w-sm space-y-4">
        <Button
          onClick={() => navigate('/create')}
          size="lg"
          className="w-full"
        >
          ➕ 创建新游戏
        </Button>

        <Button
          onClick={() => navigate('/join')}
          variant="secondary"
          size="lg"
          className="w-full"
        >
          🔗 加入游戏
        </Button>

        <div className="pt-4 border-t border-beige-dark">
          <Button
            onClick={() => navigate('/stats')}
            variant="ghost"
            size="md"
            className="w-full"
          >
            📊 查看全局统计
          </Button>
        </div>
      </div>

      <p className="mt-12 text-xs text-text-secondary text-center">
        无需注册 · 输入房间码即可加入 · 可添加到手机主屏幕
      </p>
    </div>
  );
}

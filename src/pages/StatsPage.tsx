import { useNavigate } from 'react-router-dom';
import { useStats } from '../hooks/useStats';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import EmptyState from '../components/ui/EmptyState';
import { useState } from 'react';

export default function StatsPage() {
  const navigate = useNavigate();
  const { stats, loading } = useStats();
  const [sortBy, setSortBy] = useState<'pick_rate' | 'ban_rate' | 'win_rate'>('pick_rate');
  const [sortDesc, setSortDesc] = useState(true);

  const sorted = [...stats].sort((a, b) => {
    const diff = a[sortBy] - b[sortBy];
    return sortDesc ? -diff : diff;
  });

  const toggleSort = (key: typeof sortBy) => {
    if (sortBy === key) {
      setSortDesc(!sortDesc);
    } else {
      setSortBy(key);
      setSortDesc(true);
    }
  };

  const sortIndicator = (key: typeof sortBy) => {
    if (sortBy !== key) return '';
    return sortDesc ? ' ↓' : ' ↑';
  };

  return (
    <div className="min-h-screen bg-beige px-3 py-6 max-w-lg mx-auto">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-bold text-text-primary">📊 全局统计</h1>
        <Button onClick={() => navigate('/')} variant="ghost" size="sm">← 返回</Button>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : stats.length === 0 ? (
        <EmptyState
          icon="📭"
          title="暂无数据"
          description="完成一局游戏后即可查看统计"
          action={<Button onClick={() => navigate('/')} size="sm">去创建游戏</Button>}
        />
      ) : (
        <Card padding="sm">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-beige-dark">
                  <th className="text-left py-2 px-2 text-text-secondary font-medium">角色</th>
                  <th
                    className="text-right py-2 px-2 text-text-secondary font-medium cursor-pointer hover:text-blue-medium"
                    onClick={() => toggleSort('pick_rate')}
                  >
                    Pick率{sortIndicator('pick_rate')}
                  </th>
                  <th
                    className="text-right py-2 px-2 text-text-secondary font-medium cursor-pointer hover:text-blue-medium"
                    onClick={() => toggleSort('ban_rate')}
                  >
                    Ban率{sortIndicator('ban_rate')}
                  </th>
                  <th
                    className="text-right py-2 px-2 text-text-secondary font-medium cursor-pointer hover:text-blue-medium"
                    onClick={() => toggleSort('win_rate')}
                  >
                    胜率{sortIndicator('win_rate')}
                  </th>
                </tr>
              </thead>
              <tbody>
                {sorted.map((s) => (
                  <tr key={s.character_name} className="border-b border-beige-dark/50 hover:bg-beige/50">
                    <td className="py-2 px-2 font-medium">{s.character_name}</td>
                    <td className="py-2 px-2 text-right">
                      <span className="text-blue-dark">{s.pick_rate.toFixed(1)}%</span>
                      <span className="text-xs text-text-secondary ml-1">({s.pick_count})</span>
                    </td>
                    <td className="py-2 px-2 text-right">
                      <span className="text-red-500">{s.ban_rate.toFixed(1)}%</span>
                      <span className="text-xs text-text-secondary ml-1">({s.ban_count})</span>
                    </td>
                    <td className="py-2 px-2 text-right">
                      <span className="text-pink-dark font-medium">{s.win_rate.toFixed(1)}%</span>
                      <span className="text-xs text-text-secondary ml-1">({s.win_count})</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}

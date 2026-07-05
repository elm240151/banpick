import * as XLSX from 'xlsx';
import type { Game, Player, Ban, Pick, RoundWinner } from '../types';

interface ExportData {
  game: Game;
  players: Player[];
  bans: Ban[];
  picks: Pick[];
  winners: RoundWinner[];
}

/**
 * 导出游戏数据为 Excel 文件
 */
export function exportToExcel(data: ExportData) {
  const { game, players, bans, picks, winners } = data;

  const wb = XLSX.utils.book_new();

  // ===== Sheet 1: 对局摘要 =====
  const playerWins: Record<string, number> = {};
  for (const w of winners) {
    playerWins[w.player_id] = (playerWins[w.player_id] || 0) + 1;
  }

  const summaryRows = [
    ['房间码', game.code],
    ['日期', new Date(game.created_at).toLocaleString('zh-CN')],
    ['玩家数', players.length],
    ['总回合数', game.max_rounds],
    [''],
    ['玩家', '获胜回合数', '胜率'],
  ];

  for (const p of players) {
    const wins = playerWins[p.id] || 0;
    summaryRows.push([
      p.display_name,
      wins,
      game.max_rounds > 0 ? ((wins / game.max_rounds) * 100).toFixed(1) + '%' : '0%',
    ]);
  }

  const ws1 = XLSX.utils.aoa_to_sheet(summaryRows);
  ws1['!cols'] = [{ wch: 15 }, { wch: 15 }, { wch: 10 }];
  XLSX.utils.book_append_sheet(wb, ws1, '对局摘要');

  // ===== Sheet 2: 回合明细 =====
  const detailRows = [['回合', 'Ban列表', 'Pick列表', '获胜者']];

  for (let r = 1; r <= game.max_rounds; r++) {
    const roundBans = bans.filter((b) => b.round_number === r);
    const roundPicks = picks.filter((p) => p.round_number === r);
    const roundWinner = winners.find((w) => w.round_number === r);

    const banStr = roundBans
      .map((b) => `${b.character_name}(${players.find((pl) => pl.id === b.player_id)?.display_name || '?'})`)
      .join('、');

    const pickStr = roundPicks
      .map((p) => `${p.character_name}(${players.find((pl) => pl.id === p.player_id)?.display_name || '?'})`)
      .join('、');

    const winnerName = roundWinner
      ? players.find((pl) => pl.id === roundWinner.player_id)?.display_name || '?'
      : '—';

    detailRows.push([`第${r}回合`, banStr, pickStr, winnerName]);
  }

  const ws2 = XLSX.utils.aoa_to_sheet(detailRows);
  ws2['!cols'] = [{ wch: 10 }, { wch: 40 }, { wch: 40 }, { wch: 12 }];
  XLSX.utils.book_append_sheet(wb, ws2, '回合明细');

  // ===== Sheet 3: 玩家选角 =====
  const playerPickRows: (string | number)[][] = [];
  for (const p of players) {
    playerPickRows.push([p.display_name]);
    playerPickRows.push(['回合', '选择的角色', '是否获胜']);

    for (let r = 1; r <= game.max_rounds; r++) {
      const pick = picks.find((pk) => pk.round_number === r && pk.player_id === p.id);
      const winner = winners.find((w) => w.round_number === r);
      const won = winner?.player_id === p.id;

      playerPickRows.push([
        `第${r}回合`,
        pick?.character_name || '—',
        won ? '✅ 获胜' : '',
      ]);
    }
    playerPickRows.push(['']); // 空行分隔
  }

  const ws3 = XLSX.utils.aoa_to_sheet(playerPickRows);
  ws3['!cols'] = [{ wch: 10 }, { wch: 25 }, { wch: 12 }];
  XLSX.utils.book_append_sheet(wb, ws3, '玩家选角');

  // 下载
  XLSX.writeFile(wb, `BanPick_${game.code}_${new Date().toISOString().slice(0, 10)}.xlsx`);
}

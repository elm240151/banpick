-- BanPick 数据库初始化脚本
-- 在 Supabase SQL Editor 中运行

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 游戏对局表
CREATE TABLE IF NOT EXISTS games (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  code TEXT UNIQUE NOT NULL,
  status TEXT NOT NULL DEFAULT 'setup'
    CHECK (status IN ('setup','banning','picking','voting','round_summary','completed')),
  character_pool JSONB NOT NULL DEFAULT '[]',
  max_rounds INTEGER NOT NULL CHECK (max_rounds BETWEEN 10 AND 20),
  current_round INTEGER NOT NULL DEFAULT 0,
  current_phase TEXT NOT NULL DEFAULT 'setup'
    CHECK (current_phase IN ('setup','banning','picking','voting','round_summary','completed')),
  host_id UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 玩家表
CREATE TABLE IF NOT EXISTS players (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  game_id UUID NOT NULL REFERENCES games(id) ON DELETE CASCADE,
  display_name TEXT NOT NULL,
  original_order INTEGER NOT NULL,
  is_host BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_players_game_name ON players(game_id, display_name);

-- Ban记录表
CREATE TABLE IF NOT EXISTS bans (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  game_id UUID NOT NULL REFERENCES games(id) ON DELETE CASCADE,
  round_number INTEGER NOT NULL,
  player_id UUID NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  character_name TEXT NOT NULL,
  ban_slot INTEGER NOT NULL CHECK (ban_slot IN (1, 2)),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Pick记录表
CREATE TABLE IF NOT EXISTS picks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  game_id UUID NOT NULL REFERENCES games(id) ON DELETE CASCADE,
  round_number INTEGER NOT NULL,
  player_id UUID NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  character_name TEXT NOT NULL,
  pick_order INTEGER NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 回合获胜者表
CREATE TABLE IF NOT EXISTS round_winners (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  game_id UUID NOT NULL REFERENCES games(id) ON DELETE CASCADE,
  round_number INTEGER NOT NULL,
  player_id UUID NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(game_id, round_number)
);

-- 投票表
CREATE TABLE IF NOT EXISTS votes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  game_id UUID NOT NULL REFERENCES games(id) ON DELETE CASCADE,
  round_number INTEGER NOT NULL,
  voter_id UUID NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  voted_for_id UUID NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(game_id, round_number, voter_id)
);

-- 性能索引
CREATE INDEX IF NOT EXISTS idx_bans_game_round ON bans(game_id, round_number);
CREATE INDEX IF NOT EXISTS idx_picks_game_round ON picks(game_id, round_number);
CREATE INDEX IF NOT EXISTS idx_picks_player ON picks(player_id);
CREATE INDEX IF NOT EXISTS idx_bans_character ON bans(character_name);
CREATE INDEX IF NOT EXISTS idx_picks_character ON picks(character_name);
CREATE INDEX IF NOT EXISTS idx_round_winners_player ON round_winners(player_id);

-- RLS 策略（允许公开访问，后续可加强）
ALTER TABLE games ENABLE ROW LEVEL SECURITY;
ALTER TABLE players ENABLE ROW LEVEL SECURITY;
ALTER TABLE bans ENABLE ROW LEVEL SECURITY;
ALTER TABLE picks ENABLE ROW LEVEL SECURITY;
ALTER TABLE round_winners ENABLE ROW LEVEL SECURITY;
ALTER TABLE votes ENABLE ROW LEVEL SECURITY;

-- 公开读取
CREATE POLICY "public_read" ON games FOR SELECT USING (true);
CREATE POLICY "public_read" ON players FOR SELECT USING (true);
CREATE POLICY "public_read" ON bans FOR SELECT USING (true);
CREATE POLICY "public_read" ON picks FOR SELECT USING (true);
CREATE POLICY "public_read" ON round_winners FOR SELECT USING (true);
CREATE POLICY "public_read" ON votes FOR SELECT USING (true);

-- 公开写入
CREATE POLICY "public_insert" ON games FOR INSERT WITH CHECK (true);
CREATE POLICY "public_update" ON games FOR UPDATE USING (true);
CREATE POLICY "public_insert" ON players FOR INSERT WITH CHECK (true);
CREATE POLICY "public_insert" ON bans FOR INSERT WITH CHECK (true);
CREATE POLICY "public_insert" ON picks FOR INSERT WITH CHECK (true);
CREATE POLICY "public_insert" ON round_winners FOR INSERT WITH CHECK (true);
CREATE POLICY "public_insert" ON votes FOR INSERT WITH CHECK (true);

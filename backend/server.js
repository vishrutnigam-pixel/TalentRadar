import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import pg from 'pg';
import { clerkMiddleware, getAuth } from '@clerk/express';

dotenv.config();

if (!process.env.DATABASE_URL) {
  console.error('Missing DATABASE_URL in backend/.env');
  process.exit(1);
}

const app = express();
const PORT = process.env.PORT || 5000;

const allowedOrigins = (process.env.FRONTEND_URL || 'http://localhost:5173')
  .split(',')
  .map((o) => o.trim());

app.use(
  cors({
    origin: (origin, cb) => {
      if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
      return cb(null, false);
    },
    credentials: true,
  })
);
app.use(express.json({ limit: '1mb' }));
app.use(clerkMiddleware());

const { Pool } = pg;
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

const requireApiAuth = (req, res, next) => {
  const { userId } = getAuth(req);
  if (!userId) {
    return res.status(401).json({ error: 'Authentication required. Please sign in.' });
  }
  req.userId = userId;
  return next();
};

const mapPlayer = (row) => ({
  id: row.id,
  sport: row.sport,
  name: row.name,
  age: row.age,
  position: row.position,
  preferredFoot: row.preferred_foot,
  height: row.height,
  weight: row.weight,
  location: row.location,
  club: row.club,
  marketValue: row.market_value,
  isVerified: row.is_verified,
  overallScore: row.overall_score,
  stats: row.stats || {},
  scoutNotes: row.scout_notes || '',
  careerStats: row.career_stats || {},
  contact: row.contact || {},
  videoUrl: row.video_url || '',
  createdBy: row.created_by || null,
  createdAt: row.created_at,
});

const mapTrial = (row) => ({
  id: row.id,
  sport: row.sport,
  title: row.title,
  organizer: row.organizer,
  city: row.city,
  venue: row.venue,
  date: row.trial_date instanceof Date ? row.trial_date.toISOString().slice(0, 10) : String(row.trial_date).slice(0, 10),
  ageGroup: row.age_group,
  fee: row.fee,
  spots: row.spots,
  createdBy: row.created_by || null,
});

// Health check
app.get('/api/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ ok: true, database: 'connected' });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// ---------- Players ----------
app.get('/api/players', async (req, res) => {
  try {
    const { sport } = req.query;
    const query = sport
      ? 'SELECT * FROM players WHERE LOWER(sport) = LOWER($1) ORDER BY created_at DESC'
      : 'SELECT * FROM players ORDER BY created_at DESC';
    const values = sport ? [sport] : [];
    const result = await pool.query(query, values);
    res.json(result.rows.map(mapPlayer));
  } catch (err) {
    console.error('GET /api/players failed:', err);
    res.status(500).json({ error: 'Failed to retrieve players' });
  }
});

app.post('/api/players', requireApiAuth, async (req, res) => {
  try {
    const {
      sport,
      name,
      age,
      position,
      preferredFoot,
      height,
      weight,
      location,
      club,
      marketValue,
      overallScore,
      stats,
      scoutNotes,
      careerStats,
      contact,
      videoUrl,
    } = req.body;

    if (!sport || !name || !location) {
      return res.status(400).json({ error: 'sport, name, and location are required.' });
    }

    const result = await pool.query(
      `INSERT INTO players (
        sport, name, age, position, preferred_foot, height, weight,
        location, club, market_value, is_verified, overall_score,
        stats, scout_notes, career_stats, contact, video_url, created_by
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,false,$11,$12,$13,$14,$15,$16,$17)
      RETURNING *`,
      [
        String(sport).slice(0, 50),
        String(name).trim().slice(0, 100),
        Number(age) || 18,
        String(position || 'Prospect').slice(0, 100),
        String(preferredFoot || 'Right').slice(0, 50),
        Number(height) || null,
        Number(weight) || null,
        String(location).trim().slice(0, 100),
        String(club || 'Free Agent').slice(0, 100),
        String(marketValue || 'Open Tier').slice(0, 50),
        Number(overallScore) || 75,
        JSON.stringify(stats || {}),
        String(scoutNotes || ''),
        JSON.stringify(careerStats || {}),
        JSON.stringify(contact || {}),
        String(videoUrl || ''),
        req.userId,
      ]
    );

    res.status(201).json(mapPlayer(result.rows[0]));
  } catch (err) {
    console.error('POST /api/players failed:', err);
    res.status(500).json({ error: 'Failed to save player' });
  }
});

app.delete('/api/players/:id', requireApiAuth, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ error: 'Invalid player id' });

    const result = await pool.query(
      'DELETE FROM players WHERE id = $1 AND created_by = $2 RETURNING id',
      [id, req.userId]
    );
    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Player not found or not owned by your account' });
    }
    res.json({ deletedId: id });
  } catch (err) {
    console.error('DELETE /api/players failed:', err);
    res.status(500).json({ error: 'Failed to delete player' });
  }
});

// ---------- Shortlists (per signed-in user) ----------
app.get('/api/shortlist', requireApiAuth, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT p.* FROM shortlists s
       JOIN players p ON p.id = s.player_id
       WHERE s.user_id = $1
       ORDER BY s.created_at DESC`,
      [req.userId]
    );
    res.json(result.rows.map(mapPlayer));
  } catch (err) {
    console.error('GET /api/shortlist failed:', err);
    res.status(500).json({ error: 'Failed to load shortlist' });
  }
});

app.post('/api/shortlist/:playerId', requireApiAuth, async (req, res) => {
  try {
    const playerId = Number(req.params.playerId);
    if (!Number.isInteger(playerId)) return res.status(400).json({ error: 'Invalid playerId' });

    const existing = await pool.query(
      'SELECT id FROM shortlists WHERE user_id = $1 AND player_id = $2',
      [req.userId, playerId]
    );

    if (existing.rowCount > 0) {
      await pool.query('DELETE FROM shortlists WHERE user_id = $1 AND player_id = $2', [
        req.userId,
        playerId,
      ]);
      return res.json({ saved: false, playerId });
    }

    await pool.query('INSERT INTO shortlists (user_id, player_id) VALUES ($1, $2)', [
      req.userId,
      playerId,
    ]);
    return res.json({ saved: true, playerId });
  } catch (err) {
    console.error('POST /api/shortlist failed:', err);
    res.status(500).json({ error: 'Failed to update shortlist' });
  }
});

// ---------- Trials ----------
app.get('/api/trials', async (req, res) => {
  try {
    const { sport } = req.query;
    const query = sport
      ? 'SELECT * FROM trials WHERE LOWER(sport) = LOWER($1) ORDER BY trial_date ASC'
      : 'SELECT * FROM trials ORDER BY trial_date ASC';
    const values = sport ? [sport] : [];
    const result = await pool.query(query, values);
    res.json(result.rows.map(mapTrial));
  } catch (err) {
    console.error('GET /api/trials failed:', err);
    res.status(500).json({ error: 'Failed to retrieve trials' });
  }
});

app.post('/api/trials', requireApiAuth, async (req, res) => {
  try {
    const { sport, title, organizer, city, venue, date, ageGroup, fee, spots } = req.body;
    if (!sport || !title || !city || !date) {
      return res.status(400).json({ error: 'sport, title, city, and date are required.' });
    }

    const result = await pool.query(
      `INSERT INTO trials (sport, title, organizer, city, venue, trial_date, age_group, fee, spots, created_by)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
       RETURNING *`,
      [
        String(sport).slice(0, 50),
        String(title).trim().slice(0, 180),
        String(organizer || 'Local Club').slice(0, 140),
        String(city).trim().slice(0, 100),
        String(venue || 'Main Ground').slice(0, 160),
        date,
        String(ageGroup || 'Under-19').slice(0, 40),
        String(fee || 'Free entry').slice(0, 60),
        String(spots || 'Open registration').slice(0, 80),
        req.userId,
      ]
    );
    res.status(201).json(mapTrial(result.rows[0]));
  } catch (err) {
    console.error('POST /api/trials failed:', err);
    res.status(500).json({ error: 'Failed to create trial' });
  }
});

// ---------- Saved Trials (per signed-in user) ----------
app.get('/api/saved-trials', requireApiAuth, async (req, res) => {
  try {
    const result = await pool.query('SELECT trial_id FROM saved_trials WHERE user_id = $1', [
      req.userId,
    ]);
    res.json(result.rows.map((r) => r.trial_id));
  } catch (err) {
    console.error('GET /api/saved-trials failed:', err);
    res.status(500).json({ error: 'Failed to load saved trials' });
  }
});

app.post('/api/saved-trials/:trialId', requireApiAuth, async (req, res) => {
  try {
    const trialId = Number(req.params.trialId);
    if (!Number.isInteger(trialId)) return res.status(400).json({ error: 'Invalid trialId' });

    const existing = await pool.query(
      'SELECT id FROM saved_trials WHERE user_id = $1 AND trial_id = $2',
      [req.userId, trialId]
    );

    if (existing.rowCount > 0) {
      await pool.query('DELETE FROM saved_trials WHERE user_id = $1 AND trial_id = $2', [
        req.userId,
        trialId,
      ]);
      return res.json({ saved: false, trialId });
    }

    await pool.query('INSERT INTO saved_trials (user_id, trial_id) VALUES ($1, $2)', [
      req.userId,
      trialId,
    ]);
    return res.json({ saved: true, trialId });
  } catch (err) {
    console.error('POST /api/saved-trials failed:', err);
    res.status(500).json({ error: 'Failed to toggle saved trial' });
  }
});

// ---------- Tools Workspace (Checklist + Field Notes per user) ----------
app.get('/api/workspace', requireApiAuth, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT checklist, notes, updated_at FROM user_workspace WHERE user_id = $1',
      [req.userId]
    );
    if (result.rowCount === 0) {
      return res.json({ checklist: null, notes: '' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error('GET /api/workspace failed:', err);
    res.status(500).json({ error: 'Failed to load workspace' });
  }
});

app.put('/api/workspace', requireApiAuth, async (req, res) => {
  try {
    const { checklist, notes } = req.body;
    const result = await pool.query(
      `INSERT INTO user_workspace (user_id, checklist, notes, updated_at)
       VALUES ($1, $2, $3, CURRENT_TIMESTAMP)
       ON CONFLICT (user_id) DO UPDATE SET
         checklist = EXCLUDED.checklist,
         notes = EXCLUDED.notes,
         updated_at = CURRENT_TIMESTAMP
       RETURNING checklist, notes, updated_at`,
      [req.userId, JSON.stringify(Array.isArray(checklist) ? checklist : []), String(notes || '')]
    );
    res.json(result.rows[0]);
  } catch (err) {
    console.error('PUT /api/workspace failed:', err);
    res.status(500).json({ error: 'Failed to save workspace' });
  }
});

// ---------- Contact Messages ----------
app.post('/api/contact', async (req, res) => {
  try {
    const { name, email, topic, message } = req.body;
    if (!name || !email || !message) {
      return res.status(400).json({ error: 'name, email, and message are required.' });
    }
    const { userId } = getAuth(req);
    const result = await pool.query(
      `INSERT INTO contact_messages (name, email, topic, message, user_id)
       VALUES ($1,$2,$3,$4,$5)
       RETURNING id, created_at`,
      [
        String(name).trim().slice(0, 120),
        String(email).trim().slice(0, 160),
        String(topic || 'General').slice(0, 120),
        String(message).trim().slice(0, 4000),
        userId || null,
      ]
    );
    res.status(201).json({ ok: true, id: result.rows[0].id });
  } catch (err) {
    console.error('POST /api/contact failed:', err);
    res.status(500).json({ error: 'Failed to submit message' });
  }
});

if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`TalentRadar API running on http://localhost:${PORT}`);
  });
}

export default app;



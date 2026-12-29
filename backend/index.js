import express from 'express';
import cors from 'cors';
import pg from 'pg';

const { Pool } = pg;

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// REPLACE THIS STRING with your actual Neon PostgreSQL connection string from schema.js
const NEON_DATABASE_URL = process.env.DATABASE_URL || "postgresql://neondb_owner:npg_nGkH3C4oyrIh@ep-nameless-river-b3qsq0m2-pooler.c-4.ap-southeast-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require";

const pool = new Pool({
  connectionString: NEON_DATABASE_URL,
  ssl: {
    rejectUnauthorized: false, // Required for Neon SSL connection
  },
});

// GET Endpoint: Fetch all registered players
app.get('/api/players', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM players ORDER BY id DESC');
    
    // Map database snake_case fields back to frontend camelCase
    const players = result.rows.map(p => ({
      id: p.id,
      sport: p.sport,
      name: p.name,
      age: p.age,
      position: p.position,
      preferredFoot: p.preferred_foot,
      height: p.height,
      weight: p.weight,
      location: p.location,
      club: p.club,
      marketValue: p.market_value,
      isVerified: p.is_verified,
      overallScore: p.overall_score,
      stats: typeof p.stats === 'string' ? JSON.parse(p.stats) : p.stats,
      scoutNotes: p.scout_notes,
      careerStats: typeof p.career_stats === 'string' ? JSON.parse(p.career_stats) : p.career_stats,
      contact: typeof p.contact === 'string' ? JSON.parse(p.contact) : p.contact,
      videoUrl: p.video_url
    }));

    res.json(players);
  } catch (err) {
    console.error("❌ Error fetching players from Neon DB:", err);
    res.status(500).json({ error: "Failed to fetch players", details: err.message });
  }
});

// POST Endpoint: Register new player
app.post('/api/players', async (req, res) => {
  // Destructure with default fallback values to prevent undefined SQL errors
  const {
    sport = "Football",
    name = "Anonymous Athlete",
    age = 18,
    position = "Utility",
    preferredFoot = "Right Foot",
    height = 175,
    weight = 70,
    location = "Kanpur, IN",
    club = "Free Agent",
    marketValue = "Open Market",
    isVerified = false,
    overallScore = 75,
    stats = {},
    scoutNotes = "",
    careerStats = {},
    contact = {},
    videoUrl = ""
  } = req.body || {};

  try {
    const insertQuery = `
      INSERT INTO players 
      (sport, name, age, position, preferred_foot, height, weight, location, club, market_value, is_verified, overall_score, stats, scout_notes, career_stats, contact, video_url)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17)
      RETURNING *;
    `;

    const values = [
      sport,
      name,
      parseInt(age) || 18,
      position,
      preferredFoot,
      parseInt(height) || 175,
      parseInt(weight) || 70,
      location,
      club,
      marketValue,
      Boolean(isVerified),
      parseInt(overallScore) || 75,
      JSON.stringify(stats),
      scoutNotes || `Self-registered ${sport} profile.`,
      JSON.stringify(careerStats),
      JSON.stringify(contact),
      videoUrl || ""
    ];

    const result = await pool.query(insertQuery, values);
    const p = result.rows[0];

    const newPlayer = {
      id: p.id,
      sport: p.sport,
      name: p.name,
      age: p.age,
      position: p.position,
      preferredFoot: p.preferred_foot,
      height: p.height,
      weight: p.weight,
      location: p.location,
      club: p.club,
      marketValue: p.market_value,
      isVerified: p.is_verified,
      overallScore: p.overall_score,
      stats: typeof p.stats === 'string' ? JSON.parse(p.stats) : p.stats,
      scoutNotes: p.scout_notes,
      careerStats: typeof p.career_stats === 'string' ? JSON.parse(p.career_stats) : p.career_stats,
      contact: typeof p.contact === 'string' ? JSON.parse(p.contact) : p.contact,
      videoUrl: p.video_url
    };

    console.log(`✅ Successfully saved player profile for ${p.name} to Neon DB`);
    res.status(201).json(newPlayer);
  } catch (err) {
    console.error("❌ SQL Insert Error on /api/players:", err);
    res.status(500).json({ error: "Failed to create player dossier", message: err.message, stack: err.stack });
  }
});

// Start Express Server
app.listen(PORT, () => {
  console.log(`🚀 TalentRadar Server live on http://localhost:${PORT}`);
});
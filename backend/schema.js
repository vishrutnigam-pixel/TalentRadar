import dotenv from 'dotenv';
import pg from 'pg';

dotenv.config();

const { Pool } = pg;

if (!process.env.DATABASE_URL) {
  console.error('Missing DATABASE_URL environment variable. Add it to backend/.env first.');
  process.exit(1);
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

const SEED_PLAYERS = [
  {
    sport: 'Football',
    name: 'Arjun Das',
    age: 17,
    position: 'Forward / Striker',
    preferred_foot: 'Right Foot',
    height: 182,
    weight: 74,
    location: 'Kolkata, IN',
    club: 'East Bengal Youth Academy',
    market_value: '₹4.5 L',
    is_verified: true,
    overall_score: 84,
    stats: { Pace: 91, Shooting: 85, Passing: 72, Dribbling: 78, Defense: 35, Physical: 76 },
    scout_notes:
      'Clinical finisher inside the penalty area with strong acceleration in transition. Needs further development in link-up play with deeper midfielders.',
    career_stats: { label1: 'Matches', val1: 24, label2: 'Goals', val2: 19, label3: 'Assists', val3: 4 },
    contact: { email: 'a.das@talentradar.io', phone: '+91 98765 43210' },
    video_url: '',
  },
  {
    sport: 'Cricket',
    name: 'Vikram Singh',
    age: 19,
    position: 'All-Rounder',
    preferred_foot: 'Right Hand',
    height: 178,
    weight: 70,
    location: 'Kanpur, IN',
    club: 'Kanpur Cricket Club',
    market_value: '₹5.0 L',
    is_verified: true,
    overall_score: 82,
    stats: { Batting: 88, Bowling: 74, Fielding: 85, Fitness: 80, Stamina: 78, Reflexes: 81 },
    scout_notes:
      'Clean striker through mid-on and cover. Consistently clocks 135+ km/h with disciplined seam presentation in the powerplay.',
    career_stats: { label1: 'Matches', val1: 42, label2: 'Runs', val2: 1420, label3: 'Wickets', val3: 38 },
    contact: { email: 'v.singh@talentradar.io', phone: '+91 87654 32109' },
    video_url: '',
  },
  {
    sport: 'Hockey',
    name: 'Rajbir Singh',
    age: 18,
    position: 'Midfielder',
    preferred_foot: 'Right Hand',
    height: 176,
    weight: 69,
    location: 'Sonipat, IN',
    club: 'Haryana State Academy',
    market_value: '₹2.8 L',
    is_verified: true,
    overall_score: 81,
    stats: { Pace: 89, Stickwork: 91, Passing: 84, Interception: 76, Physical: 82, Vision: 88 },
    scout_notes:
      'High-volume distributor with reliable spatial awareness in crowded midfield channels. Effective on penalty-corner variations.',
    career_stats: { label1: 'Matches', val1: 29, label2: 'Goals', val2: 11, label3: 'Assists', val3: 16 },
    contact: { email: 'r.singh@talentradar.io', phone: '+91 65432 10987' },
    video_url: '',
  },
  {
    sport: 'Badminton',
    name: 'Ananya Iyer',
    age: 16,
    position: 'Singles Specialist',
    preferred_foot: 'Left Hand',
    height: 168,
    weight: 58,
    location: 'Hyderabad, IN',
    club: 'Gopichand Academy',
    market_value: 'Open Tier',
    is_verified: false,
    overall_score: 87,
    stats: { Smash: 92, Agility: 95, Endurance: 88, NetPlay: 84, Reflexes: 91, Tactical: 86 },
    scout_notes:
      'Sharp court coverage and quick lateral recovery. Uses a steep down-the-line smash effectively to close out long rallies.',
    career_stats: { label1: 'Tournaments', val1: 15, label2: 'Wins', val2: 48, label3: 'Losses', val3: 11 },
    contact: { email: 'a.iyer@talentradar.io', phone: '+91 76543 21098' },
    video_url: '',
  },
];

const SEED_TRIALS = [
  {
    sport: 'Football',
    title: 'East Zone U-17 Open Selection Trial',
    organizer: 'Regional Youth Football Hub',
    city: 'Kolkata, WB',
    venue: 'Salt Lake Practice Ground B',
    trial_date: '2027-01-18',
    age_group: 'Under-17',
    fee: 'Free entry',
    spots: 'Open registration',
  },
  {
    sport: 'Cricket',
    title: 'District Pace & All-Rounder Camp',
    organizer: 'Kanpur Cricket Association',
    city: 'Kanpur, UP',
    venue: 'Green Park Outer Nets',
    trial_date: '2027-01-24',
    age_group: 'Under-19',
    fee: '₹250 kit fee',
    spots: 'Limited slots',
  },
  {
    sport: 'Hockey',
    title: 'Haryana Turf Midfielders Assessment',
    organizer: 'Sonipat Hockey Development Cell',
    city: 'Sonipat, HR',
    venue: 'District AstroTurf Complex',
    trial_date: '2027-02-02',
    age_group: 'Under-19',
    fee: 'Free entry',
    spots: 'Walk-in with ID',
  },
  {
    sport: 'Badminton',
    title: 'South Circuit Junior Singles Ranking Trial',
    organizer: 'State Shuttle Foundation',
    city: 'Hyderabad, TS',
    venue: 'Gachibowli Indoor Courts',
    trial_date: '2027-02-11',
    age_group: 'Under-17',
    fee: '₹400 shuttle fee',
    spots: 'Pre-registration',
  },
];

async function initDatabase() {
  const client = await pool.connect();
  try {
    console.log('Connected to Neon PostgreSQL.');

    await client.query(`
      CREATE TABLE IF NOT EXISTS players (
        id SERIAL PRIMARY KEY,
        sport VARCHAR(50) NOT NULL,
        name VARCHAR(100) NOT NULL,
        age INT NOT NULL,
        position VARCHAR(100) NOT NULL,
        preferred_foot VARCHAR(50) DEFAULT 'Right',
        height INT,
        weight INT,
        location VARCHAR(100) NOT NULL,
        club VARCHAR(100) DEFAULT 'Free Agent',
        market_value VARCHAR(50) DEFAULT 'Open Tier',
        is_verified BOOLEAN DEFAULT false,
        overall_score INT DEFAULT 75,
        stats JSONB DEFAULT '{}'::jsonb,
        scout_notes TEXT DEFAULT '',
        career_stats JSONB DEFAULT '{}'::jsonb,
        contact JSONB DEFAULT '{}'::jsonb,
        video_url TEXT DEFAULT '',
        created_by VARCHAR(255),
        created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS trials (
        id SERIAL PRIMARY KEY,
        sport VARCHAR(50) NOT NULL,
        title VARCHAR(180) NOT NULL,
        organizer VARCHAR(140) DEFAULT 'Local Club',
        city VARCHAR(100) NOT NULL,
        venue VARCHAR(160) DEFAULT 'Main Ground',
        trial_date DATE NOT NULL,
        age_group VARCHAR(40) DEFAULT 'Under-19',
        fee VARCHAR(60) DEFAULT 'Free entry',
        spots VARCHAR(80) DEFAULT 'Open registration',
        created_by VARCHAR(255),
        created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS shortlists (
        id SERIAL PRIMARY KEY,
        user_id VARCHAR(255) NOT NULL,
        player_id INT NOT NULL REFERENCES players(id) ON DELETE CASCADE,
        created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(user_id, player_id)
      );

      CREATE TABLE IF NOT EXISTS saved_trials (
        id SERIAL PRIMARY KEY,
        user_id VARCHAR(255) NOT NULL,
        trial_id INT NOT NULL REFERENCES trials(id) ON DELETE CASCADE,
        created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(user_id, trial_id)
      );

      CREATE TABLE IF NOT EXISTS user_workspace (
        user_id VARCHAR(255) PRIMARY KEY,
        checklist JSONB DEFAULT '[]'::jsonb,
        notes TEXT DEFAULT '',
        updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS contact_messages (
        id SERIAL PRIMARY KEY,
        name VARCHAR(120) NOT NULL,
        email VARCHAR(160) NOT NULL,
        topic VARCHAR(120) DEFAULT 'General',
        message TEXT NOT NULL,
        user_id VARCHAR(255),
        created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
      );

      CREATE INDEX IF NOT EXISTS idx_players_sport ON players(LOWER(sport));
      CREATE INDEX IF NOT EXISTS idx_trials_date ON trials(trial_date);
      CREATE INDEX IF NOT EXISTS idx_shortlists_user ON shortlists(user_id);
      CREATE INDEX IF NOT EXISTS idx_saved_trials_user ON saved_trials(user_id);
    `);

    const { rows: playerCount } = await client.query('SELECT COUNT(*)::int AS count FROM players');
    if (playerCount[0].count === 0) {
      for (const p of SEED_PLAYERS) {
        await client.query(
          `INSERT INTO players (
            sport, name, age, position, preferred_foot, height, weight,
            location, club, market_value, is_verified, overall_score,
            stats, scout_notes, career_stats, contact, video_url
          ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17)`,
          [
            p.sport, p.name, p.age, p.position, p.preferred_foot, p.height, p.weight,
            p.location, p.club, p.market_value, p.is_verified, p.overall_score,
            JSON.stringify(p.stats), p.scout_notes, JSON.stringify(p.career_stats),
            JSON.stringify(p.contact), p.video_url,
          ]
        );
      }
      console.log(`Seeded ${SEED_PLAYERS.length} sample players.`);
    }

    const { rows: trialCount } = await client.query('SELECT COUNT(*)::int AS count FROM trials');
    if (trialCount[0].count === 0) {
      for (const t of SEED_TRIALS) {
        await client.query(
          `INSERT INTO trials (sport, title, organizer, city, venue, trial_date, age_group, fee, spots)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
          [t.sport, t.title, t.organizer, t.city, t.venue, t.trial_date, t.age_group, t.fee, t.spots]
        );
      }
      console.log(`Seeded ${SEED_TRIALS.length} sample trials.`);
    }

    console.log('Database schema initialized successfully.');
  } catch (err) {
    console.error('Error initializing database:', err);
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
}

initDatabase();



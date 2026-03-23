import express from "express";
import pg from "pg";
import dotenv from "dotenv";
const PORT = 3000;

dotenv.config();
const app = express();
const { Pool } = pg;

const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_DATABASE,
  password: process.env.DB_PASSWORD,
});

app.use(express.json());

app.get("/", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM games");
    res.status(200).json(result.rows);
  } catch (err) {
    res.status(500).send(err.message);
  }
});

app.get("/players-scores", async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT 
                players.name AS player,
                games.title AS game,
                scores.score
            FROM scores
            JOIN players ON scores.player_id = players.id
            JOIN games ON scores.game_id = games.id;
        `);
        res.status(200).json(result.rows);
    } catch (err) {
        res.status(500).send(err.message);
    }
});

app.get("/top-players", async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT 
                p.name,
                SUM(s.score) AS total_score
            FROM scores s
            JOIN players p ON s.player_id = p.id
            GROUP BY p.id, p.name
            ORDER BY total_score DESC
            LIMIT 3;
        `);
        res.status(200).json(result.rows);
    } catch (err) {
        res.status(500).send(err.message);
    }
});

app.get("/inactive-players", async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT 
                p.name
            FROM players p
            LEFT OUTER JOIN scores s ON p.id = s.player_id
            WHERE s.id IS NULL;
        `);
        res.status(200).json(result.rows);
    } catch (err) {
        res.status(500).send(err.message);
    }
});

app.get("/popular-genres", async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT 
                g.genre,
                COUNT(*) AS total_plays
            FROM scores s
            JOIN games g ON s.game_id = g.id
            GROUP BY g.genre
            ORDER BY total_plays DESC
            LIMIT 1;
        `);
        res.status(200).json(result.rows);
    } catch (err) {
        res.status(500).send(err.message);
    }
});

app.get("/recent-players", async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT 
                id,
                name,
                join_date
            FROM players
            WHERE join_date >= NOW() - INTERVAL '30 days';
        `);
        res.status(200).json(result.rows);
    } catch (err) {
        res.status(500).send(err.message);
    }
});

app.listen(3000, () => {
  console.log(`Server is running on PORT ${PORT}`);
});
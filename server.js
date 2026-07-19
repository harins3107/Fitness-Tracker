const express = require('express');
const pool = require('./db');

const app = express();
const cors = require("cors");
app.use(cors());
app.use(express.json());

// Home Route
app.get('/', (req, res) => {
    res.send('Fitness Tracker API Running');
});

// Students Route
app.get('/students', async (req, res) => {

    const result = await pool.query(
        "SELECT * FROM users WHERE role='student'"
    );

    res.json(result.rows);
});

app.post('/students', async (req, res) => {
    const { name, program, password } = req.body;

    try {
        const result = await pool.query(
            `INSERT INTO users (name, role, program, password)
             VALUES ($1, 'student', $2, $3)
             RETURNING *`,
            [name, program, password]
        );

        res.json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).send(err.message);
    }
});

// Attendance Route
app.get('/attendance', async (req, res) => {

    const result = await pool.query(
        'SELECT * FROM attendance'
    );

    res.json(result.rows);
});

// Exercises Route
app.get('/exercises', async (req, res) => {

    const result = await pool.query(
        'SELECT * FROM exercises'
    );

    res.json(result.rows);
});

app.post('/students', async (req, res) => {

    const { name, password, role } = req.body;

    const result = await pool.query(
        `INSERT INTO users (name, password, role)
         VALUES ($1, $2, $3)
         RETURNING *`,
        [name, password, role]
    );

    res.json(result.rows[0]);
});

app.post('/attendance', async (req, res) => {

    const { student_id, attendance_date, status } = req.body;

    const result = await pool.query(
        `INSERT INTO attendance
        (student_id, attendance_date, status)
        VALUES ($1, $2, $3)
        RETURNING *`,
        [student_id, attendance_date, status]
    );

    res.json(result.rows[0]);
});

app.post('/exercises', async (req, res) => {

    const {
        exercise_name,
        sets,
        reps,
        exercise_date,
        created_by
    } = req.body;

    const result = await pool.query(
        `INSERT INTO exercises
        (exercise_name, sets, reps, exercise_date, created_by)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING *`,
        [exercise_name, sets, reps, exercise_date, created_by]
    );

    res.json(result.rows[0]);
});

app.get('/dashboard', async (req, res) => {

    const students = await pool.query(
        "SELECT COUNT(*) FROM users WHERE role='student'"
    );

    const attendance = await pool.query(
        "SELECT COUNT(*) FROM attendance WHERE status='Present'"
    );

    const exercises = await pool.query(
        "SELECT COUNT(*) FROM exercises"
    );

    res.json({
        totalStudents: students.rows[0].count,
        totalPresentAttendance: attendance.rows[0].count,
        totalExercises: exercises.rows[0].count
    });

});

app.post('/login', async (req, res) => {

    const { name, password } = req.body;

    const result = await pool.query(
        `SELECT * FROM users
         WHERE name = $1 AND password = $2`,
        [name, password]
    );

    if (result.rows.length === 0) {
        return res.status(401).json({
            message: "Invalid credentials"
        });
    }

    res.json(result.rows[0]);
});

app.post("/assign-exercises", async (req, res) => {
    const { student_id, exercises } = req.body;

    for (const exercise of exercises) {
        await pool.query(
            `INSERT INTO assigned_exercises
            (student_id, exercise_id, reps)
            VALUES ($1, $2, $3)`,
            [
                student_id,
                exercise.exercise_id,
                exercise.reps,
            ]
        );
    }

    res.json({
        message: "Exercises assigned successfully",
    });
});

app.get("/assigned-exercises/:studentId", async (req, res) => {
    const { studentId } = req.params;

    try {
        const result = await pool.query(
            `
            SELECT
                ae.id,
                e.exercise_name,
                ae.reps,
                e.sets,
                ae.completed
            FROM assigned_exercises ae
            JOIN exercises e
                ON ae.exercise_id = e.id
            WHERE ae.student_id = $1
            `,
            [studentId]
        );

        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).send(err.message);
    }
});

app.get("/student/:id", async (req, res) => {
    const { id } = req.params;

    try {
        const result = await pool.query(
            `SELECT id, name, program
             FROM users
             WHERE id = $1`,
            [id]
        );

        res.json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).send(err.message);
    }
});

app.get("/attendance/:studentId", async (req, res) => {
    const { studentId } = req.params;

    try {
        const result = await pool.query(
            `SELECT status
             FROM attendance
             WHERE student_id = $1`,
            [studentId]
        );

        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).send(err.message);
    }
});

app.put("/complete-exercise/:id", async (req, res) => {
    const { id } = req.params;

    try {
        await pool.query(
            `UPDATE assigned_exercises
             SET completed = TRUE, 
                 completed_date = CURRENT_DATE
             WHERE id = $1`,
            [id]
        );

        res.json({ message: "Exercise marked as completed!" });
    } catch (err) {
        console.error(err);
        res.status(500).send(err.message);
    }
}); 

app.get("/weekly-progress/:studentId", async (req, res) => {
  const { studentId } = req.params;

  const result = await pool.query(`
    SELECT
      TO_CHAR(completed_date, 'Dy') AS day,
      COUNT(*) AS completed
    FROM assigned_exercises
    WHERE student_id = $1
      AND completed = TRUE
    GROUP BY completed_date
    ORDER BY completed_date
  `, [studentId]);

  res.json(result.rows);
});

app.get("/calendar-events", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM calendar_events ORDER BY event_date"
    );

    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).send(err.message);
  }
});

app.post("/calendar-events", async (req, res) => {
  const {
    title,
    event_type,
    event_date,
    description,
  } = req.body;

  try {
    const result = await pool.query(
      `INSERT INTO calendar_events
      (title, event_type, event_date, description)
      VALUES ($1,$2,$3,$4)
      RETURNING *`,
      [
        title,
        event_type,
        event_date,
        description,
      ]
    );

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).send(err.message);
  }
});

app.get("/calendar-events", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM calendar_events ORDER BY event_date"
    );

    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).send(err.message);
  }
});

app.listen(5000, () => {
    console.log('Server running on port 5000');
});
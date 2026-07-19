DRO

-- USERS TABLE
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL
        CHECK (role IN ('coach', 'student')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ATTENDANCE TABLE
CREATE TABLE attendance (
    id SERIAL PRIMARY KEY,
    student_id INT NOT NULL,
    attendance_date DATE NOT NULL,
    status VARCHAR(20) NOT NULL
        CHECK (status IN ('Present', 'Absent')),

    CONSTRAINT fk_attendance_student
        FOREIGN KEY (student_id)
        REFERENCES users(id)
        ON DELETE CASCADE
);

-- EXERCISES TABLE
CREATE TABLE exercises (
    id SERIAL PRIMARY KEY,
    exercise_name VARCHAR(100) NOT NULL,
    sets INT NOT NULL,
    reps INT NOT NULL,
    exercise_date DATE NOT NULL,
    created_by INT NOT NULL,

    CONSTRAINT fk_exercise_coach
        FOREIGN KEY (created_by)
        REFERENCES users(id)
        ON DELETE CASCADE
);

-- EXERCISE LOGS TABLE
CREATE TABLE exercise_logs (
    id SERIAL PRIMARY KEY,
    student_id INT NOT NULL,
    exercise_id INT NOT NULL,
    completed BOOLEAN DEFAULT FALSE,
    completion_time TIMESTAMP,

    CONSTRAINT fk_log_student
        FOREIGN KEY (student_id)
        REFERENCES users(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_log_exercise
        FOREIGN KEY (exercise_id)
        REFERENCES exercises(id)
        ON DELETE CASCADE
);
ALTER TABLE users
ADD COLUMN program VARCHAR(100);
SELECT * FROM users;

UPDATE users
SET program = 'Beginner Plan'
WHERE name = 'Rahul';

UPDATE users
SET program = 'Weight Loss'
WHERE name = 'Ajay';

UPDATE users
SET program = 'Strength Training'
WHERE name = 'Vijay';

UPDATE users
SET program = 'Strength Training'
WHERE name = 'Karthik';
SELECT * FROM users;

SELECT * FROM attendance
ORDER BY id DESC;

CREATE TABLE assigned_exercises (
    id SERIAL PRIMARY KEY,
    student_id INT REFERENCES users(id),
    exercise_id INT REFERENCES exercises(id),
    reps INT
);

SELECT * FROM exercises;

SELECT * FROM assigned_exercises;

SELECT id, name, role, program
FROM users;

INSERT INTO assigned_exercises (student_id, exercise_id, reps)
VALUES
(1, 1, 20),
(1, 2, 15),
(1, 3, 30);

SELECT
    ae.student_id,
    e.exercise_name,
    e.sets,
    ae.reps
FROM assigned_exercises ae
JOIN exercises e
ON ae.exercise_id = e.id;

TRUNCATE TABLE assigned_exercises RESTART IDENTITY;

INSERT INTO assigned_exercises (student_id, exercise_id, reps)
VALUES
(1, 1, 20),
(1, 2, 15),
(1, 3, 30);

INSERT INTO attendance (student_id, attendance_date, status)
VALUES
(1, '2026-06-01', 'Present'),
(1, '2026-06-02', 'Present'),
(1, '2026-06-03', 'Absent'),
(1, '2026-06-04', 'Present'),
(1, '2026-06-05', 'Present'),
(1, '2026-06-06', 'Absent'),
(1, '2026-06-07', 'Present'),
(1, '2026-06-08', 'Present'),
(1, '2026-06-09', 'Present'),
(1, '2026-06-10', 'Present');

SELECT * 
FROM attendance
WHERE student_id = 1
ORDER BY attendance_date;

ALTER TABLE assigned_exercises
ADD COLUMN completed BOOLEAN DEFAULT FALSE;

SELECT * FROM assigned_exercises;

SELECT
    ae.id,
    e.exercise_name,
    e.sets,
    ae.reps,
    ae.completed
FROM assigned_exercises ae
JOIN exercises e
ON ae.exercise_id = e.id
WHERE ae.student_id = 1;

SELECT * FROM assigned_exercises;

ALTER TABLE assigned_exercises
ADD COLUMN completed_date DATE;

UPDATE assigned_exercises
SET completed = TRUE,
    completed_date = '2026-06-16'
WHERE id = 1;

UPDATE assigned_exercises
SET completed = TRUE,
    completed_date = '2026-06-17'
WHERE id = 2;

UPDATE assigned_exercises
SET completed = TRUE,
    completed_date = '2026-06-18'
WHERE id = 3;

UPDATE assigned_exercises
SET completed = TRUE,
    completed_date = '2026-06-19'
WHERE id = 4;

INSERT INTO assigned_exercises
(student_id, exercise_id, reps, completed, completed_date)
VALUES
(1, 1, 20, TRUE, '2026-06-16'),
(1, 2, 15, TRUE, '2026-06-16'),
(1, 3, 30, TRUE, '2026-06-17'),
(1, 1, 20, TRUE, '2026-06-18'),
(1, 2, 15, TRUE, '2026-06-19');

CREATE TABLE calendar_events (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    event_type VARCHAR(50),
    event_date DATE NOT NULL,
    description TEXT
);

INSERT INTO calendar_events
(title, event_type, event_date, description)
VALUES
('Sunday Holiday', 'Holiday', '2026-07-05', 'Weekly holiday'),
('Sunday Holiday', 'Holiday', '2026-07-12', 'Weekly holiday'),
('Sunday Holiday', 'Holiday', '2026-07-19', 'Weekly holiday'),
('Sunday Holiday', 'Holiday', '2026-07-26', 'Weekly holiday'),

('Tournament', 'Tournament', '2026-07-15', 'Athletics tournament'),

('Event', 'Event', '2026-07-22', 'Special fitness event');

SELECT * FROM calendar_events;


select * from users;


-- Source - https://stackoverflow.com/a/77159819
-- Posted by Super Kai - Kazuya Ito, modified by community. See post 'Timeline' for change history
-- Retrieved 2026-06-21, License - CC BY-SA 4.0

SELECT datname FROM pg_database;



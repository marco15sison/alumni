const express = require('express');
const mysql = require('mysql2');
const bcrypt = require('bcryptjs');
const session = require('express-session');
const bodyParser = require('body-parser');
const path = require('path');

const app = express();
const PORT = 3002;

// Database connection
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'alumni_survey'
});

db.connect((err) => {
    if (err) {
        console.error('Database connection failed:', err);
        return;
    }
    console.log('Connected to MySQL database');
});

// Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(express.static('public'));
app.use(session({
    secret: 'alumni_survey_secret',
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false }
}));

// Routes
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/register', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'register.html'));
});

app.get('/login', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'login.html'));
});

app.get('/dashboard', (req, res) => {
    if (!req.session.userId) {
        return res.redirect('/login');
    }
    res.sendFile(path.join(__dirname, 'public', 'dashboard.html'));
});

app.get('/survey', (req, res) => {
    if (!req.session.userId) {
        return res.redirect('/login');
    }
    res.sendFile(path.join(__dirname, 'public', 'survey.html'));
});

app.get('/job-history', (req, res) => {
    if (!req.session.userId) {
        return res.redirect('/login');
    }
    res.sendFile(path.join(__dirname, 'public', 'job-history.html'));
});

// API Routes
// Registration
app.post('/api/register', async (req, res) => {
    const { email, username, password, fullName } = req.body;
    
    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        
        db.query(
            'INSERT INTO users (email, username, password, full_name) VALUES (?, ?, ?, ?)',
            [email, username, hashedPassword, fullName],
            (err, result) => {
                if (err) {
                    return res.status(400).json({ error: 'Email or username already exists' });
                }
                res.json({ success: true, message: 'Registration successful' });
            }
        );
    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
});

// Login
app.post('/api/login', (req, res) => {
    const { email, password } = req.body;
    
    db.query('SELECT * FROM users WHERE email = ?', [email], async (err, results) => {
        if (err || results.length === 0) {
            return res.status(400).json({ error: 'Invalid credentials' });
        }
        
        const user = results[0];
        const isMatch = await bcrypt.compare(password, user.password);
        
        if (!isMatch) {
            return res.status(400).json({ error: 'Invalid credentials' });
        }
        
        req.session.userId = user.id;
        req.session.username = user.username;
        res.json({ success: true, message: 'Login successful' });
    });
});

// Logout
app.post('/api/logout', (req, res) => {
    req.session.destroy();
    res.json({ success: true });
});

// Get questions
app.get('/api/questions', (req, res) => {
    if (!req.session.userId) {
        return res.status(401).json({ error: 'Unauthorized' });
    }
    
    db.query('SELECT * FROM questions ORDER BY id', (err, results) => {
        if (err) {
            return res.status(500).json({ error: 'Server error' });
        }
        res.json(results);
    });
});

// Submit survey
app.post('/api/survey', (req, res) => {
    if (!req.session.userId) {
        return res.status(401).json({ error: 'Unauthorized' });
    }
    
    const { answers } = req.body;
    const userId = req.session.userId;
    
    // Delete existing answers for this user
    db.query('DELETE FROM answers WHERE user_id = ?', [userId], (err) => {
        if (err) {
            return res.status(500).json({ error: 'Server error' });
        }
        
        // Insert new answers
        const insertPromises = answers.map(answer => {
            return new Promise((resolve, reject) => {
                db.query(
                    'INSERT INTO answers (user_id, question_id, answer_text) VALUES (?, ?, ?)',
                    [userId, answer.questionId, answer.answerText],
                    (err, result) => {
                        if (err) reject(err);
                        else resolve(result);
                    }
                );
            });
        });
        
        Promise.all(insertPromises)
            .then(() => res.json({ success: true, message: 'Survey submitted successfully' }))
            .catch(() => res.status(500).json({ error: 'Failed to submit survey' }));
    });
});

// Get job history
app.get('/api/job-history', (req, res) => {
    if (!req.session.userId) {
        return res.status(401).json({ error: 'Unauthorized' });
    }
    
    db.query(
        'SELECT * FROM job_history WHERE user_id = ? ORDER BY start_date DESC',
        [req.session.userId],
        (err, results) => {
            if (err) {
                return res.status(500).json({ error: 'Server error' });
            }
            res.json(results);
        }
    );
});

// Add job history
app.post('/api/job-history', (req, res) => {
    if (!req.session.userId) {
        return res.status(401).json({ error: 'Unauthorized' });
    }
    
    const { companyName, position, startDate, endDate, isCurrent } = req.body;
    const userId = req.session.userId;
    
    db.query(
        'INSERT INTO job_history (user_id, company_name, position, start_date, end_date, is_current) VALUES (?, ?, ?, ?, ?, ?)',
        [userId, companyName, position, startDate, endDate || null, isCurrent],
        (err, result) => {
            if (err) {
                return res.status(500).json({ error: 'Server error' });
            }
            res.json({ success: true, message: 'Job added successfully' });
        }
    );
});

// Delete job history
app.delete('/api/job-history/:id', (req, res) => {
    if (!req.session.userId) {
        return res.status(401).json({ error: 'Unauthorized' });
    }
    
    const jobId = req.params.id;
    const userId = req.session.userId;
    
    db.query(
        'DELETE FROM job_history WHERE id = ? AND user_id = ?',
        [jobId, userId],
        (err, result) => {
            if (err) {
                return res.status(500).json({ error: 'Server error' });
            }
            res.json({ success: true, message: 'Job deleted successfully' });
        }
    );
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
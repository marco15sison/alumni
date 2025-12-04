const mysql = require('mysql2');

// Test database connection
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    multipleStatements: true
});

console.log('Testing XAMPP MySQL connection...');

db.connect((err) => {
    if (err) {
        console.error('❌ Database connection failed:', err.message);
        console.log('\n🔧 XAMPP Setup Required:');
        console.log('1. Start XAMPP Control Panel');
        console.log('2. Start Apache and MySQL services');
        console.log('3. Run this script again');
        process.exit(1);
    }
    
    console.log('✅ Connected to MySQL');
    
    // Create database and tables
    const sql = `
        CREATE DATABASE IF NOT EXISTS alumni_survey;
        USE alumni_survey;
        
        CREATE TABLE IF NOT EXISTS users (
            id INT AUTO_INCREMENT PRIMARY KEY,
            email VARCHAR(255) UNIQUE NOT NULL,
            username VARCHAR(100) UNIQUE NOT NULL,
            password VARCHAR(255) NOT NULL,
            full_name VARCHAR(255) NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
        
        CREATE TABLE IF NOT EXISTS questions (
            id INT AUTO_INCREMENT PRIMARY KEY,
            question_text TEXT NOT NULL,
            question_type ENUM('text', 'select', 'radio') DEFAULT 'text',
            options JSON NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
        
        CREATE TABLE IF NOT EXISTS answers (
            id INT AUTO_INCREMENT PRIMARY KEY,
            user_id INT NOT NULL,
            question_id INT NOT NULL,
            answer_text TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
            FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE,
            UNIQUE KEY unique_user_question (user_id, question_id)
        );
        
        CREATE TABLE IF NOT EXISTS job_history (
            id INT AUTO_INCREMENT PRIMARY KEY,
            user_id INT NOT NULL,
            company_name VARCHAR(255) NOT NULL,
            position VARCHAR(255) NOT NULL,
            start_date DATE NOT NULL,
            end_date DATE NULL,
            is_current BOOLEAN DEFAULT FALSE,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        );
        
        INSERT IGNORE INTO questions (question_text, question_type, options) VALUES
        ('What is your current employment status?', 'select', '["Employed", "Unemployed", "Self-employed", "Student"]'),
        ('How relevant was your academic program to your current career?', 'select', '["Very Relevant", "Somewhat Relevant", "Not Relevant", "Not Applicable"]'),
        ('What skills do you use most in your current role?', 'text', NULL),
        ('Would you recommend our institution to others?', 'radio', '["Yes", "No", "Maybe"]'),
        ('What additional support would have helped your career transition?', 'text', NULL);
    `;
    
    db.query(sql, (err, results) => {
        if (err) {
            console.error('❌ Database setup failed:', err.message);
        } else {
            console.log('✅ Database setup completed successfully!');
            console.log('✅ Tables created: users, questions, answers, job_history');
            console.log('✅ Sample questions inserted');
            console.log('\n🚀 Ready to start the application!');
            console.log('Run: npm start');
        }
        db.end();
    });
});
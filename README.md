<<<<<<< HEAD
# Alumni Survey System

A simple web-based Alumni Survey System built with Express.js and MySQL.

## Features

### 1. Alumni Account System
- User registration with email, username, and password
- Secure login with bcrypt password hashing
- Session-based authentication

### 2. Dynamic Questionnaire
- 5 pre-loaded survey questions stored in database
- Support for different question types (text, select, radio)
- Dynamic form generation from database
- User answers stored per alumni account

### 3. Job History Tracking
- Add multiple job experiences
- Track company name, position, start/end dates
- Support for current positions
- Delete job records

## Setup Instructions

### 1. Database Setup
1. Start XAMPP and ensure MySQL is running
2. Open phpMyAdmin (http://localhost/phpmyadmin)
3. Import the database schema:
   ```sql
   -- Copy and paste the contents of database.sql into phpMyAdmin SQL tab
   ```

### 2. Install Dependencies
```bash
cd c:\xampp\htdocs\Alumni
npm install
```

### 3. Run the Application
```bash
npm start
```

### 4. Access the Application
- Open your browser and go to: http://localhost:3000
- Register a new account or login with existing credentials

## Database Schema

### Tables:
- **users**: Alumni account information
- **questions**: Survey questions (dynamic)
- **answers**: User responses to surveys
- **job_history**: Alumni job experience records

## API Endpoints

### Authentication
- POST `/api/register` - Register new user
- POST `/api/login` - User login
- POST `/api/logout` - User logout

### Survey
- GET `/api/questions` - Get all survey questions
- POST `/api/survey` - Submit survey answers

### Job History
- GET `/api/job-history` - Get user's job history
- POST `/api/job-history` - Add new job record
- DELETE `/api/job-history/:id` - Delete job record

## Technologies Used
- **Backend**: Node.js, Express.js
- **Database**: MySQL
- **Authentication**: bcryptjs, express-session
- **Frontend**: HTML, CSS, JavaScript
- **Styling**: Custom CSS with modern design

## Default Survey Questions
1. What is your current employment status?
2. How relevant was your academic program to your current career?
3. What skills do you use most in your current role?
4. Would you recommend our institution to others?
5. What additional support would have helped your career transition?
=======
# alumni
>>>>>>> ba3cc1d6ef7323c7b5d83978c7281f6eff5e45c0

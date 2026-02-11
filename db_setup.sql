
-- TalentMatch AI: Database Setup Script
-- Author: Senior Engineer
-- Date: 2025-05-20

-- Create the database
CREATE DATABASE IF NOT EXISTS resume_matcher;
USE resume_matcher;

-- 1. Users Table
-- Stores credentials and user profile information
CREATE TABLE IF NOT EXISTS Users (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL, -- Note: Store hashed passwords in production
    role ENUM('user', 'admin') DEFAULT 'user',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_email (email)
) ENGINE=InnoDB;

-- 2. Resumes Table
-- Stores the raw text extracted from uploaded PDF resumes
CREATE TABLE IF NOT EXISTS Resumes (
    resume_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    resume_text LONGTEXT NOT NULL,
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES Users(user_id) ON DELETE CASCADE,
    INDEX idx_user_resume (user_id)
) ENGINE=InnoDB;

-- 3. Jobs Table
-- Stores job postings added by admins for matching
CREATE TABLE IF NOT EXISTS Jobs (
    job_id INT AUTO_INCREMENT PRIMARY KEY,
    job_title VARCHAR(150) NOT NULL,
    job_description TEXT NOT NULL,
    required_skills TEXT, -- Stored as comma-separated or JSON
    company_name VARCHAR(100) DEFAULT 'TalentMatch Partner',
    location VARCHAR(100) DEFAULT 'Remote',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FULLTEXT(job_title, job_description) -- Optimized for keyword searching
) ENGINE=InnoDB;

-- 4. Match Results Table
-- Stores the output of the TF-IDF / Cosine Similarity engine
CREATE TABLE IF NOT EXISTS Match_Results (
    result_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    job_id INT NOT NULL,
    match_percentage DECIMAL(5, 2) NOT NULL,
    analysis_summary TEXT,
    matched_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES Users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (job_id) REFERENCES Jobs(job_id) ON DELETE CASCADE,
    INDEX idx_match_score (match_percentage)
) ENGINE=InnoDB;

-- --- SEED DATA ---

-- Add initial Admin and Sample User
-- (Passwords are plain text for project demonstration)
INSERT INTO Users (name, email, password, role) VALUES 
('System Admin', 'admin@talentmatch.ai', 'admin123', 'admin'),
('John Developer', 'john@example.com', 'user123', 'user');

-- Add Initial Industry-Standard Jobs
INSERT INTO Jobs (job_title, job_description, required_skills, company_name, location) VALUES 
(
    'Senior Python Backend Engineer', 
    'We are looking for a backend specialist to build scalable RESTful APIs. Proficiency in Python, Flask, and MySQL is essential. Experience with NLP and vector similarity is a huge plus.', 
    'Python, Flask, MySQL, REST API, NLP', 
    'LogicStream Systems', 
    'New York, NY'
),
(
    'Full Stack Web Developer', 
    'Help us build the next generation of HR-Tech tools. Requirements: React, Node.js, and TypeScript. You should be comfortable with both frontend UI and backend services.', 
    'React, Node.js, TypeScript, CSS, PostgreSQL', 
    'CloudHire', 
    'Remote'
),
(
    'Data Scientist', 
    'Join our analytics team to extract insights from large datasets. Must have strong skills in Python, Scikit-learn, and SQL. PhD or Masters in STEM preferred.', 
    'Python, SQL, Machine Learning, Statistics, Pandas', 
    'DataMind AI', 
    'San Francisco, CA'
);

-- Add a Sample Resume for John
INSERT INTO Resumes (user_id, resume_text) VALUES 
(2, 'John Developer. Experienced Software Engineer with a focus on Python and Backend systems. 5 years experience building Flask apps. Skilled in SQL, Git, and basic NLP techniques using NLTK.');

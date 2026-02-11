
import os
from flask import Flask, request, jsonify
from flask_cors import CORS
import mysql.connector
from mysql.connector import Error
from werkzeug.utils import secure_filename
from nlp_engine import NLPEngine
from datetime import datetime

app = Flask(__name__)
CORS(app)

# Configuration
UPLOAD_FOLDER = 'uploads'
ALLOWED_EXTENSIONS = {'pdf'}
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER

# Ensure upload directory exists
if not os.path.exists(UPLOAD_FOLDER):
    os.makedirs(UPLOAD_FOLDER)

# Database Connection Helper
def get_db_connection():
    try:
        connection = mysql.connector.connect(
            host='localhost',
            user='root',
            password='your_password',
            database='resume_matcher'
        )
        return connection
    except Error as e:
        print(f"Error connecting to MySQL: {e}")
        return None

nlp = NLPEngine()

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

# --- Routes ---

@app.route('/register', methods=['POST'])
def register():
    data = request.json
    name = data.get('name')
    email = data.get('email')
    password = data.get('password') # In production, hash this!

    conn = get_db_connection()
    cursor = conn.cursor()
    try:
        cursor.execute("INSERT INTO Users (name, email, password) VALUES (%s, %s, %s)", (name, email, password))
        conn.commit()
        return jsonify({"message": "User registered successfully"}), 201
    except Error as e:
        return jsonify({"error": str(e)}), 400
    finally:
        conn.close()

@app.route('/login', methods=['POST'])
def login():
    data = request.json
    email = data.get('email')
    password = data.get('password')

    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    cursor.execute("SELECT * FROM Users WHERE email = %s AND password = %s", (email, password))
    user = cursor.fetchone()
    conn.close()

    if user:
        return jsonify({"user": {"id": user['user_id'], "name": user['name'], "role": "user"}})
    return jsonify({"error": "Invalid credentials"}), 401

@app.route('/upload_resume', methods=['POST'])
def upload_resume():
    if 'file' not in request.files:
        return jsonify({"error": "No file part"}), 400
    
    file = request.files['file']
    user_id = request.form.get('user_id')

    if file and allowed_file(file.filename):
        filename = secure_filename(file.filename)
        filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
        file.save(filepath)

        # 1. Extract and Preprocess Text
        raw_text = nlp.extract_text(filepath)
        clean_text = nlp.preprocess(raw_text)

        # 2. Store in Database
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("INSERT INTO Resumes (user_id, resume_text) VALUES (%s, %s)", (user_id, raw_text))
        resume_id = cursor.lastrowid
        conn.commit()
        conn.close()

        # 3. Trigger Matching (Background or Async in real apps)
        return jsonify({
            "message": "Resume uploaded and processed",
            "resume_id": resume_id,
            "extracted_text_preview": clean_text[:200]
        }), 200

    return jsonify({"error": "Invalid file format"}), 400

@app.route('/add_job', methods=['POST'])
def add_job():
    data = request.json
    title = data.get('title')
    desc = data.get('description')
    skills = data.get('skills') # Expecting comma-separated string

    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute(
        "INSERT INTO Jobs (job_title, job_description, required_skills) VALUES (%s, %s, %s)",
        (title, desc, skills)
    )
    conn.commit()
    conn.close()
    return jsonify({"message": "Job added successfully"}), 201

@app.route('/matches/<int:user_id>', methods=['GET'])
def get_matches(user_id):
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)

    # Get latest resume
    cursor.execute("SELECT * FROM Resumes WHERE user_id = %s ORDER BY resume_id DESC LIMIT 1", (user_id,))
    resume = cursor.fetchone()

    if not resume:
        return jsonify({"error": "No resume found"}), 404

    # Get all jobs
    cursor.execute("SELECT * FROM Jobs")
    jobs = cursor.fetchall()

    results = []
    for job in jobs:
        # NLP Logic: TF-IDF & Cosine Similarity
        score = nlp.calculate_similarity(resume['resume_text'], job['job_description'])
        match_percentage = round(score * 100, 2)

        # Suggest missing skills
        missing_skills = nlp.identify_missing_skills(resume['resume_text'], job['required_skills'])

        results.append({
            "job_id": job['job_id'],
            "job_title": job['job_title'],
            "match_percentage": match_percentage,
            "missing_skills": missing_skills
        })

    conn.close()
    return jsonify(results)

if __name__ == '__main__':
    app.run(debug=True, port=5000)

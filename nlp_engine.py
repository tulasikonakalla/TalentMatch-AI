
import PyPDF2
import re
import nltk
from nltk.corpus import stopwords
from nltk.tokenize import word_tokenize
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

# Initialize NLTK data
try:
    nltk.data.find('tokenizers/punkt')
except LookupError:
    nltk.download('punkt')
    nltk.download('stopwords')

class NLPEngine:
    def __init__(self):
        self.stop_words = set(stopwords.words('english'))
        self.vectorizer = TfidfVectorizer()

    def extract_text(self, pdf_path):
        """Extracts text from PDF files."""
        text = ""
        with open(pdf_path, 'rb') as file:
            reader = PyPDF2.PdfReader(file)
            for page in reader.pages:
                text += page.extract_text()
        return text

    def preprocess(self, text):
        """Clean text: lowercase, remove punctuation, remove stop words."""
        # Lowercase and remove non-alphanumeric chars
        text = re.sub(r'[^a-zA-Z\s]', '', text.lower())
        
        # Tokenize
        tokens = word_tokenize(text)
        
        # Remove stopwords
        filtered_tokens = [w for w in tokens if w not in self.stop_words]
        
        return " ".join(filtered_tokens)

    def calculate_similarity(self, resume_text, job_desc):
        """Computes Cosine Similarity between two documents using TF-IDF."""
        clean_resume = self.preprocess(resume_text)
        clean_job = self.preprocess(job_desc)
        
        tfidf_matrix = self.vectorizer.fit_transform([clean_resume, clean_job])
        similarity = cosine_similarity(tfidf_matrix[0:1], tfidf_matrix[1:2])
        
        return float(similarity[0][0])

    def identify_missing_skills(self, resume_text, required_skills_str):
        """Simple keyword-based skill gap analysis."""
        resume_text = resume_text.lower()
        required_skills = [s.strip().lower() for s in required_skills_str.split(',')]
        
        missing = []
        for skill in required_skills:
            if skill not in resume_text:
                missing.append(skill)
        
        return missing

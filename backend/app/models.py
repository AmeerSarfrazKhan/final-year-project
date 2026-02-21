from datetime import datetime
from .extensions import db, bcrypt

class User(db.Model):
    __tablename__ = 'user'
    user_id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(50), nullable=False)
    email = db.Column(db.String(50), unique=True, nullable=False)
    password = db.Column(db.String(255), nullable=False)
    user_type = db.Column(db.String(20), nullable=False) 
    status = db.Column(db.String(20), default='Active')

    def set_password(self, password):
        self.password = bcrypt.generate_password_hash(password).decode('utf-8')

    def check_password(self, password):
        return bcrypt.check_password_hash(self.password, password)

class Candidate(db.Model):
    __tablename__ = 'candidate'
    candidate_id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.user_id'), unique=True, nullable=False)
    name = db.Column(db.String(50))
    contact = db.Column(db.String(50))
    location = db.Column(db.String(100))
    cnic = db.Column(db.String(20))
    gender = db.Column(db.String(10))
    dob = db.Column(db.String(20))
    
    education = db.relationship('Education', backref='candidate', lazy=True, cascade="all, delete-orphan")
    experience = db.relationship('Experience', backref='candidate', lazy=True, cascade="all, delete-orphan")
    skills = db.relationship('Skill', backref='candidate', lazy=True, cascade="all, delete-orphan")
    resume = db.relationship('Resume', backref='candidate', uselist=False, cascade="all, delete-orphan")

class Employer(db.Model):
    __tablename__ = 'employer'
    employer_id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.user_id'), unique=True, nullable=False)
    first_name = db.Column(db.String(50))
    last_name = db.Column(db.String(50))
    company_name = db.Column(db.String(100), nullable=False)
    location = db.Column(db.String(100))
    website = db.Column(db.String(200))
    contact_number = db.Column(db.String(20))
    jobs = db.relationship('Job', backref='employer', lazy=True, cascade="all, delete-orphan")

class Education(db.Model):
    __tablename__ = 'education'
    edu_id = db.Column(db.Integer, primary_key=True)
    candidate_id = db.Column(db.Integer, db.ForeignKey('candidate.candidate_id'), nullable=False)
    degree = db.Column(db.String(100))
    institution = db.Column(db.String(100))
    start_date = db.Column(db.String(20))
    end_date = db.Column(db.String(20))

class Experience(db.Model):
    __tablename__ = 'experience'
    exp_id = db.Column(db.Integer, primary_key=True)
    candidate_id = db.Column(db.Integer, db.ForeignKey('candidate.candidate_id'), nullable=False)
    title = db.Column(db.String(100))
    company = db.Column(db.String(100))
    start_date = db.Column(db.String(20))
    end_date = db.Column(db.String(20))

class Skill(db.Model):
    __tablename__ = 'skill'
    skill_id = db.Column(db.Integer, primary_key=True)
    candidate_id = db.Column(db.Integer, db.ForeignKey('candidate.candidate_id'), nullable=False)
    skill_name = db.Column(db.String(50))

class Resume(db.Model):
    __tablename__ = 'resume'
    resume_id = db.Column(db.Integer, primary_key=True)
    candidate_id = db.Column(db.Integer, db.ForeignKey('candidate.candidate_id'), unique=True, nullable=False)
    file_path = db.Column(db.String(255), nullable=False)
    uploaded_at = db.Column(db.DateTime, default=datetime.utcnow)
    parsing_status = db.Column(db.String(20), default='Pending')

class ExtractedData(db.Model):
    __tablename__ = 'extracted_data'
    
    extraction_id = db.Column(db.Integer, primary_key=True)
    resume_id = db.Column(db.Integer, db.ForeignKey('resume.resume_id'), nullable=False)
    raw_text = db.Column(db.Text) 
    ai_json_output = db.Column(db.Text) 
    confidence_score = db.Column(db.Float, default=0.0)
    resume_ref = db.relationship('Resume', backref=db.backref('extracted_data', uselist=False))

class Job(db.Model):
    __tablename__ = 'job'
    job_id = db.Column(db.Integer, primary_key=True)
    employer_id = db.Column(db.Integer, db.ForeignKey('employer.employer_id'), nullable=False)
    title = db.Column(db.String(100), nullable=False)
    location = db.Column(db.String(100)) 
    type = db.Column(db.String(50))
    salary = db.Column(db.String(50))
    description = db.Column(db.Text, nullable=False)
    required_skills = db.Column(db.Text) 
    status = db.Column(db.String(20), default='Active')
    
    applications = db.relationship('Application', backref='job_ref', lazy=True, cascade="all, delete-orphan")

class Application(db.Model):
    __tablename__ = 'application'
    app_id = db.Column(db.Integer, primary_key=True)
    job_id = db.Column(db.Integer, db.ForeignKey('job.job_id'), nullable=False)
    candidate_id = db.Column(db.Integer, db.ForeignKey('candidate.candidate_id'), nullable=False)
    status = db.Column(db.String(20), default='Applied')
    match_score = db.Column(db.Integer, default=0)
    applied_date = db.Column(db.DateTime, default=datetime.utcnow)
    ai_comments = db.Column(db.Text, default="Processing AI analysis...")
    candidate = db.relationship('Candidate', backref='app_relation')

class Message(db.Model):
    __tablename__ = 'message'
    message_id = db.Column(db.Integer, primary_key=True)
    sender_id = db.Column(db.Integer, db.ForeignKey('user.user_id'), nullable=False)
    receiver_id = db.Column(db.Integer, db.ForeignKey('user.user_id'), nullable=False)
    content = db.Column(db.Text, nullable=False)
    timestamp = db.Column(db.DateTime, default=datetime.utcnow)
    is_read = db.Column(db.Boolean, default=False)
    deleted_for_everyone = db.Column(db.Boolean, default=False)
    deleted_by_sender = db.Column(db.Boolean, default=False)
    deleted_by_receiver = db.Column(db.Boolean, default=False)

class WebsiteFeedback(db.Model):
    __tablename__ = 'website_feedback'
    feedback_id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.user_id'), nullable=False)
    rating = db.Column(db.Integer, nullable=False) # 1 to 5
    category = db.Column(db.String(50), nullable=False) # Bug, Feature, General
    comment = db.Column(db.Text, nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    user = db.relationship('User', backref=db.backref('feedbacks', lazy=True))

class ContactMessage(db.Model):
    __tablename__ = 'contact_message'
    message_id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(100), nullable=False)
    message = db.Column(db.Text, nullable=False)
    submitted_at = db.Column(db.DateTime, default=datetime.utcnow)
    status = db.Column(db.String(20), default='New') # New, Read, Responded

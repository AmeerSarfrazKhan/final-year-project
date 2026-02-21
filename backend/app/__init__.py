from flask import Flask, send_from_directory
from .config import Config
from .extensions import db, bcrypt, cors, socketio, migrate
from .sockets import register_socket_events

def create_app(config_class=Config):
    app = Flask(__name__)
    app.config.from_object(config_class)

    # Initialize extensions
    db.init_app(app)
    bcrypt.init_app(app)
    cors.init_app(app)
    cors.init_app(app)
    socketio.init_app(app)
    migrate.init_app(app, db)

    # Register Socket Events
    register_socket_events(socketio)

    # Register Blueprints
    from .routes.auth import auth_bp
    from .routes.admin import admin_bp
    from .routes.candidate import candidate_bp
    from .routes.employer import employer_bp
    from .routes.jobs import jobs_bp

    from .routes.messages import messages_bp
    from .routes.feedback import feedback_bp
    from .routes.contact import contact_bp

    app.register_blueprint(auth_bp, url_prefix='/api')
    app.register_blueprint(admin_bp, url_prefix='/api')
    app.register_blueprint(candidate_bp, url_prefix='/api')
    app.register_blueprint(employer_bp, url_prefix='/api')
    app.register_blueprint(jobs_bp, url_prefix='/api')

    app.register_blueprint(messages_bp, url_prefix='/api')
    app.register_blueprint(feedback_bp, url_prefix='/api')
    app.register_blueprint(contact_bp, url_prefix='/api')

    @app.route('/')
    def home():
        return "Resume Xtract Backend is running!"

    @app.route('/uploads/<filename>')
    def serve_uploaded_file(filename):
        return send_from_directory(app.config['UPLOAD_FOLDER'], filename)

    # Create DB tables if not exist
    with app.app_context():
        db.create_all()

    return app

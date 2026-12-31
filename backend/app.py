
import os
import re
import html
import logging

import resend
import psycopg

from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv


# --------------------------------------------------
# 1. Load environment variables
# --------------------------------------------------

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL")
RESEND_API_KEY = os.getenv("RESEND_API_KEY")
CONTACT_EMAIL = os.getenv("CONTACT_TO_EMAIL")
EMAIL_FROM = os.getenv("EMAIL_FROM")
FRONTEND_ORIGIN = os.getenv("FRONTEND_ORIGIN", "")

required_variables = {
    "DATABASE_URL": DATABASE_URL,
    "RESEND_API_KEY": RESEND_API_KEY,
    "CONTACT_TO_EMAIL": CONTACT_EMAIL,
    "EMAIL_FROM": EMAIL_FROM,
}

missing_variables = [
    key for key, value in required_variables.items() if not value
]

if missing_variables:
    raise RuntimeError(
        "Missing environment variables: "
        + ", ".join(missing_variables)
    )


# --------------------------------------------------
# 2. Flask application configuration
# --------------------------------------------------

app = Flask(__name__)

app.config["MAX_CONTENT_LENGTH"] = 16 * 1024

logging.basicConfig(level=logging.INFO)

resend.api_key = RESEND_API_KEY

allowed_origins = [
    origin.strip().rstrip("/")
    for origin in FRONTEND_ORIGIN.split(",")
    if origin.strip()
]

CORS(
    app,
    resources={
        r"/api/*": {
            "origins": allowed_origins
        }
    }
)


# --------------------------------------------------
# 3. Database connection
# --------------------------------------------------

def get_db():
    return psycopg.connect(
        DATABASE_URL,
        connect_timeout=10
    )


# --------------------------------------------------
# 4. Health check endpoint
# --------------------------------------------------

@app.get("/api/health")
def health():

    try:
        with get_db() as conn:
            conn.execute("SELECT 1")

        return jsonify({
            "success": True,
            "status": "healthy",
            "service": "portfolio-api",
            "database": "connected"
        }), 200

    except psycopg.Error:
        app.logger.exception("Database health check failed")

        return jsonify({
            "success": False,
            "status": "unhealthy",
            "database": "disconnected"
        }), 503


# --------------------------------------------------
# 5. Email validation
# --------------------------------------------------

def is_valid_email(email):

    pattern = r"^[^@\s]+@[^@\s]+\.[^@\s]+$"

    return bool(re.fullmatch(pattern, email))


# --------------------------------------------------
# 6. Contact form API
# --------------------------------------------------

@app.post("/api/contact")
def contact():

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({
            "success": False,
            "message": "Invalid request. Please submit valid JSON."
        }), 400

    name = str(data.get("name", "")).strip()
    email = str(data.get("email", "")).strip()
    topic = str(data.get("topic", "")).strip()
    message = str(data.get("message", "")).strip()

    # Validate required fields
    if not all([name, email, topic, message]):
        return jsonify({
            "success": False,
            "message": "Please complete all fields."
        }), 400

    # Validate input lengths
    if len(name) > 100:
        return jsonify({
            "success": False,
            "message": "Name must be under 100 characters."
        }), 400

    if len(email) > 254 or not is_valid_email(email):
        return jsonify({
            "success": False,
            "message": "Please enter a valid email address."
        }), 400

    if len(topic) > 100:
        return jsonify({
            "success": False,
            "message": "Topic must be under 100 characters."
        }), 400

    if len(message) > 5000:
        return jsonify({
            "success": False,
            "message": "Message must be under 5000 characters."
        }), 400

    # --------------------------------------------------
    # 7. Save enquiry in Neon PostgreSQL
    # --------------------------------------------------

    try:
        with get_db() as conn:
            conn.execute(
                """
                INSERT INTO enquiries
                (name, email, topic, message)
                VALUES (%s, %s, %s, %s)
                """,
                (name, email, topic, message)
            )

    except psycopg.Error:
        app.logger.exception("Failed to save contact enquiry")

        return jsonify({
            "success": False,
            "message": "Unable to save your enquiry. Please try again."
        }), 500

    # --------------------------------------------------
    # 8. Send notification through Resend
    # --------------------------------------------------

    safe_name = html.escape(name)
    safe_email = html.escape(email)
    safe_topic = html.escape(topic)
    safe_message = html.escape(message).replace("\n", "<br>")

    try:
        resend.Emails.send({
            "from": EMAIL_FROM,
            "to": [CONTACT_EMAIL],
            "reply_to": email,
            "subject": f"Portfolio enquiry: {topic}",
            "html": f"""
                <h2>New Portfolio Enquiry</h2>

                <p><strong>Name:</strong> {safe_name}</p>

                <p><strong>Email:</strong> {safe_email}</p>

                <p><strong>Topic:</strong> {safe_topic}</p>

                <p><strong>Message:</strong></p>

                <p>{safe_message}</p>
            """
        })

    except Exception:
        app.logger.exception("Resend email notification failed")

        return jsonify({
            "success": True,
            "message": (
                "Your enquiry was saved successfully, "
                "but the email notification could not be sent."
            )
        }), 202

    # --------------------------------------------------
    # 9. Success response
    # --------------------------------------------------

    return jsonify({
        "success": True,
        "message": "Your message has been sent successfully!"
    }), 201


# --------------------------------------------------
# 10. Local development
# --------------------------------------------------

if __name__ == "__main__":
    app.run(
        host="0.0.0.0",
        port=int(os.getenv("PORT", 5000)),
        debug=False
    )

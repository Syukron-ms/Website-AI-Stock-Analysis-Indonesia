import os
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from dotenv import load_dotenv

load_dotenv()

SMTP_HOST = os.getenv("SMTP_HOST", "smtp.gmail.com")
SMTP_PORT = int(os.getenv("SMTP_PORT", "587"))
SMTP_USER = os.getenv("SMTP_USER", "")
SMTP_PASS = os.getenv("SMTP_PASS", "")

def send_reset_password_email(to_email: str, reset_token: str):
    if not SMTP_USER or not SMTP_PASS:
        print(f"SMTP Credentials not set. MOCK EMAIL: Reset link for {to_email} -> http://localhost:3000/reset-password?token={reset_token}")
        return

    msg = MIMEMultipart()
    msg['From'] = SMTP_USER
    msg['To'] = to_email
    msg['Subject'] = "Reset Password - AI Stock Analysis Indonesia"
    
    reset_link = f"http://localhost:3000/reset-password?token={reset_token}"
    body = f"""
    <html>
    <body>
        <h2>Reset Password</h2>
        <p>Anda menerima email ini karena Anda meminta reset password.</p>
        <p>Silakan klik link berikut untuk membuat password baru:</p>
        <a href="{reset_link}">{reset_link}</a>
        <p>Jika Anda tidak meminta reset password, abaikan email ini.</p>
    </body>
    </html>
    """
    
    msg.attach(MIMEText(body, 'html'))
    
    try:
        server = smtplib.SMTP(SMTP_HOST, SMTP_PORT)
        server.starttls()
        server.login(SMTP_USER, SMTP_PASS)
        server.send_message(msg)
        server.quit()
        print(f"Reset password email sent to {to_email}")
    except Exception as e:
        print(f"Failed to send email: {e}")

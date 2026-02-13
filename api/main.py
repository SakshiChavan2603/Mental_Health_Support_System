import datetime
from fastapi import FastAPI, Form, HTTPException, Query
import mysql.connector
from fastapi.middleware.cors import CORSMiddleware
from typing import List
from datetime import datetime, timedelta
import requests
from fastapi import Request
import openai
import google.generativeai as genai
from pydantic import BaseModel
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
import os
from mysql.connector import Error


app = FastAPI()

origins = ["http://localhost:4200"]

conn = mysql.connector.connect(
    host = "localhost",
    user = "root",
    passwd = "Sakshi@026",
    database = "mindmend"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins = ["*"],
    allow_credentials = True,
    allow_methods = ["*"],
    allow_headers = ["*"],
)

@app.get("/user")
def getUser():
    try:
        conn = mysql.connector.connect(
            host="localhost",
            user="root",
            password="Ghadage@73",
            database="mindmend"
        )
        cursor = conn.cursor(dictionary=True)
        cursor.execute("SELECT * FROM login")
        records = cursor.fetchall()
        return records
    except mysql.connector.Error as e:
        print("Database error:", e)
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        if cursor:
            cursor.close()
        if conn:
            conn.close()

@app.post("/register")
def add_user(email: str = Form(...), password: str = Form(...)):
    cursor = conn.cursor()
    try:
        cursor.execute("SELECT * FROM login WHERE email = %s", (email,))
        existing_user = cursor.fetchone()
        
        if existing_user:
            return {"error": "Email already exists!"}

        cursor.execute("INSERT INTO login (email, password) VALUES (%s, %s)", (email, password))
        conn.commit()
        return {"message": "User added successfully"}
    
    except mysql.connector.Error as err:
        conn.rollback()
        return {"error": f"Failed to add user: {err}"}
    
    finally:
        cursor.close()

@app.post("/delete_user")
def delete_user(email: str = Form(...)):
       cursor = conn.cursor()
       try:
           cursor.execute("DELETE FROM login WHERE email=%s", (email,))
           conn.commit()
           return {"message": "User deleted successfully"}
       except mysql.connector.Error as err:
            conn.rollback()
            return {"error": f"Failed to delete user: {err}"}
       finally:
            cursor.close() 
#chatGpt

@app.post("/login")
def login_user(email: str = Form(...), password: str = Form(...)):
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute("SELECT * FROM users WHERE email = %s AND password = %s", (email, password))
        user = cursor.fetchone()
        if user:
            return {"message": "Login successful", "user": user}
        else:
            return {"error": "Invalid email or password"}
    except Exception as e:
        return {"error": f"Login failed: {e}"}
    finally:
        cursor.close()
#Try Chenged Code

@app.post("/book-session")
def book_session(email: str = Form(...), date: str = Form(...), time: str = Form(...)):
    cursor = conn.cursor()
    
    try:
        cursor.execute("SELECT * FROM booked_sessions WHERE email = %s AND date = %s AND time = %s", (email, date, time))
        existing_booking = cursor.fetchone()

        if existing_booking:
            return {"error": "Session Already Booked for this time!"}

        cursor.execute("SELECT * FROM booked_sessions WHERE date = %s AND time = %s", (date, time))
        conflicting_booking = cursor.fetchone()
        
        if conflicting_booking:
            return {"error": "Time Slot Already Booked for another user!"}

        cursor.execute("INSERT INTO booked_sessions (email, date, time) VALUES (%s, %s, %s)", (email, date, time))
        conn.commit()
        
        return {"message": "Session Booked Successfully"}

    except mysql.connector.Error as err:
        conn.rollback()
        return {"error": f"Failed to Book Session: {err}"}
    
    finally:
        cursor.close()


#2ndd Start

class SessionBookingData(BaseModel):
    email: str
    date: str
    time: str

# Dummy Zoom link generator (in real use-case, integrate Zoom API)
def generate_zoom_link(date, time):
    return f"https://zoom.us/j/1234567890?pwd=somepassword&date={date}&time={time}"

# Send email
def send_email(recipient_email, zoom_link, date, time):
    sender_email = "mindmendteam@gmail.com"
    sender_password = "zvor teag apnp mwya"  # Use Gmail App Password

    cancel_link = f"https://your-frontend-domain.com/cancel-session/{{session_id}}"
    reschedule_link = f"http://localhost:4200/virtual"
    subject = "Your Virtual Therapy Session Details"
    
    body = f"""
    Hello,

    Your therapy session has been scheduled successfully.

    📅 Date: {date}  
    ⏰ Time: {time}  
    🔗 Zoom Link: {zoom_link}

    Please be ready 5 minutes before the scheduled time.
   
    Cancel: {cancel_link}
    Rechedule: {reschedule_link}

    Regards,  
    MindMend Team
    """

    msg = MIMEMultipart()
    msg['From'] = sender_email
    msg['To'] = recipient_email
    msg['Subject'] = subject
    msg.attach(MIMEText(body, 'plain'))

    try:
        with smtplib.SMTP_SSL('smtp.gmail.com', 465) as server:
            server.login(sender_email, sender_password)
            server.send_message(msg)
        return True
    except Exception as e:
        print(f"Email sending failed: {e}")
        return False

@app.post("/send-zoom-link/book-session")
def book_session(data: SessionBookingData):
    zoom_link = generate_zoom_link(data.date, data.time)
    success = send_email(data.email, zoom_link, data.date, data.time)

    if success:
        return {"message": "Session booked and Zoom link sent to your email."}
    else:
        return {"error": "Session booked but failed to send email."}


#firstEnd
#secondStart@app.post("/save-mood")
@app.post("/save-mood")
def save_mood(email: str = Form(...), mood: str = Form(...)):
    print("Saving mood for email:", email)
    print("Received mood:", mood)

    cursor = conn.cursor()
    try:
        one_hour_ago = datetime.now() - timedelta(hours=1)

        cursor.execute(
            "SELECT * FROM moods WHERE email = %s AND timestamp >= %s",
            (email, one_hour_ago)
        )
        existing_entry = cursor.fetchone()

        if existing_entry:
            return {"error": "Mood already logged in the last hour"}

        # ✅ Fix: Only 3 columns passed
        cursor.execute(
            "INSERT INTO moods (email, mood, timestamp) VALUES (%s, %s, %s)",
            (email, mood, datetime.now())
        )

        conn.commit()
        return {"message": "Mood logged successfully"}
    except mysql.connector.Error as err:
        conn.rollback()
        return {"error": f"Failed to log mood: {err}"}
    finally:
        cursor.close()

@app.get("/mood-history")
def get_mood_history(email: str, days: int = Query(7)):
    cursor = conn.cursor(dictionary=True)
    try:
        start_date = (datetime.now() - timedelta(days=days)).date()
        cursor.execute(
            "SELECT mood, timestamp FROM moods "
            "WHERE email = %s AND DATE(timestamp) >= %s "
            "ORDER BY timestamp ASC",
            (email, start_date)
        )
        mood_entries = cursor.fetchall()
        return [
            {"date": entry["timestamp"].strftime("%Y-%m-%d %H:%M:%S"), "result": entry["mood"]}
            for entry in mood_entries
        ]
    except mysql.connector.Error as err:
        return {"error": f"Failed to fetch mood history: {err}"}
    finally:
        cursor.close()


# @app.get("/mood-history")
# def get_mood_history(email: str, days: int = Query(7)):
#     cursor = conn.cursor(dictionary=True)
#     try:
#         start_date = (datetime.now() - timedelta(days=days)).date()
#         cursor.execute(
#             "SELECT mood, note, timestamp FROM moods "
#             "WHERE email = %s AND DATE(timestamp) >= %s "
#             "ORDER BY timestamp ASC",
#             (email, start_date)
#         )
#         mood_entries = cursor.fetchall()
#         return  [
#             {"date": entry["timestamp"].strftime("%Y-%m-%d %H:%M:%S"), "result": entry["mood"]}
#             for entry in mood_entries
#         ]
#     except Error as err:
#         return {"error": f"Failed to fetch mood history: {err}"}
#     finally:
#         cursor.close()


#chatGpt

@app.post("/login")
def login_user(email: str = Form(...), password: str = Form(...)):
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute("SELECT * FROM users WHERE email = %s AND password = %s", (email, password))
        user = cursor.fetchone()
        if user:
            return {"message": "Login successful", "user": user}
        else:
            return {"error": "Invalid email or password"}
    except Exception as e:
        return {"error": f"Login failed: {e}"}
    finally:
        cursor.close()


@app.post("/book-session")
def book_session(email: str = Form(...), date: str = Form(...), time: str = Form(...)):
    cursor = conn.cursor()
    
    try:
        cursor.execute("SELECT * FROM booked_sessions WHERE email = %s AND date = %s AND time = %s", (email, date, time))
        existing_booking = cursor.fetchone()

        if existing_booking:
            return {"error": "Session Already Booked for this time!"}

        cursor.execute("SELECT * FROM booked_sessions WHERE date = %s AND time = %s", (date, time))
        conflicting_booking = cursor.fetchone()
        
        if conflicting_booking:
            return {"error": "Time Slot Already Booked for another user!"}

        cursor.execute("INSERT INTO booked_sessions (email, date, time) VALUES (%s, %s, %s)", (email, date, time))
        conn.commit()
        
        return {"message": "Session Booked Successfully"}

    except mysql.connector.Error as err:
        conn.rollback()
        return {"error": f"Failed to Book Session: {err}"}
    
    finally:
        cursor.close()

###############################################################################


#secondStart
# @app.post("/save-mood")
# def save_mood(email: str = Form(...), mood: str = Form(...), note: str = Form("")):
#     cursor = conn.cursor()
#     try:
#         # one_hour_ago = datetime.now() - timedelta(hours=1)
#         one_minute_ago = datetime.now() - timedelta(minutes=1)
#         # 🧹 Clean mood
#         mood = mood.split()[0]  # ✅ Remove emoji if present

#         # Check for duplicate entry in last hour
#         cursor.execute(
#             "SELECT * FROM moods WHERE email = %s AND timestamp >= %s",
#             (email, one_minute_ago)
#         )
#         existing_entry = cursor.fetchone()

#         if existing_entry:
#             return {"error": "Mood already logged in the last hour"}

#         # Insert mood
#         cursor.execute(
#             "INSERT INTO moods (email, mood, note, timestamp) VALUES (%s, %s, %s, %s)",
#             (email, mood, note, datetime.now())
#         )
#         conn.commit()
#         return {"message": "Mood logged successfully"}

#     except mysql.connector.Error as err:
#         conn.rollback()
#         return {"error": f"Failed to log mood: {err}"}
#     finally:
#         cursor.close()


# @app.get("/mood-history")
# def get_mood_history(email: str):
#     cursor = conn.cursor(dictionary=True)
#     try:
#         cursor.execute(
#             "SELECT mood, note, timestamp FROM moods WHERE email = %s ORDER BY timestamp ASC",
#             (email,)
#         )
#         mood_entries = cursor.fetchall()

#         return [
#             {
#                 "date": entry["timestamp"].strftime("%Y-%m-%d %H:%M:%S"),
#                 "result": entry["mood"]
#             }
#             for entry in mood_entries
#         ]
#     except Error as err:
#         return {"error": f"Failed to fetch mood history: {err}"}
#     finally:
#         cursor.close()


def ask_openrouter(prompt):
    headers = {
        "Authorization": "Bearer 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",  # 🛑 CHANGE THIS
        "HTTP-Referer": "https://yourproject.com",  # ✅ optional
        "X-Title": "MindMend AI",
    }

    json_data = {
        "model": "openrouter/openai/gpt-3.5-turbo",  # ✅ Chat model
        "messages": [
            {"role": "user", "content": prompt}
        ]
    }

    response = requests.post(
        "https://openrouter.ai/api/v1/chat/completions",
        headers=headers,
        json=json_data
    )

    if response.status_code == 200:
        return response.json()["choices"][0]["message"]["content"]
    else:
        return f"Error: {response.status_code} - {response.text}"

@app.post("/chat")
async def chat_with_bot(request: Request):
    data = await request.json()
    prompt = data.get("message", "")

    headers = {
        "Authorization": "Bearer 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",  # Replace with your actual key
        "Content-Type": "application/json"
    }

    json_data = {
        "model": "mistralai/mistral-7b-instruct",  # ✅ Confirmed valid model
        "messages": [
            {"role": "user", "content": prompt}
        ]
    }

    response = requests.post(
        "https://openrouter.ai/api/v1/chat/completions",
        headers=headers,
        json=json_data
    )

    if response.status_code != 200:
        return {"response": f"Error: {response.status_code} - {response.text}"}

    return {"response": response.json()["choices"][0]["message"]["content"]}

@app.get("/")
def root():
    return {"message": "MindMend API is running!"}

# --- Email HTML with Cancel/Reschedule links ---

    cancel_link = f"https://your-frontend-domain.com/cancel-session/{{session_id}}"
    reschedule_link = f"https://your-frontend-domain.com/reschedule-session/{{session_id}}"

    html = f"""
    <html>
      <body>
        <p>Dear {user_name},</p>
        <p>Your virtual therapy session is confirmed for <strong>{session_time}</strong>.</p>

        <p style="color: #555;">Make changes?</p>

        <p>
          <a href="{cancel_link}" style="color: #1a73e8; text-decoration: underline;">Cancel</a>
          &nbsp;&mdash;&nbsp;or&nbsp;&mdash;&nbsp;
          <a href="{reschedule_link}" style="color: #1a73e8; text-decoration: underline;">Reschedule</a>
        </p>

        <p>Thank you,<br/>MindMend Team</p>
      </body>
    </html>"""
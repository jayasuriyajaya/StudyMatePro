\# StudyMate Pro



\*\*An AI-Powered Smart Study and Exam Preparation Platform\*\*



\## Project Overview



StudyMate Pro is an AI-powered educational platform designed to help students organize their academic activities, manage study materials, prepare for examinations, and monitor their learning progress in one place.



It combines study planning tools with AI-powered learning assistance to make exam preparation more organized and effective.



\## Key Features



\- \*\*Dashboard:\*\* Overview of study activities and academic progress.

\- \*\*Study Planner:\*\* Organize study schedules and timetables.

\- \*\*Subject Management:\*\* Manage academic subjects.

\- \*\*Study Materials:\*\* Upload and organize study resources.

\- \*\*AI Quiz Generation:\*\* Generate quizzes for exam preparation.

\- \*\*Progress Tracking:\*\* Monitor learning progress.

\- \*\*AI Study Assistant:\*\* Get AI-powered study assistance.

\- \*\*User Authentication:\*\* Signup, login, session verification, and logout.

\- \*\*User Profile and Settings:\*\* Manage profile details and study preferences.

\- \*\*Dark and Light Mode:\*\* Switch between appearance themes.

\- \*\*Notifications:\*\* View study-related notifications.



\## Technologies Used



\### Frontend

\- React

\- TypeScript

\- Vite

\- Tailwind CSS

\- Lucide React

\- Recharts



\### Backend

\- Python

\- FastAPI

\- SQLAlchemy

\- SQLite

\- JWT Authentication



\### AI Integration

\- Ollama



\## Project Structure



```text

StudyMatePro/

├── backend/

│   ├── main.py

│   ├── auth.py

│   ├── database.py

│   ├── requirements.txt

│   └── .env.example

│

├── frontend/

│   ├── src/

│   ├── public/

│   ├── package.json

│   └── package-lock.json

│

├── .gitignore

└── README.md

```



\## Installation and Setup



\### 1. Clone the repository



```bash

git clone YOUR\_GITHUB\_REPOSITORY\_URL

cd StudyMatePro

```



\### 2. Backend setup



Create and activate a Python virtual environment:



```bash

python -m venv .venv

```



Windows:



```cmd

.venv\\Scripts\\activate

```



Install dependencies:



```bash

pip install -r backend/requirements.txt

```



Create `backend/.env` using `backend/.env.example` as a template. Set a secure random `SECRET\_KEY` value.



\### 3. Start the backend



From the project root:



```bash

python -m uvicorn main:app --app-dir backend --reload

```



Backend API:



`http://127.0.0.1:8000`



API documentation:



`http://127.0.0.1:8000/docs`



\### 4. Frontend setup



Open another terminal:



```bash

cd frontend

npm install

npm run dev

```



Open the local frontend URL displayed in the terminal, usually:



`http://localhost:5173`



\## Security Notes



\- Never upload `.env` files or private credentials.

\- Configure a unique, secure JWT secret before running the backend.

\- Local database files are excluded from version control.



\## Project Purpose



The purpose of StudyMate Pro is to bring study planning, academic resource management, AI-assisted learning, and progress monitoring together in a single platform.



\## Team



Developed by a team of six members for HackXpress 2026.



\## Project Status



Under development.




# CivicPulse AI

### An Intelligent, AI-Powered Civic Infrastructure Monitoring and Resolution Platform

CivicPulse AI is a smart civic infrastructure management platform that enables citizens to report public infrastructure problems while helping government departments efficiently prioritize, assign, monitor, and resolve complaints.

The platform combines **Full-Stack Development, Machine Learning, and Geographic Visualization** to improve civic issue management and support smarter cities.

---

## Project Overview

CivicPulse AI provides a centralized platform where citizens can report civic problems such as damaged roads, garbage accumulation, water leakage, streetlight failures, and drainage issues.

The system automatically predicts complaint priority using a Machine Learning model, assigns complaints to the appropriate government department, and enables administrators and department staff to manage and track the resolution process.

## Key Features

- **Citizen Complaint Reporting:** Submit civic complaints with descriptions, categories, and geographical locations.
- **ML-Based Priority Prediction:** Automatically classify complaints into Critical, High, Medium, and Low priority levels.
- **Automatic Department Assignment:** Route complaints to the appropriate civic department based on their category.
- **Role-Based Authentication:** Separate access for citizens, administrators, and department staff.
- **Complaint Management:** View, monitor, and manage reported complaints.
- **Status Tracking:** Track complaints through Reported → Assigned → In Progress → Resolved → Closed.
- **Status History:** Maintain a record of status changes, timestamps, and remarks.
- **Interactive Complaint Map:** Visualize reported complaints across Hyderabad using geographical coordinates.
- **Analytics Dashboard:** Monitor complaint statistics, categories, priorities, departments, and resolution progress.
- **Department Staff Management:** Allow administrators to create department staff accounts.
- **Access Control:** Restrict complaint visibility and status updates according to user roles and department assignments.

## Technology Stack

| Area | Technologies |
|---|---|
| Frontend | React.js, Vite, JavaScript, CSS |
| Backend | Python, FastAPI |
| Database | PostgreSQL |
| ORM | SQLAlchemy |
| Machine Learning | Scikit-learn, TF-IDF, Logistic Regression |
| Data Processing | Pandas |
| Model Persistence | Joblib |
| Authentication | JWT, Password Hashing |
| Maps | React Leaflet, OpenStreetMap |
| API Testing | Swagger UI |
| Version Control | Git, GitHub |

## Machine Learning Implementation

CivicPulse AI uses a Machine Learning pipeline to predict the priority of civic complaints.

### Model Pipeline

1. Collect the complaint title, description, and category.
2. Combine the text into a single input.
3. Convert the text into numerical features using TF-IDF vectorization.
4. Predict the complaint priority using Logistic Regression.
5. Return one of four priority levels: Critical, High, Medium, or Low.

### Model Details

- TF-IDF Vectorizer
- Logistic Regression
- Scikit-learn Pipeline
- Joblib Model Serialization

The initial training dataset contains **300 examples across six civic complaint categories**.

*Note: The initial dataset is synthetic, and the model's evaluation results are experimental. Further validation using real-world civic complaint data is required before production deployment.*

## Complaint Categories

- Road Damage
- Garbage
- Water Leakage
- Streetlight
- Drainage
- Other

## Complaint Resolution Workflow

```text
Citizen Reports an Issue
          |
          v
ML-Based Priority Prediction
          |
          v
Automatic Department Assignment
          |
          v
Admin Reviews and Assigns
          |
          v
Department Staff Starts Work
          |
          v
Complaint Marked Resolved
          |
          v
Admin Verifies and Closes
```

## User Roles

| Role | Responsibilities |
|---|---|
| Citizen | Submit complaints and track personal complaints |
| Administrator | Manage complaints, review assignments, manage staff, and close resolved complaints |
| Department Staff | View department-specific complaints and update progress |

## Project Structure

```text
CivicPulseAI/
│
├── backend/
│   ├── app/
│   │   ├── api/
│   │   ├── core/
│   │   ├── models/
│   │   ├── schemas/
│   │   ├── services/
│   │   ├── __init__.py
│   │   └── main.py
│   │
│   ├── ml/
│   │   ├── datasets/
│   │   ├── models/
│   │   ├── predict_priority.py
│   │   └── train_priority_model.py
│   │
│   └── .gitignore
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── services/
│   │   ├── App.css
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   │
│   ├── .gitignore
│   ├── eslint.config.js
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   └── vite.config.js
│
├── docs/
├── tests/
│
├── screenshots/
│   ├── analytics1.png
│   ├── analytics2.png
│   ├── complaint-map.png
│   ├── dashboard.png
│   ├── departments.png
│   ├── issue-details1.png
│   ├── issue-details2.png
│   ├── login.png
│   └── report-issue.png
│
├── .gitignore
├── package.json
├── package-lock.json
└── README.md
```

*Note: Environment files, virtual environments, dependency folders, and Python cache files are excluded from this representation.*

## Installation and Setup

### Prerequisites

Make sure the following tools are installed:

- Python 3.10 or higher
- Node.js and npm
- PostgreSQL
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/Sanjay0409/CivicPulseAI.git
cd CivicPulseAI
```

### 2. Database Setup

1. Open PostgreSQL using pgAdmin.
2. Create a database named `civicpulse`.
3. Configure the database connection in the backend `.env` file.

### 3. Backend Setup

Open a terminal in the project root directory and execute:

```bash
cd backend
python -m venv .venv
```

Activate the virtual environment on Windows:

```powershell
.venv\Scripts\activate
```

Install the Python dependencies required by the backend.

Create a local `.env` file inside the `backend` directory and configure your database credentials and secret key.

Example configuration:

```env
DATABASE_URL=postgresql://username:password@localhost:5432/civicpulse
SECRET_KEY=your_own_secure_secret_key
```

Replace the example values with your actual PostgreSQL credentials and a securely generated secret key.

**Never upload your `.env` file or secret keys to GitHub.**

Start the backend server:

```bash
python -m uvicorn app.main:app --reload
```

**Backend API:**

`http://127.0.0.1:8000`

**Swagger API Documentation:**

`http://127.0.0.1:8000/docs`

### 4. Frontend Setup

Open a second terminal in the project root directory.

Execute:

```bash
cd frontend
npm install
npm run dev
```

**Frontend Application:**

`http://localhost:5173`

---

## Application Screenshots

The following screenshots demonstrate the main features and interfaces of CivicPulse AI.

### 1. Login Page

![Login Page](screenshots/login.png)

### 2. Admin Dashboard

![Admin Dashboard](screenshots/dashboard.png)

### 3. Citizen Complaint Reporting

![Complaint Reporting](screenshots/report-issue.png)

### 4. Issue Details

![Issue Details](screenshots/issue-details1.png)

### 5. Complaint Status History

![Status History](screenshots/issue-details2.png)

### 6. Government Departments

![Government Departments](screenshots/departments.png)

### 7. Analytics Dashboard

**Analytics Overview**

![Analytics Overview](screenshots/analytics1.png)

**Analytics Details**

![Analytics Details](screenshots/analytics2.png)

### 8. Interactive Complaint Map

![Interactive Complaint Map](screenshots/complaint-map.png)

---

## Future Enhancements

- Integration with AI APIs for advanced complaint analysis.
- Expansion of the training dataset using real-world civic complaint data.
- Improved Machine Learning model evaluation and validation.
- Email and SMS notifications for complaint updates.
- Image-based civic issue detection.
- Cloud deployment and production monitoring.
- Live complaint tracking and authority notifications.

## Project Status

**Core application implemented and locally tested.**

The project currently includes the backend API, PostgreSQL database integration, Machine Learning-based priority prediction, role-based access control, and React frontend.

Further testing, documentation improvements, and deployment preparation are ongoing.

## Author

**Sanjay**

B.Tech Student | Full Stack Development

GitHub: [Sanjay0409](https://github.com/Sanjay0409)

---

*Building smarter cities through intelligent civic infrastructure management.*
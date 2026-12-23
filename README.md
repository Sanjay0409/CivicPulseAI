# 🏙️ CivicPulse AI

### An Intelligent, AI-Powered Civic Infrastructure Monitoring and Resolution Platform

**CivicPulse AI** is a full-stack, AI-powered civic infrastructure management platform designed to streamline how citizens report public infrastructure problems and how government departments manage and resolve them.

The platform combines **Full-Stack Development, Machine Learning, and Geographic Visualization** to make civic complaint management more efficient, transparent, and accessible.

🌐 **Live Application:** https://civicpulse-ai-azure.vercel.app/

📂 **GitHub Repository:** https://github.com/Sanjay0409/CivicPulseAI

---

## 📌 Project Overview

CivicPulse AI provides a centralized digital platform where citizens can register, report civic infrastructure problems, and track the progress of their complaints.

Citizens can report issues such as:

- Damaged roads and potholes
- Garbage accumulation
- Water leakage
- Streetlight failures
- Drainage problems
- Other public infrastructure issues

The platform uses a Machine Learning model to predict complaint priority and automatically routes complaints to the appropriate government department.

Administrators can review complaints, manage department staff, and monitor resolution progress, while department staff can manage complaints assigned to their respective departments.

The entire application is deployed using cloud hosting services and connected to a cloud PostgreSQL database.

## ✨ Key Features

### 👤 Citizen Features

- Citizen registration and secure login.
- Submit civic complaints with descriptions, categories, and geographical locations.
- AI-powered complaint priority prediction.
- Track personal complaints and their current status.
- View complaint history, timestamps, and resolution remarks.

### 🛡️ Administrator Features

- Centralized complaint management dashboard.
- Review and assign complaints to appropriate departments.
- Manage department staff accounts.
- Edit staff information and reset staff passwords.
- Monitor complaint statistics and resolution analytics.
- Verify resolved complaints and officially close them.
- View reported complaints on an interactive map.

### 🏢 Department Staff Features

- Secure department-specific login.
- View complaints assigned to their department.
- Update complaint progress.
- Move complaints through the resolution workflow.
- Add remarks describing the work performed.

### 🤖 AI and Machine Learning Features

- Automatic complaint priority prediction.
- TF-IDF text feature extraction.
- Logistic Regression classification.
- Four priority levels: Critical, High, Medium, and Low.
- Automatic department routing based on complaint category.

### 🗺️ Geographic Visualization

- Interactive complaint map.
- Display complaint locations using geographical coordinates.
- Visualize civic infrastructure issues across Hyderabad.

### 📊 Analytics

- Complaint statistics and status distribution.
- Category-wise complaint analysis.
- Priority-wise complaint monitoring.
- Department-level complaint tracking.
- Resolution progress and average resolution time.

---

## 🛠️ Technology Stack

| Area | Technologies |
|---|---|
| Frontend | React.js, Vite, JavaScript, CSS |
| Backend | Python, FastAPI |
| Database | PostgreSQL, Neon |
| ORM | SQLAlchemy |
| Machine Learning | Scikit-learn |
| Text Processing | TF-IDF Vectorizer |
| ML Algorithm | Logistic Regression |
| Data Processing | Pandas |
| Model Persistence | Joblib |
| Authentication | JWT, Password Hashing |
| Maps | React Leaflet, OpenStreetMap |
| API Documentation | Swagger UI |
| Version Control | Git, GitHub |
| Frontend Hosting | Vercel |
| Backend Hosting | Render |
| Database Hosting | Neon PostgreSQL |

---

## 🏗️ System Architecture

The following diagram illustrates the major components of CivicPulse AI and how they interact.

```mermaid
flowchart TD
    A["Citizens"] --> B["React Frontend<br/>Vite + CSS"]
    C["Administrators"] --> B
    D["Department Staff"] --> B

    B --> E["FastAPI Backend<br/>REST APIs"]

    E --> F["Authentication & Authorization<br/>JWT + Role-Based Access"]
    E --> G["Issue Management APIs"]
    E --> H["Department Management APIs"]
    E --> I["Analytics APIs"]

    G --> J["ML Priority Prediction<br/>TF-IDF + Logistic Regression"]
    J --> K["Priority Classification<br/>Critical / High / Medium / Low"]

    K --> L["Department Auto-Routing"]
    L --> M["SQLAlchemy ORM"]
    H --> M
    I --> M
    F --> M

    M --> N[("Neon PostgreSQL Database")]

    B --> O["React Leaflet"]
    O --> P["OpenStreetMap"]

    Q["Vercel"] -. Hosts .-> B
    R["Render"] -. Hosts .-> E
```

---

## 🤖 Machine Learning Implementation

CivicPulse AI uses a Machine Learning pipeline to predict the priority of reported civic complaints.

### Model Pipeline

1. Collect the complaint title, description, and category.
2. Combine the complaint information into a text input.
3. Convert the text into numerical features using TF-IDF vectorization.
4. Pass the extracted features to a Logistic Regression classifier.
5. Predict the complaint priority.
6. Return one of four priority levels: Critical, High, Medium, or Low.

### Model Details

- TF-IDF Vectorizer
- Logistic Regression Classifier
- Scikit-learn Pipeline
- Joblib Model Serialization

### Training Dataset

The production model's initial training dataset contains **300 synthetic examples across six civic complaint categories**.

**Important:** The current production model is an experimental implementation trained on synthetic data. Its predictions require further validation using real-world civic complaint datasets before being relied upon in actual municipal operations.

### ML Evaluation Report

Detailed model experiments, dataset comparisons, cross-validation results, and model limitations are documented in the [ML Evaluation Report](backend/ml/ML_EVALUATION_REPORT.md).

---

## 📂 Complaint Categories

| Category | Examples |
|---|---|
| Road Damage | Potholes, damaged roads |
| Garbage | Overflowing bins, waste accumulation |
| Water Leakage | Pipeline leaks, water wastage |
| Streetlight | Non-functional streetlights |
| Drainage | Blocked drains, waterlogging |
| Other | Other civic infrastructure problems |

## 🔄 Complaint Resolution Workflow

Complaints follow a structured resolution lifecycle:

```text
Citizen Registers / Logs In
          |
          v
Citizen Reports a Civic Issue
          |
          v
ML-Based Priority Prediction
          |
          v
Automatic Department Assignment
          |
          v
Admin Reviews and Assigns Complaint
          |
          v
Department Staff Starts Working
          |
          v
Complaint Marked as Resolved
          |
          v
Admin Verifies Resolution
          |
          v
Complaint Officially Closed
```

### Complaint Status Lifecycle

`Reported → Assigned → In Progress → Resolved → Closed`

Each status update maintains a history containing timestamps and remarks, providing transparency throughout the resolution process.

---

## 👥 User Roles and Access Control

CivicPulse AI implements role-based access control with three user roles.

| Role | Responsibilities |
|---|---|
| Citizen | Register, report complaints, and track personal complaints |
| Administrator | Manage complaints, assign departments, manage staff, monitor analytics, and close complaints |
| Department Staff | View department-specific complaints and update their progress |

Public registration is intended for citizens. Administrator and department staff accounts are managed through administrative processes rather than public self-registration.

---

## 📂 Project Structure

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
│   │   └── main.py
│   │
│   ├── ml/
│   │   ├── datasets/
│   │   ├── models/
│   │   ├── predict_priority.py
│   │   ├── train_priority_model.py
│   │   ├── evaluate_priority_model.py
│   │   ├── cross_validate_priority_model.py
│   │   ├── analyze_priority_errors.py
│   │   └── ML_EVALUATION_REPORT.md
│   │
│   ├── tests/
│   │   ├── conftest.py
│   │   ├── test_auth.py
│   │   └── test_issues.py
│   │
│   ├── requirements.txt
│   └── seed_initial_data.py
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
│   ├── package.json
│   ├── package-lock.json
│   └── vite.config.js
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
│   ├── report-issue.png
│   ├── citizen-dashboard.png
│   ├── manage-staff.png
│   ├── department-staff-dashboard.png
│   └── all-issues.png
│
├── .gitignore
└── README.md
```

*Note: Environment files, virtual environments, dependency folders, and Python cache files are excluded.*

---

## ⚙️ Installation and Local Setup

### Prerequisites

Install the following:

- Python 3.10 or higher
- Node.js and npm
- PostgreSQL
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/Sanjay0409/CivicPulseAI.git

cd CivicPulseAI
```

### 2. Database Configuration

Create a PostgreSQL database named `civicpulse`.

Configure your database connection in the backend `.env` file.

### 3. Backend Setup

Navigate to the backend directory:

```bash
cd backend
```

Create a virtual environment:

```bash
python -m venv .venv
```

Activate it on Windows:

```powershell
.venv\Scripts\activate
```

Install the dependencies:

```bash
pip install -r requirements.txt
```

Create a `.env` file inside the `backend` directory:

```env
DATABASE_URL=postgresql://username:password@localhost:5432/civicpulse

SECRET_KEY=your_secure_secret_key

FRONTEND_URL=http://localhost:5173
```

Replace the example values with your own database credentials and securely generated secret key.

**Never upload environment files, database credentials, or secret keys to GitHub.**

Start the backend:

```bash
python -m uvicorn app.main:app --reload
```

Backend API:

`http://127.0.0.1:8000`

Swagger API Documentation:

`http://127.0.0.1:8000/docs`

### 4. Frontend Setup

Open a second terminal in the project root:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Create a `.env` file inside the frontend directory:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000
```

Start the frontend:

```bash
npm run dev
```

Frontend Application:

`http://localhost:5173`

---

## ☁️ Cloud Deployment Architecture

CivicPulse AI is deployed using cloud infrastructure.

| Component | Hosting Service |
|---|---|
| React Frontend | Vercel |
| FastAPI Backend | Render |
| PostgreSQL Database | Neon |

### Deployment Flow

```text
       Citizens / Administrators / Staff
                      |
                      v
             Vercel - React Frontend
                      |
                      v
             Render - FastAPI Backend
                      |
                      v
               Neon PostgreSQL
                      |
                      v
             Application Data
```

### Live Links

- **Live Application:** https://civicpulse-ai-azure.vercel.app/
- **Backend Health Check:** https://civicpulse-ai-backend-v122.onrender.com/health
- **API Documentation:** https://civicpulse-ai-backend-v122.onrender.com/docs

*Note: The free Render backend service may enter an idle state after inactivity and take some time to respond to the first request.*

---

## 📸 Application Screenshots

The following screenshots demonstrate the main interfaces and functionality of CivicPulse AI.

### 1. Authentication

![Login and Registration](screenshots/login.png)

### 2. Citizen Module

![Citizen Dashboard](screenshots/citizen-dashboard.png)

![Citizen Report Issue](screenshots/report-issue.png)

![Issue Details](screenshots/issue-details1.png)

![Complaint Status History](screenshots/issue-details2.png)

### 3. Administrator Module

![Admin Dashboard](screenshots/dashboard.png)

![All Issues](screenshots/all-issues.png)

![Manage Department Staff](screenshots/manage-staff.png)

![Departments](screenshots/departments.png)

### 4. Analytics and Geographic Monitoring

![Analytics Overview](screenshots/analytics1.png)

![Analytics Details](screenshots/analytics2.png)

![Interactive Complaint Map](screenshots/complaint-map.png)

### 5. Department Staff Module

![Department Staff Dashboard](screenshots/department-staff-dashboard.png)

---

## 🚀 Future Enhancements

- Integration of advanced AI APIs for complaint analysis.
- Training and validation using real-world civic complaint datasets.
- Improved Machine Learning evaluation and model performance.
- Email and SMS notifications for complaint updates.
- Image-based civic infrastructure issue detection.
- Advanced geospatial analytics.
- Production monitoring and performance optimization.
- Integration with real municipal complaint management systems.

---

## 📌 Project Status

**Status: Successfully Implemented and Deployed**

CivicPulse AI currently includes:

- Full-stack web application.
- Citizen registration and authentication.
- Role-based access for citizens, administrators, and department staff.
- AI-based complaint priority prediction.
- Automatic department assignment.
- End-to-end complaint resolution workflow.
- Department staff management.
- Complaint history and remarks.
- Analytics dashboard.
- Interactive complaint map.
- Cloud PostgreSQL database integration.
- Backend automated tests.
- ML model evaluation experiments and documentation.
- Live deployment using Vercel and Render.

The application has been tested locally and on the live deployment, including citizen registration, complaint submission, department processing, status updates, and complaint closure.

---

## 👨‍💻 Author

**Sanjay**

B.Tech Student | Full Stack Development

GitHub: https://github.com/Sanjay0409

---

*Building smarter cities through intelligent civic infrastructure management.*
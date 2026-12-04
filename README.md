# CampusPulse – Real-Time Campus Resource Intelligence Platform

**Know what's available. Before you get there.**

CampusPulse is a web-based campus resource intelligence platform designed to help students discover available facilities, check current occupancy levels, report crowd conditions, and find less-crowded alternatives around their campus.

The platform provides a centralized dashboard where students can explore campus resources and contribute availability updates, making everyday campus activities more convenient and efficient.

---

## 📌 Problem Statement

Students often waste time searching for available campus facilities such as libraries, computer labs, study halls, canteens, and printing centres.

Information about resource availability is usually scattered, outdated, or communicated informally. This makes it difficult for students to identify less-crowded locations before visiting them.

CampusPulse addresses this problem by providing a centralized platform for resource discovery and student-contributed availability reporting.

## 💡 Proposed Solution

CampusPulse offers a real-time resource monitoring interface where students can:

- Explore available campus facilities.
- Check reported occupancy levels.
- Submit availability and crowd reports.
- View recent campus activity.
- Discover less-crowded alternatives.
- Access resource utilization analytics.

The platform uses recent student reports to calculate resource availability and display updated information.

---

## ✨ Key Features

### 1. Live Campus Dashboard
- Overview of campus resources.
- Availability statistics.
- Recent activity updates.
- Resource occupancy information.

### 2. Resource Explorer
- Browse campus facilities.
- Search resources by name.
- Filter by category and availability.
- View detailed resource information.

### 3. Crowd Reporting
- Submit resource occupancy reports.
- Provide estimated waiting times.
- Share availability status.
- View recent submissions.

### 4. Smart Recommendations
- Identify less-crowded alternatives.
- Compare resource availability.
- Recommend suitable campus facilities.

### 5. Analytics Dashboard
- Resource utilization statistics.
- Occupancy trends.
- Peak usage analysis.
- Daily reporting activity.

### 6. Admin Dashboard
- Manage campus resources.
- Monitor student reports.
- Manage platform activity.
- View resource analytics.

### 7. Authentication
- Student registration and login.
- Secure authentication.
- Protected application pages.
- User profile management.

---

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| React.js | Frontend development |
| Vite | Development and build tool |
| JavaScript | Application logic |
| Tailwind CSS | UI styling |
| Supabase | Backend and database |
| PostgreSQL | Relational database |
| Supabase Auth | User authentication |
| Supabase Realtime | Live database updates |
| Recharts | Data visualization |
| Lucide React | Interface icons |

---

## 📂 Project Structure

```text
CampusPulse/
│
├── public/
│
├── src/
│   ├── components/
│   ├── pages/
│   ├── hooks/
│   ├── services/
│   ├── contexts/
│   ├── App.jsx
│   └── main.jsx
│
├── supabase/
│   ├── migrations/
│   └── seed.sql
│
├── .env.example
├── .gitignore
├── index.html
├── package.json
├── package-lock.json
└── README.md
```

*Note: The structure above represents the intended organization. Adjust it to match the actual repository files.*

---

## ⚙️ Installation and Execution

Follow these steps to run CampusPulse locally.

### Prerequisites

- Node.js (LTS version recommended).
- npm.
- Git.
- A Supabase account.

### Step 1: Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

### Step 2: Navigate to the Project Directory

```bash
cd CampusPulse
```

### Step 3: Install Dependencies

```bash
npm install
```

### Step 4: Configure Environment Variables

Create a `.env` file in the project root.

Add your Supabase project credentials:

```env
VITE_SUPABASE_URL=YOUR_SUPABASE_PROJECT_URL
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_PUBLISHABLE_KEY
```

Use the actual variable names expected by your Supabase configuration.

**Important:** Never upload secret service-role keys or private credentials to GitHub.

### Step 5: Configure Supabase

1. Create a Supabase project.
2. Configure the PostgreSQL database.
3. Apply the required database migrations.
4. Configure authentication.
5. Enable the necessary Realtime functionality.
6. Configure Row Level Security policies.

### Step 6: Start the Development Server

```bash
npm run dev
```

Open the local URL displayed in your terminal, usually:

```text
http://localhost:5173
```

### Step 7: Create a Production Build

```bash
npm run build
```

---

## 🗄️ Database Overview

CampusPulse uses PostgreSQL through Supabase.

The planned database includes:

| Table | Description |
|---|---|
| profiles | Stores student profile information |
| resources | Stores campus facility details |
| reports | Stores student-submitted availability reports |
| notifications | Stores user notifications |
| resource_history | Stores historical occupancy information |

Appropriate relationships, database constraints, indexes and Row Level Security policies should be configured.

---

## 🎯 Learning Outcomes

Developing CampusPulse provides practical experience in:

- Building responsive web applications using React.
- Designing reusable UI components.
- Integrating frontend applications with Supabase.
- Working with relational databases.
- Implementing authentication and authorization.
- Understanding real-time database subscriptions.
- Building interactive analytics dashboards.
- Implementing search, filtering and recommendation logic.
- Managing application state and user interactions.
- Understanding full-stack application development.

---

## 🔮 Future Enhancements

- QR-based resource check-ins.
- Interactive campus maps.
- More advanced occupancy prediction.
- Mobile application support.
- Automated resource utilization insights.
- Integration with official campus management systems.

---

## 👨‍💻 Developer

**Sai Tejas**

Project: CampusPulse  
Category: Academic / Web Development Project

---

## 📜 License

This project is developed for academic and educational purposes.

---

**CampusPulse – Making campus resources smarter, one update at a time.**

# 🏙️ NagarSathi – Civic Issue Reporting & Management Platform

**NagarSathi** is a web-based civic-tech platform that allows citizens to report local problems, upload supporting photographs, select issue locations, and track complaint progress. It also provides an admin dashboard to manage complaints and update their status.

🌐 **Live Demo:** https://nagarsathi-civic-platform.vercel.app/

💻 **GitHub Repository:** https://github.com/AnjaliThakur328/NagarSathi

---

## 🎯 Problem Statement

Citizens often face difficulties reporting local civic problems and tracking whether action has been taken.

NagarSathi aims to make civic issue reporting more accessible and transparent through a simple online platform.

## ✨ Key Features

- **Complaint Registration:** Submit civic complaints with a title, category and description.
- **Location Detection:** Select a location and retrieve its address.
- **Photo Upload:** Attach photographs to support complaints.
- **Public Complaint Listing:** View submitted complaints.
- **Complaint Tracking:** Check complaint status and progress updates.
- **Admin Authentication:** Secure admin login through Supabase Authentication.
- **Admin Dashboard:** View and manage submitted complaints.
- **Status Management:** Update complaint statuses and record progress.
- **Database Integration:** Store complaint information using Supabase.

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend development |
| Vite | Development and build tool |
| JavaScript | Application functionality |
| CSS | Styling and responsive design |
| Supabase | Database and authentication |
| Supabase Storage | Complaint image storage |
| Leaflet | Interactive maps |
| Geoapify API | Address and location services |
| Lucide React | Icons |
| Vercel | Deployment |
| Git & GitHub | Version control |

## ⚙️ How It Works

1. A citizen opens NagarSathi.
2. The citizen selects a civic issue category.
3. The citizen enters complaint details and selects a location.
4. A supporting photograph can be uploaded.
5. The complaint is submitted and stored in Supabase.
6. The admin logs in and reviews complaints.
7. The admin updates the complaint status.
8. Citizens can view the updated progress.

## 🚀 Run Locally

### 1. Clone the repository

```bash
git clone https://github.com/AnjaliThakur328/NagarSathi.git
```

### 2. Open the project folder

```bash
cd NagarSathi
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env` file in the root directory.

Add the following variables:

```env
VITE_SUPABASE_URL=YOUR_SUPABASE_PROJECT_URL
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_PUBLISHABLE_KEY
VITE_GEOAPIFY_API_KEY=YOUR_GEOAPIFY_API_KEY
```

Replace the placeholder values with your own credentials.

**Important:** Never upload your `.env` file or Supabase secret/service-role keys to GitHub.

### 5. Start the development server

```bash
npm run dev
```

Open the local URL displayed in your terminal.

## 🗄️ Database

NagarSathi uses Supabase for backend services.

Main database tables:

- `complaints` – Stores complaint information.
- `complaint_updates` – Stores complaint progress updates.

Supabase Storage is used for complaint photographs.

## 🌍 Deployment

The application is deployed using Vercel.

**Live URL:** https://nagarsathi-civic-platform.vercel.app/

Environment variables are configured in Vercel for the production deployment.

## 🔮 Future Improvements

- Integration with official municipal complaint systems through authorized APIs.
- Email or SMS notifications.
- AI-based complaint categorization.
- Analytics and complaint statistics.
- Multilingual support.
- Improved complaint moderation and abuse prevention.

## 👩‍💻 Developer

**Anjali Thakur**

B.Tech Computer Science Engineering Student

This project was developed as a practical application of frontend development, backend integration, database management and deployment.

---

## ⚠️ Disclaimer

NagarSathi is an independent educational civic-tech prototype. It is not an official government platform and does not directly forward complaints to government departments.
## 📸 Project Screenshots

### 1. Homepage
![Homepage](screenshots/homepage.png)

### 2. Complaint Form
![Complaint Form](screenshots/complaint-form.png)

### 3. Location Picker
![Location Picker](screenshots/location-picker.png)

### 4. Public Complaints
![Public Complaints](screenshots/public-complaints.png)

### 5. Admin Dashboard
![Admin Dashboard](screenshots/admin-dashboard.png)

### 6. Complaint Progress Timeline
![Progress Timeline](screenshots/progress-timeline.png)
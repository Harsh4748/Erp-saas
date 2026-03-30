# 🚀 TaskFlow Pro – Project Roadmap & TODO

## 📌 Project Overview
**TaskFlow Pro** is a Role-Based Task Management System designed for seamless task delegation from Admins to Users with real-time analytics.

---

## 🛠 1. Full Feature Mapping

### 🔐 Authentication
- [ ] **Login:** Email/Password + Google OAuth + Forgot Password (OTP).
- [ ] **Signup:** Name, Email, Password, Role Selection (**Admin** or **User**).
- [ ] **Role Protection:** RBAC (Role-Based Access Control) for all sensitive routes.

### 👑 Admin Workspace
- [ ] **Dashboard:** High-level summary of tasks, users, and categories.
- [ ] **Task Management:** Create, Edit, Delete, Soft-Hide, and Assign tasks.
- [ ] **Category Management:** Dynamic creation/deletion of task categories.
- [ ] **Analytics:** Visualization of user performance (Tasks completed vs. pending).
- [ ] **Advanced Filtering:** Filter by User, Category, or Due Date.

### 👤 User Workspace
- [ ] **Dashboard:** Personalized view of *only* assigned tasks.
- [ ] **Task Interaction:** Mark tasks as complete, hide tasks from view.
- [ ] **Filtering:** Quick filters to organize personal workload.

---

## 🏗 2. Final Architecture

### **Frontend (React.js + MUI + Tailwind)**
- **State Management:** React Context API / Hooks.
- **Styling:** Material UI (for components) + Tailwind CSS (for layout/vibrancy).
- **Communication:** Axios for REST APIs + Socket.io for real-time updates.

### **Backend (Node.js + Express + MongoDB)**
- **Database:** Mongoose models for Users, Tasks, and Categories.
- **Security:** JWT Authentication, Bcrypt password hashing, Helmet for headers.
- **Services:** Nodemailer for OTP, Socket.io for live notifications.

---

## 📄 3. Exact Pages, Components & APIs

### **Pages (Frontend)**
- `/`: Landing Page (Brand Introduction)
- `/login`: Auth Entry
- `/signup`: Role-based Registration
- `/admin/dashboard`: Admin overview & Analytics
- `/admin/tasks`: Task CRUD & Assignment
- `/user/dashboard`: User task list

### **Components (Frontend)**
- `Navbar`: Role-sensitive navigation.
- `TaskCard`: Reusable component for displaying task info.
- `StatsCard`: Visual metric display for dashboards.
- `FilterBar`: Unified filtering logic for both roles.

### **APIs (Backend)**
- `POST /api/auth/signup`: Create user with role.
- `POST /api/auth/login`: Issue JWT.
- `GET /api/tasks`: Fetch tasks (filtered by user/role).
- `POST /api/tasks`: Create task (Admin only).
- `PATCH /api/tasks/:id`: Update status (User/Admin).
- `GET /api/categories`: Fetch/Create categories.

---

## 🔄 4. Data Flow (Admin ↔ User)

1. **Admin** creates a **Category** (e.g., "Development").
2. **Admin** creates a **Task** (e.g., "Fix Auth Bug") and assigns it to **User A**.
3. **User A** logs in and sees the task in their **Dashboard**.
4. **User A** marks the task as **Completed**.
5. **Admin Dashboard** updates the **Analytics** chart automatically via Socket.io/Polling.

---

## 🛤 5. Clear Next Steps (Coding Order)

1. **Phase 1 (Auth):** Refactor `User` model, implement Role-based Signup/Login, and Google Auth.
2. **Phase 2 (Models):** Create `Task` and `Category` schemas.
3. **Phase 3 (Admin API):** Build Task/Category CRUD and Assignment endpoints.
4. **Phase 4 (User Dashboard):** Build the task view and "Mark Complete" functionality.
5. **Phase 5 (Analytics):** Aggregate data for Admin charts.
6. **Phase 6 (UI):** Premium polish with animations and responsive design.

---

> [!TIP]
> **Next Step:** We will start with **Phase 1: Role-Based Authentication** in our next interaction.

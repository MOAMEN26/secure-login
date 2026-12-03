# 🔐 Secure Login System

A secure authentication web application built with Next.js, Auth.js, Prisma, and SQLite.

## ✨ Features

- User Registration
- User Login & Logout
- Password Hashing using bcrypt
- Google Authentication (OAuth)
- Password Reset Flow
- Secure Session Management
- Database Integration with Prisma ORM

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| Next.js 15 | Full-stack framework |
| React 19 | User Interface |
| TypeScript | Type Safety |
| Auth.js | Authentication |
| Prisma ORM | Database Management |
| SQLite | Database |
| bcryptjs | Password Hashing |
| Zod | Input Validation |

## 📋 Prerequisites

Before running the project, make sure you have installed:

- [Node.js](https://nodejs.org/)
- [Visual Studio Code](https://code.visualstudio.com/)
- npm (included with Node.js)
- Git (optional, for cloning the repository)

## 🚀 Installation & Setup

### 1. Clone the Repository

Open your terminal and run:

```bash
git clone https://github.com/MOAMEN26/secure-login.git
```

Navigate to the project folder:

```bash
cd secure-login
```

Open the project in VS Code:

```bash
code .
```

### 2. Install Dependencies

Run:

```bash
npm install
```

### 3. Configure Environment Variables

Create your local environment file:

**Windows PowerShell:**

```powershell
Copy-Item .env.example .env
```

Open `.env` and configure:

```env
AUTH_SECRET="your-generated-secret"
AUTH_GOOGLE_ID=""
AUTH_GOOGLE_SECRET=""
```

Generate your authentication secret:

```bash
npx auth secret
```

Copy the generated value into `AUTH_SECRET`.

Google credentials are optional if you only want to test the regular email and password authentication.

### 4. Initialize the Database

Run:

```bash
npx prisma db push
```

This initializes the local SQLite database.

### 5. Start the Development Server

Run:

```bash
npm run dev
```

Open your browser and visit:

http://localhost:3000

## 🔑 Google Authentication Setup (Optional)

To enable Google Login:

1. Open [Google Cloud Console](https://console.cloud.google.com/).
2. Create a project.
3. Configure OAuth consent screen.
4. Create an OAuth Client ID.
5. Select Web Application.
6. Add this Authorized Redirect URI:

```text
http://localhost:3000/api/auth/callback/google
```

7. Copy the Client ID and Client Secret into your `.env` file.

Restart the development server after updating environment variables.

## ⚠️ Important Notes

- Keep your `.env` file private.
- Never upload secrets or credentials to GitHub.
- Password reset links are currently printed in the server terminal instead of being sent by email.
- This project uses SQLite for local development.
- Production deployment requires additional configuration, including a production database and HTTPS.

## 👨‍💻 Author

**Moamen**

GitHub: [MOAMEN26](https://github.com/MOAMEN26)

---

*Thank you for checking out Secure Login System!*
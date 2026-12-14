# OpenDrive

Cloud storage web app — upload, manage, and share files, with a dashboard for tracking usage and a paid upgrade flow via Razorpay.

Built as a learning project after moving from MERN to the Java/Spring Boot ecosystem.

---

## Table of Contents

- [Overview](#overview)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Features](#features)
- [Screenshots](#screenshots)
- [Getting Started](#getting-started)
- [What I Learned](#what-i-learned)
- [Known Limitations](#known-limitations)
- [Roadmap](#roadmap)
- [Author](#author)

---

## Overview

OpenDrive is a full-stack cloud storage application. Users can sign up, upload files, track their storage usage and credits from a dashboard, and upgrade their plan through an integrated payment gateway.

It's a decoupled client-server app — a React frontend talking to a Spring Boot REST API, with file binaries stored on Cloudinary and metadata/user data in MongoDB.

This was primarily a project to learn Spring Boot, Spring Security, and backend integrations (file storage + payments) after working mostly in the MERN stack before this.

## Tech Stack

**Frontend**

- React 19 (Vite)
- Tailwind CSS + DaisyUI
- React Router DOM
- Axios
- Lucide React (icons)
- React Toastify

**Backend**

- Java 21
- Spring Boot 3
- Spring Security (JWT authentication)
- Spring Data MongoDB
- Cloudinary SDK (file storage)
- Razorpay Java SDK (payments)
- Maven

## Architecture

OpenDrive uses a decoupled client-server architecture:

- **Frontend:** React single-page application served by Vite. It handles routing, authentication state, dashboard views, file management, and payment checkout.
- **Backend:** Java 21 + Spring Boot REST API. Controllers receive requests, Spring Security validates JWTs, and service classes implement business logic.
- **Database:** MongoDB stores users, file metadata, credit information, and payment transactions.
- **Object storage:** Cloudinary stores uploaded file binaries and provides file URLs.
- **Payments:** Razorpay creates payment orders and processes checkout. The backend verifies the payment signature before updating credits.

### System architecture diagram

```mermaid
flowchart LR
    USER["User / Browser"]
    subgraph FRONTEND["Frontend — React SPA"]
        VITE["Vite"]
        REACT["React 19 + React Router"]
        UI["Pages & Components<br/>Landing · Login · Signup<br/>Dashboard · My Files<br/>Subscriptions · Transactions"]
        AUTH["AuthContext<br/>JWT · user · credits · plan"]
        CLIENT["REST client<br/>Axios / Fetch"]
        VITE --> REACT --> UI
        UI <--> AUTH
        UI --> CLIENT
    end
    subgraph BACKEND["Backend — Java 21 / Spring Boot 3"]
        CTRL["REST Controllers<br/>User · File · Payment<br/>Transaction · User Credit"]
        SECURITY["Spring Security<br/>SecurityFilterChain"]
        JWT["JWT Filter + JwtService<br/>BCrypt password encoder"]
        SERVICE["Service Layer<br/>User · File Metadata<br/>Credits · Payment"]
        REPO["Spring Data MongoDB Repositories"]
        CTRL --> SECURITY --> JWT --> SERVICE
        SERVICE --> REPO
    end
    DB[("MongoDB<br/>Users · File Metadata<br/>Credits · Transactions")]
    CLOUD["Cloudinary<br/>File binaries + CDN URLs"]
    RAZORPAY["Razorpay<br/>Orders + Checkout"]
    USER --> VITE
    CLIENT <-->|"REST / JSON / multipart"| CTRL
    REPO <--> DB
    SERVICE <-->|"Upload / delete / file URL"| CLOUD
    SERVICE <-->|"Create order / verify signature"| RAZORPAY
    classDef frontend fill:#e8f3ff,stroke:#2563eb,color:#102a43
    classDef backend fill:#eaf8ef,stroke:#16803d,color:#123524
    classDef storage fill:#fff4df,stroke:#b7791f,color:#4a3410
    classDef payment fill:#f4eaff,stroke:#805ad5,color:#32204d
    class VITE,REACT,UI,AUTH,CLIENT frontend
    class CTRL,SECURITY,JWT,SERVICE,REPO backend
    class DB,CLOUD storage
    class RAZORPAY payment
```

### Request and data flow

1. The React frontend sends REST requests to the Spring Boot API.
2. Protected requests include `Authorization: Bearer <JWT>`.
3. The JWT filter validates the token and establishes the authenticated security context.
4. Controllers delegate application work to service classes.
5. Services use Spring Data MongoDB repositories for persistent application data.
6. File services send binary content to Cloudinary and store the resulting file metadata and URL in MongoDB.
7. Payment services create Razorpay orders and verify checkout signatures before applying credits.

### User workflow diagram

This diagram shows the main user journey through the currently implemented application features.

```mermaid
flowchart TD
    START([Open OpenDrive]) --> LANDING["Landing page"]
    LANDING --> ACCOUNT{"Have an account?"}
    ACCOUNT -- "No" --> SIGNUP["Sign up"]
    SIGNUP --> REGISTER["POST /api/auth/register"]
    ACCOUNT -- "Yes" --> LOGIN["Log in"]
    LOGIN --> AUTHREQ["POST /api/auth/login"]
    REGISTER --> SESSION["Receive authentication response"]
    AUTHREQ --> SESSION
    SESSION --> CONTEXT["Frontend AuthContext<br/>stores token and user state"]
    CONTEXT --> DASH["Protected dashboard"]
    DASH --> ACTION{"Choose an action"}
    ACTION -- Upload --> SELECT["Select files"]
    SELECT --> UPLOAD["POST /api/files/upload"]
    UPLOAD --> AUTHCHECK["JWT authentication"]
    AUTHCHECK --> CREDITCHECK["Check upload credits"]
    CREDITCHECK --> ENOUGH{"Enough credits?"}
    ENOUGH -- No --> SUBSCRIPTION["Open subscription / purchase flow"]
    ENOUGH -- Yes --> CLOUDINARY["Upload binary to Cloudinary"]
    CLOUDINARY --> METADATA["Save file metadata in MongoDB"]
    METADATA --> CONSUME["Consume upload credits"]
    CONSUME --> DASH
    ACTION -- "My files" --> FILELIST["GET /api/files/my"]
    FILELIST --> FILEACTION{"File action"}
    FILEACTION -- "Preview / view" --> VIEW["Use stored file URL"]
    FILEACTION -- Download --> DOWNLOAD["GET /api/files/download/{id}"]
    FILEACTION -- "Public / private" --> VISIBILITY["PATCH /api/files/{id}"]
    FILEACTION -- Delete --> DELETE["DELETE /api/files/{id}"]
    VISIBILITY --> FILELIST
    DELETE --> REMOVE["Delete Cloudinary asset<br/>and MongoDB metadata"]
    REMOVE --> FILELIST
    ACTION -- Share --> MAKEPUBLIC["Set file as public"]
    MAKEPUBLIC --> SHARELINK["Share public file URL"]
    SHARELINK --> PUBLICREQ["GET /api/files/public/{id}"]
    PUBLICREQ --> PUBLICVIEW["Public file metadata / view"]
    ACTION -- "Buy credits / upgrade" --> PLAN["Select a plan"]
    PLAN --> CREATEORDER["POST /api/payments/create-order"]
    CREATEORDER --> CHECKOUT["Razorpay Checkout"]
    CHECKOUT --> PAYMENT{"Payment completed?"}
    PAYMENT -- No --> PAYMENTFAIL["Show payment failure"]
    PAYMENT -- Yes --> VERIFY["POST /api/payments/verify"]
    VERIFY --> VALID{"Signature valid?"}
    VALID -- No --> PAYMENTFAIL
    VALID -- Yes --> ADDCREDITS["Apply plan credits"]
    ADDCREDITS --> TRANSACTION["Update payment transaction in MongoDB"]
    TRANSACTION --> DASH
```

### Main backend API routes

| Method   | Endpoint                     | Purpose                          |
| -------- | ---------------------------- | -------------------------------- |
| `POST`   | `/api/auth/register`         | Register a user                  |
| `POST`   | `/api/auth/login`            | Authenticate a user              |
| `PUT`    | `/api/users/me`              | Update current user              |
| `POST`   | `/api/files/upload`          | Upload one or more files         |
| `GET`    | `/api/files/my`              | List current user's files        |
| `GET`    | `/api/files/public/{id}`     | Retrieve public file metadata    |
| `GET`    | `/api/files/download/{id}`   | Download a file                  |
| `DELETE` | `/api/files/{id}`            | Delete a file                    |
| `PATCH`  | `/api/files/{id}`            | Toggle public/private status     |
| `GET`    | `/api/user/credits`          | Get current user's credits       |
| `GET`    | `/api/transactions`          | List transactions                |
| `POST`   | `/api/payments/create-order` | Create a Razorpay order          |
| `POST`   | `/api/payments/verify`       | Verify payment and apply credits |

## Features

- **JWT-based authentication** — secure login/signup and protected API endpoints.
- **File upload & storage** — files uploaded to Cloudinary, metadata (name, size, owner, URL) stored in MongoDB.
- **Dashboard analytics** — tracks available credits, total files uploaded, and exact storage used.
- **Paid upgrades** — Razorpay integration lets users purchase additional storage credits.
- **Role-based access control** — restricts file access based on ownership/permissions.

## Screenshots

### Landing Page

![Landing Page](./images/Landing.png)

### Dashboard

![Dashboard](./images/Dashboard.png)

_(Add: login/signup screen, file list view, and the Razorpay checkout flow if available — these show the parts that took the most work.)_

## Getting Started

### Prerequisites

- Node.js v18+
- JDK 21
- Maven
- MongoDB (local or Atlas)
- Cloudinary account (API keys)
- Razorpay account (API keys)

### Backend Setup

```bash
cd backend
```

Configure environment variables in `.env` or `application.properties`:

- Database URL
- JWT secret
- Cloudinary credentials
- Razorpay keys

Run the app:

```bash
./mvnw spring-boot:run
```

Backend runs at `http://localhost:8080`.

### Frontend Setup

```bash
cd frontend
npm install
```

Configure `.env`:

```
VITE_API_BASE_URL=http://localhost:8080
```

Run the dev server:

```bash
npm run dev
```

Frontend runs at `http://localhost:5173`.

## What I Learned

Coming from MERN, two things took noticeably longer than expected:

- **Spring Security's filter chain.** Express middleware is just chained functions — you write it and move on. Spring Security's config-based filter chain and security context took real time to actually understand, not just copy from a tutorial.
- **Wiring Cloudinary + Razorpay together on the backend.** Handling upload responses correctly, storing accurate metadata, and syncing payment confirmations with credit updates had more edge cases than any integration I'd done in a MERN project.

## Known Limitations

- No file versioning or trash/recovery — deleted files are gone.
- No collaborative or shared-folder features yet.
- Payment webhook handling is functional but not battle-tested against retries/failures.
- No automated tests yet.
- **Authorization review required:** `GET /api/files/download/{id}` is explicitly permitted by the current `SecurityConfig`. The inspected `getDownloadableFile`, `deleteFile`, and `togglePublic` service methods retrieve a file by ID but do not visibly check that the current user owns it. Add and test ownership/permission checks before production deployment.
- **Upload size configuration:** The inspected `application.properties` default is 10 MB per file; deployment environment settings may override it. Keep the documented limit aligned with the deployed configuration.
- **Sharing scope:** The inspected implementation provides a public/private flag and a public-file metadata endpoint. Password-protected and expiring share links remain roadmap items.

## Roadmap

- File sharing with password protection and expiry links
- Drag-and-drop folder uploads
- File versioning and trash recovery
- Admin dashboard for platform analytics
- Automated backend tests

## Author

**Omprakash Maurya**
📧 omprakash.maurya1604@gmail.com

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

- **Frontend:** Single-page React app, communicates with the backend over REST APIs.
- **Backend:** Spring Boot API handling authentication, file upload/metadata management, and payment processing.
- **Storage & Database:** File binaries are stored on Cloudinary (served via CDN); user data and file metadata are persisted in MongoDB.

![Architecture Diagram](./images/Architecture.png)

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

## Roadmap

- File sharing with password protection and expiry links
- Drag-and-drop folder uploads
- File versioning and trash recovery
- Admin dashboard for platform analytics
- Automated backend tests

## Author

**Omprakash Maurya**
📧 omprakash.maurya1604@gmail.com

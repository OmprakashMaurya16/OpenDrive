# OpenDrive

## Brief One Line Summary

Secure, fast, and beautifully simple cloud storage to store your files, share with your team, and access everything from anywhere.

## Overview

OpenDrive is a full-stack cloud storage web application that allows users to seamlessly upload, manage, and share their files. It provides a highly intuitive dashboard to track available credits, total files, and storage usage. With a modern user interface, OpenDrive offers a premium cloud storage experience including features like zero-knowledge encryption, global CDN, and role-based access control.

## Tools and Technologies

**Frontend:**

- React 19 (Vite)
- Tailwind CSS & DaisyUI
- React Router DOM
- Axios
- Lucide React (Icons)
- React Toastify

**Backend:**

- Java 21
- Spring Boot 3
- Spring Security (JWT Authentication)
- Spring Data MongoDB
- Cloudinary SDK (File Storage)
- Razorpay Java SDK (Payments)
- Maven

## Methods

The project is built using a decoupled client-server architecture:

1. **Frontend (Client):** A single-page application built with React and Tailwind CSS that communicates with the backend via RESTful APIs.
2. **Backend (API):** A Spring Boot application providing secure endpoints for user authentication, file uploads, metadata management, and payment processing.
3. **Storage & Database:** File binaries are uploaded to Cloudinary, ensuring fast delivery via a Global CDN. The application state, user data, and file references are persisted in MongoDB.

## Architecture Diagram

![Architecture Diagram](./images/Architecture.png)

## Key Insights

- **Dashboard Analytics:** Users can monitor their available credits, total files uploaded, and exact storage used (e.g., 221.4 KB) directly from the dashboard.
- **Premium Subscription:** Integrated Razorpay payment gateway to seamlessly handle user upgrades for extra storage credits.
- **Secure File Handling:** Implements JWT-based secure authentication and authorized file access.

## Dashboard/Model/Output

Here are the screenshots of the application:

### Landing Page

![Landing Page](./images/Landing.png)

### Dashboard

![Dashboard](./images/Dashboard.png)

## How to Run this project?

### Prerequisites

- Node.js (v18+)
- Java Development Kit (JDK 21)
- Maven
- MongoDB (Running locally or MongoDB Atlas)
- Cloudinary & Razorpay Account (for API keys)

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Configure environment variables in `.env` or `application.properties` (Database URL, JWT Secret, Cloudinary credentials, Razorpay keys).
3. Run the Spring Boot application:
   ```bash
   ./mvnw spring-boot:run
   ```
   _The backend will typically start on `http://localhost:8080`._

### Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Set up environment variables in `.env` (e.g., `VITE_API_BASE_URL`).
4. Start the development server:
   ```bash
   npm run dev
   ```
   _The frontend will start on `http://localhost:5173`._

## Results & Conclusion

OpenDrive successfully delivers a high-performance, user-friendly cloud storage solution. By leveraging modern web technologies like React, Spring Boot, and Cloudinary, the application ensures fast file uploads, secure data management, and an aesthetically pleasing user experience.

## Future Work

- Implement advanced file sharing with password protection and expiry links.
- Add drag-and-drop folder uploads and real-time collaboration tools.
- Implement file versioning and trash recovery system.
- Provide a comprehensive admin dashboard for platform analytics.

## Author & Contact

**Author:** Omprakash Maurya  
**Contact :** omprakash.maurya1604@gmail.com / https://www.linkedin.com/in/omprakashmaurya16/

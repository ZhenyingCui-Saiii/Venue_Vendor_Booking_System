# Venue Vendor (VV)

## Team Members

| Name               | Student Number | Main Contribution                                                                                                                                |
| ------------------ | -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| Zhenying Cui (Sai) | S4103665       | Hirer dashboard, profile management, venue browsing, booking management, favourites, compliance documents, frontend integration, charts, testing |
| Paul Mues          | S4228707       | Backend API development, authentication, database integration, vendor dashboard, report generation, REST API implementation                      |

---

# Project Overview

Venue Vendor (VV) is a full-stack venue booking platform developed as part of COSC2758 / COSC2938 Assignment 2.

The system connects hirers and venue vendors through a centralized booking platform. Hirers can browse venues, manage favourites, submit booking requests, upload compliance documents, and monitor their booking history. Vendors can manage venues, review booking applications, monitor venue utilisation, and generate business reports.

The application follows a modern full-stack architecture using React, Express, TypeScript, TypeORM, and Microsoft SQL Server.

---

# Technology Stack

## Frontend

* Next.js
* React
* TypeScript
* Tailwind CSS

## Backend

* Node.js
* Express.js
* TypeScript
* TypeORM
* JWT Authentication
* Multer

## Database

* Microsoft SQL Server (Cloud)

---

# Features Implemented

## Hirer Features

* User registration
* User sign in and sign out
* Profile management
* Join date display
* Venue browsing
* Venue search and filtering
* Venue suitability recommendations
* Favourite venue management
* Booking creation
* Booking cancellation
* Booking history tracking
* Compliance document upload
* Reputation and history view

## Vendor Features

* Vendor authentication
* Venue management
* Venue availability management
* Booking application management
* Hirer reputation and compliance review
* Vendor reporting dashboard
* Venue utilisation charts

## Shared Features

* JWT authentication
* Role-based access control
* REST API integration
* Microsoft SQL Server persistence
* Input validation on frontend and backend

---

# Database Design

The database was designed using Entity Relationship modelling and implemented using Microsoft SQL Server and TypeORM.

Main entities include:

* User
* Venue
* Booking
* FavouriteVenue
* ComplianceDocument
* BlockedTimeslot
* HirerRating
* VenueReview
* VendorComment
* VenueKeyword

The Entity Relationship Diagram (ERD) is included separately in the submission package.

---

# Project Structure

```text
frontend/
backend/
```

### frontend

Contains the React / Next.js application, user interface components, pages, charts, and client-side business logic.

### backend

Contains the Express API, controllers, routes, DTOs, middleware, TypeORM entities, utility functions, and database integration.

---

# GitHub Repository

Repository URL:

(https://github.com/rmit-fsd-2026-s1/a2-fwp-pra01-01-tue-5-30pm-han-team-2)

---

# AI Usage

Generative AI tools were used during the development process for:

* code review
* debugging assistance
* documentation support
* testing support
* code explanation and learning assistance

All generated content was reviewed, validated, modified, and integrated by the project team before inclusion in the final submission.

---

# Deployment

## Frontend

URL:

[TBA]

## Backend API

URL:

[TBA]

## Admin Frontend (HD)

URL:

[TBA IF IMPLEMENTED]

## Admin Backend (HD)

URL:

[TBA IF IMPLEMENTED]

---

# Local Setup

## Backend

```bash
cd backend
npm install
npm run dev
```

## Frontend

```bash
cd frontend
npm install
npm run dev
```

## Database Configuration

Create a `.env` file in the backend project and configure the Microsoft SQL Server connection details and JWT secret before starting the application.

Example:

```env
DB_HOST=your_server
DB_PORT=1433
DB_USER=your_user
DB_PASSWORD=your_password
DB_DATABASE=your_database

JWT_SECRET=your_secret
```

---

# References

* React Documentation
* Next.js Documentation
* Express Documentation
* TypeORM Documentation
* Microsoft SQL Server Documentation
* JWT Documentation
* Tailwind CSS Documentation

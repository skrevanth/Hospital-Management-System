# Hospital Management System

A full-stack Hospital Management System developed using Spring Boot, React, and PostgreSQL. This project demonstrates hospital workflow management with role-based access for Admin, Doctor, and Patient.

## Project Overview

The application helps manage hospital operations such as patient registration, doctor management, appointment booking, medical records, prescriptions, and notifications.

**This project was developed for learning and academic knowledge presentation purposes. It is not deployed for real-time hospital operations.**

## Technologies Used

### Backend
- Java
- Spring Boot
- Spring Security
- JWT Authentication
- Spring Data JPA / Hibernate
- PostgreSQL
- Maven

### Frontend
- React
- Vite
- JavaScript
- HTML
- CSS
- Axios
- React Router
- Lucide React

## Main Features

### Admin
- Admin dashboard with statistics
- Manage doctors and patients
- View users
- Manage appointments

### Doctor
- Doctor dashboard
- Manage appointments
- View patient information
- Manage medical history and records
- Create prescriptions
- Manage availability

### Patient
- Patient registration and login
- View patient dashboard
- Search doctors
- Book appointments
- Cancel and reschedule appointments
- View medical records and history
- View prescriptions
- Receive notifications
- Manage profile

### Security
- JWT-based authentication
- Role-based authorization
- Password encryption using BCrypt
- Protected routes
- Resource ownership validation

## Project Structure

```text
Hospital-Management-System/
│
├── hospital-management/
│   ├── src/
│   ├── pom.xml
│   └── .env.example
│
├── Hospital-Management-frontend/
│   ├── src/
│   ├── public/
│   └── package.json
│
├── .gitignore
└── README.md
```

## Database Configuration

This project uses PostgreSQL.

Create a database named:

`hospital-management`

Configure the following environment variables before running the backend:

| Variable | Description |
|---|---|
| DB_URL | PostgreSQL database URL |
| DB_USERNAME | PostgreSQL username |
| DB_PASSWORD | PostgreSQL password |
| JWT_SECRET | Secret key used for JWT |

Refer to the backend `.env.example` file for the configuration format.

## How to Run the Backend

1. Open the `hospital-management` folder in Spring Tools.
2. Configure the required environment variables in your run configuration.
3. Make sure PostgreSQL is running and the database exists.
4. Run `HospitalManagementApplication.java`.
5. The backend runs at:

`http://localhost:8080`

## How to Run the Frontend

1. Open the `Hospital-Management-frontend` folder.
2. Open a terminal in that folder.
3. Install dependencies:

```bash
npm install
```

4. Start the development server:

```bash
npm run dev
```

5. Open the local URL displayed in the terminal.

## Authentication and Authorization

The application supports three roles:

- ADMIN
- DOCTOR
- PATIENT

JWT tokens are used to authenticate users and protect authorized resources.

## Future Enhancements

- Email-based notifications
- Online payment integration
- Appointment reminders
- Deployment to a cloud platform
- Enhanced reporting and analytics

## Author

Developed as a full-stack academic project to demonstrate Java backend development and React frontend development.
# Barber Booking App

A web application for managing barber shop appointments. Users can register, log in, browse available services and book appointments, while administrators can manage bookings.

Live demo: https://barberbookingappgnjenz.vercel.app/

## Technologies

| Area          | Technology                                      |
| ------------- | ---------------------------------------------- |
| Framework     | Angular 20                                     |
| UI Framework  | Ionic                                          |
| Language      | TypeScript                                     |
| Routing       | Angular Router                                 |
| Authentication| Firebase Authentication                       |
| Database      | Firebase Realtime Database                     |
| Communication | Firebase REST API                              |
| Styling       | CSS                                            |

## Features

### Customer
- User registration and login
- Browse available barber services and prices
- View available appointment dates and time slots
- Book appointments
- Edit and cancel existing appointments
- View personal bookings

### Administrator
- View and manage appointments
- Manage booking information
- Access administrative functionality

## Services & Pricing

| Service | Price |
|---|---:|
| Haircut | 1,200 RSD |
| Beard Trim | 800 RSD |
| Haircut + Beard | 1,800 RSD |

## Booking System

- Working hours: 10:00 – 19:00
- Appointment intervals: depends on service
- Appointment availability management
- Booking status tracking

## Authentication & Database

- Firebase Authentication for user registration and login.
- Token-based authentication using Firebase ID tokens.
- Firebase Realtime Database for storing user and appointment data.
- CRUD operations performed through Firebase REST API.

## Installation & Setup

1. Clone the repository:

   ```bash
   git clone https://github.com/gnjenz/barber_booking_app.git
   ```

2. Navigate to the project directory:

   ```bash
   cd <barber_booking_app>
   ```

3. Install dependencies:

   ```bash
   npm install
   ```

4. Configure Firebase credentials in the project configuration.

5. Start the development server:

   ```bash
   ionic serve
   ```

## Project Structure

The application is organized into Angular standalone pages and services, with Ionic components used for the user interface and Firebase services handling authentication and database communication.

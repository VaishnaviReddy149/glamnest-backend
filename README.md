# GlamNest — Backend API

> RESTful API powering the GlamNest beauty services platform.

A Node.js + Express backend with PostgreSQL database handling authentication, salon management, bookings and reviews for the GlamNest platform.

---

## Tech Stack

- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** PostgreSQL
- **Authentication:** JWT (JSON Web Tokens)
- **Password Hashing:** bcryptjs
- **Environment:** dotenv

---

## Features

- 🔐 JWT-based authentication (signup, login, protected routes)
- 👸 Role-based access (customer vs business owner)
- 🏪 Full salon CRUD with search and filters
- 📅 Booking management system
- ⭐ Reviews with automatic salon rating updates
- 🔒 Password encryption with bcryptjs

---

## API Endpoints

### Auth
| Method | Endpoint | Description | Auth |
|---|---|---|---|
| POST | `/api/auth/signup` | Create new account | No |
| POST | `/api/auth/login` | Login to account | No |
| GET | `/api/auth/me` | Get current user | Yes |

### Salons
| Method | Endpoint | Description | Auth |
|---|---|---|---|
| GET | `/api/salons` | Get all salons | No |
| GET | `/api/salons/:id` | Get single salon | No |
| POST | `/api/salons` | Create salon | Yes (business) |
| PUT | `/api/salons/:id` | Update salon | Yes (owner) |

### Bookings
| Method | Endpoint | Description | Auth |
|---|---|---|---|
| POST | `/api/bookings` | Create booking | Yes |
| GET | `/api/bookings/my` | Get my bookings | Yes |
| PUT | `/api/bookings/:id/status` | Update status | Yes |

### Reviews
| Method | Endpoint | Description | Auth |
|---|---|---|---|
| POST | `/api/reviews` | Create review | Yes |
| GET | `/api/reviews/:salon_id` | Get salon reviews | No |

---

## Database Schema
users
├── id (PK)
├── name
├── email (unique)
├── password (hashed)
├── role (customer/business)
└── created_at
salons
├── id (PK)
├── owner_id (FK → users)
├── name
├── description
├── address, city, phone, email
├── image_url
├── rating, total_reviews
├── is_verified
└── created_at
services
├── id (PK)
├── salon_id (FK → salons)
├── category_id (FK → categories)
├── name, description
├── price, duration_minutes
└── created_at
bookings
├── id (PK)
├── user_id (FK → users)
├── salon_id (FK → salons)
├── service_id (FK → services)
├── booking_date, booking_time
├── status (pending/confirmed/cancelled)
├── notes
└── created_at
reviews
├── id (PK)
├── user_id (FK → users)
├── salon_id (FK → salons)
├── rating (1-5)
├── comment
└── created_at

---

## Getting Started

### Prerequisites
- Node.js v18+
- PostgreSQL v16+

### Installation

```bash
# Clone the repository
git clone https://github.com/YOUR_USERNAME/glamnest-backend.git

# Go into the project
cd glamnest-backend

# Install dependencies
npm install
```

### Environment Setup

Create a `.env` file in the root:

```env
PORT=5000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=glamnest
DB_USER=postgres
DB_PASSWORD=your_password_here
JWT_SECRET=your_secret_key_here
JWT_EXPIRES_IN=7d
```

### Database Setup

```bash
# Login to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE glamnest;

# Connect to it
\c glamnest

# Run the schema (copy and paste the SQL from the schema section above)
```

### Start the Server

```bash
# Development (with auto-restart)
npm run dev

# Production
npm start
```

Server runs on [http://localhost:5000](http://localhost:5000)

---

## Project Structure
glamnest-backend/
├── server.js              # Entry point
├── .env                   # Environment variables (not in git)
├── .gitignore
└── src/
├── config/
│   └── db.js          # PostgreSQL connection
├── middleware/
│   └── auth.js        # JWT authentication middleware
└── routes/
├── auth.js        # Auth routes
├── salons.js      # Salon routes
├── bookings.js    # Booking routes
└── reviews.js     # Review routes

---

## Testing the API

Test the health check:
```bash
curl http://localhost:5000
```

Test signup:
```bash
curl -X POST http://localhost:5000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@test.com","password":"test1234","role":"customer"}'
```

---

## Upcoming Features

- [ ] Google OAuth integration
- [ ] Image upload with Cloudinary
- [ ] Email notifications with Nodemailer
- [ ] AI recommendation engine
- [ ] Salon search with PostGIS location
- [ ] Payment integration

---

## Author

**Vaishnavi**
Full Stack Developer & AI/ML Engineer
Building GlamNest 

---

## License

MIT License — free to use and modify.
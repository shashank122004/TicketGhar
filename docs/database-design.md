# Ticket Ghar - Database Design (MVP)

## Database Choice

* Database: PostgreSQL
* ORM: Prisma
* Cache: Redis
* ID Strategy: UUID
* Timestamps: created_at, updated_at

---

# Entities Overview

1. Users
2. Venues
3. Screens
4. Seats
5. Movies
6. Shows
7. Bookings
8. Booking Seats
9. Payments

---

# Users

Stores customers, organizers, and administrators.

### Fields

| Field         | Type      | Description                  |
| ------------- | --------- | ---------------------------- |
| id            | UUID      | Primary Key                  |
| email         | String    | Unique                       |
| password_hash | String    | Encrypted password           |
| google_id     | String    | O-AUTH                       |
| role          | String    | [user,admin,organizers]      |
| created_at    | Timestamp | Creation time                |
| updated_at    | Timestamp | Last update                  |

### Relationships
only users

---

# Venues

Represents a cinema or event location.

### Fields

| Field      | Type      | Description   |
| ---------- | --------- | ------------- |
| id         | UUID      | Primary Key   |
| owner_id   | UUID      | FK → users.id |
| name       | String    | Venue name    |
| address    | String    | Address       |
| city       | String    | City          |
| state      | String    | State         |
| created_at | Timestamp | Creation time |

### Relationships

* One venue belongs to one organizer.
* One venue contains multiple screens.

---

# Screens

Represents individual halls/screens inside a venue.

### Fields

| Field      | Type      | Description    |
| ---------- | --------- | -------------- |
| id         | UUID      | Primary Key    |
| venue_id   | UUID      | FK → venues.id |
| name       | String    | Screen name    |
| capacity   | Integer   | Total seats    |
| created_at | Timestamp | Creation time  |

### Relationships

* One screen belongs to one venue.
* One screen contains multiple seats.
* One screen hosts multiple shows.

---

# Seats

Represents seats inside a screen.

### Fields

| Field       | Type   | Description                  |
| ----------- | ------ | ---------------------------- |
| id          | UUID   | Primary Key                  |
| screen_id   | UUID   | FK → screens.id              |
| row_name    | String | A, B, C                      |
| seat_number | String | A1, A2, B1                   |
| seat_type   | Enum   | REGULAR / PREMIUM / RECLINER |

### Relationships

* One seat belongs to one screen.

---

# Movies

Stores movie information.

### Fields

| Field            | Type      | Description                |
| ---------------- | --------- | -------------------------- |
| id               | UUID      | Primary Key                |
| title            | String    | Movie title                |
| description      | Text      | Movie description          |
| duration_minutes | Integer   | Duration                   |
| language         | String    | Language                   |
| genre            | String    | Genre                      |
| poster_url       | String    | Poster URL                 |
| release_date     | Date      | Release date               |
| status           | Enum      | UPCOMING / RUNNING / ENDED |
| created_at       | Timestamp | Creation time              |

### Relationships

* One movie can have multiple shows.

---

# Shows

Represents a movie running at a specific time on a specific screen.

### Fields

| Field      | Type      | Description                    |
| ---------- | --------- | ------------------------------ |
| id         | UUID      | Primary Key                    |
| movie_id   | UUID      | FK → movies.id                 |
| screen_id  | UUID      | FK → screens.id                |
| start_time | Timestamp | Show start                     |
| end_time   | Timestamp | Show end                       |
| base_price | Decimal   | Ticket price                   |
| status     | Enum      | ACTIVE / CANCELLED / COMPLETED |
| created_at | Timestamp | Creation time                  |

### Relationships

* One show belongs to one movie.
* One show belongs to one screen.
* One show can have multiple bookings.

---

# Bookings

Stores booking information.

### Fields

| Field        | Type      | Description                              |
| ------------ | --------- | ---------------------------------------- |
| id           | UUID      | Primary Key                              |
| user_id      | UUID      | FK → users.id                            |
| show_id      | UUID      | FK → shows.id                            |
| total_amount | Decimal   | Total amount                             |
| status       | Enum      | PENDING / CONFIRMED / CANCELLED / FAILED |
| booked_at    | Timestamp | Booking time                             |

### Relationships

* One booking belongs to one user.
* One booking belongs to one show.
* One booking contains multiple seats.
* One booking has one payment.

---

# Booking Seats

Junction table between bookings and seats.

### Fields

| Field      | Type    | Description      |
| ---------- | ------- | ---------------- |
| id         | UUID    | Primary Key      |
| booking_id | UUID    | FK → bookings.id |
| seat_id    | UUID    | FK → seats.id    |
| price      | Decimal | Seat price       |

### Relationships

* One booking can contain multiple seats.
* One seat can appear in multiple bookings across different shows.

---

# Payments

Stores payment transactions.

### Fields

| Field          | Type      | Description                           |
| -------------- | --------- | ------------------------------------- |
| id             | UUID      | Primary Key                           |
| booking_id     | UUID      | FK → bookings.id                      |
| amount         | Decimal   | Amount paid                           |
| payment_method | String    | UPI / Card / Net Banking              |
| transaction_id | String    | Gateway transaction ID                |
| status         | Enum      | PENDING / SUCCESS / FAILED / REFUNDED |
| created_at     | Timestamp | Payment time                          |

### Relationships

* One payment belongs to one booking.

---

# Redis Design

Seat locking will not be stored in PostgreSQL.

### Example Key

seat_lock:showId:seatId

### Example Value

{
"userId": "123",
"expiresAt": "2026-06-05T12:05:00Z"
}

### TTL

300 Seconds (5 Minutes)

### Flow

AVAILABLE
↓
LOCKED
↓
PAYMENT SUCCESS
↓
BOOKED

OR

AVAILABLE
↓
LOCKED
↓
TIMEOUT
↓
AVAILABLE

---

# Entity Relationship Summary

User
├── Venues
└── Bookings

Venue
└── Screens

Screen
├── Seats
└── Shows

Movie
└── Shows

Show
└── Bookings

Booking
├── Booking Seats
└── Payment

Booking Seats
└── Seat

---

# Future Extensions

* Events (Concerts, Sports, Stand-up Comedy)
* Coupons & Discounts
* Reviews & Ratings
* Notifications
* QR Ticket Generation
* Refund Management
* Loyalty Points
* Recommendation System

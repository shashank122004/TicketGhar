import pool from "../utils/db.js"

// # Venues

// Represents a cinema or event location.

// ### Fields

// | Field      | Type      | Description   |
// | ---------- | --------- | ------------- |
// | id         | UUID      | Primary Key   |
// | owner_id   | UUID      | FK → users.id |
// | name       | String    | Venue name    |
// | address    | String    | Address       |
// | city       | String    | City          |
// | state      | String    | State         |
// | created_at | Timestamp | Creation time |

export const addVenue = async(req,res)=>{
    const { name, address, city, state} = req.body;
    const owner_id = req.admin.id;
    if(!name || !address || !city || !state){
        return res.status(400).json({
            message: "Missing required fields",
            status: "Failed",
            code: 400
        }); 
    }
    try{
        const insertQuery = `INSERT INTO venues (owner_id, name, address, city, state) VALUES ($1, $2, $3, $4, $5) RETURNING *`;
        const result = await pool.query(insertQuery, [owner_id, name, address, city, state]);
        res.status(201).json({
            message: "Venue added successfully",
            status: "OK",
            code: 201,
            venue: result.rows[0]
        });
    }catch(err){
        console.error("Error adding venue:", err);
        res.status(500).json({
            message: "Internal server error",
            status: "ERROR",
            code: 500
        });
    }
};

export const getAllVenues = async(req,res)=>{
    try{
        const selectQuery = `SELECT * FROM venues WHERE owner_id = $1`;
        const result = await pool.query(selectQuery, [req.admin.id]);
        res.status(200).json({
            message: "Venues retrieved successfully",
            status: "OK",
            code: 200,
            venues: result.rows
        });
    }catch(err){
        console.error("Error retrieving venues:", err);
        res.status(500).json({
            message: "Internal server error",
            status: "ERROR",
            code: 500
        });
    }
};

// # Screens

// Represents individual halls/screens inside a venue.

// ### Fields

// | Field      | Type      | Description    |
// | ---------- | --------- | -------------- |
// | id         | UUID      | Primary Key    |
// | venue_id   | UUID      | FK → venues.id |
// | name       | String    | Screen name    |
// | capacity   | Integer   | Total seats    |
// | created_at | Timestamp | Creation time  |

export const addScreen = async(req,res)=>{
    const {name , capacity} = req.body;
    if(!name || !capacity){
        return res.status(400).json({
            message: "Missing required fields",
            status: "Failed",
            code: 400
        });
    }
    const venue_id = req.params.venueId;
    try{
        const insertQuery = `INSERT INTO screens (venue_id, name, capacity) VALUES ($1, $2, $3) RETURNING *`;
        const result = await pool.query(insertQuery, [venue_id, name, capacity]);
        res.status(201).json({
            message: "Screen added successfully",
            status: "OK",
            code: 201,
            screen: result.rows[0]
        });
    }catch(err){
        console.error("Error adding screen:", err);
        res.status(500).json({
            message: "Internal server error",
            status: "ERROR",
            code: 500
        });
    }
};

export const getAllScreens = async(req,res)=>{
    const venue_id = req.params.venueId;
    try{
        const selectQuery = `SELECT * FROM screens WHERE venue_id = $1`;
        const result = await pool.query(selectQuery, [venue_id]);
        res.status(200).json({
            message: "Screens retrieved successfully",
            status: "OK",
            code: 200,
            screens: result.rows
        });
    }catch(err){
        console.error("Error retrieving screens:", err);
        res.status(500).json({
            message: "Internal server error",
            status: "ERROR",
            code: 500
        });
    }
};
// # Seats

// Represents seats inside a screen.

// ### Fields

// | Field       | Type   | Description                  |
// | ----------- | ------ | ---------------------------- |
// | id          | UUID   | Primary Key                  |
// | screen_id   | UUID   | FK → screens.id              |
// | row_name    | String | A, B, C                      |
// | seat_number | String | A1, A2, B1                   |
// | seat_type   | Enum   | REGULAR / PREMIUM / RECLINER |

// ### Relationships

// * One seat belongs to one screen.

export const addSeat = async(req,res)=>{
    const {row_name , seat_number, seat_type} = req.body;
    if(!row_name || !seat_number || !seat_type){
        return res.status(400).json({
            message: "Missing required fields",
            status: "Failed",
            code: 400
        });
    }
    const screen_id = req.params.screenId;
    try{
        const insertQuery = `INSERT INTO seats (screen_id, row_name, seat_number, seat_type) VALUES ($1, $2, $3, $4) RETURNING *`;
        const result = await pool.query(insertQuery, [screen_id, row_name, seat_number, seat_type]);
        res.status(201).json({
            message: "Seat added successfully",
            status: "OK",
            code: 201,
            seat: result.rows[0]
        });
    }catch(err){
        console.error("Error adding seat:", err);
        res.status(500).json({
            message: "Internal server error",
            status: "ERROR",
            code: 500
        });
    }
};

// # Movies

// Stores movie information.

// ### Fields

// | Field            | Type      | Description                |
// | ---------------- | --------- | -------------------------- |
// | id               | UUID      | Primary Key                |
// | title            | String    | Movie title                |
// | description      | Text      | Movie description          |
// | duration_minutes | Integer   | Duration                   |
// | language         | String    | Language                   |
// | genre            | String    | Genre                      |
// | poster_url       | String    | Poster URL                 |
// | release_date     | Date      | Release date               |
// | status           | Enum      | UPCOMING / RUNNING / ENDED |
// | created_at       | Timestamp | Creation time              |

// ### Relationships

// * One movie can have multiple shows.

export const addMovie = async(req,res)=>{
    const {title, description, duration_minutes, language, genre, poster_url, release_date, status} = req.body;
    if(!title || !description || !duration_minutes || !language || !genre || !poster_url || !release_date || !status){
        return res.status(400).json({
            message: "Missing required fields",
            status: "Failed",
            code: 400
        });
    }
    try{
        const insertQuery = `INSERT INTO movies (title, description, duration_minutes, language, genre, poster_url, release_date, status) VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`;
        const result = await pool.query(insertQuery, [title, description, duration_minutes, language, genre, poster_url, release_date, status]);
        res.status(201).json({
            message: "Movie added successfully",
            status: "OK",
            code: 201,
            movie: result.rows[0]
        });
    }catch(err){
        console.error("Error adding movie:", err);
        res.status(500).json({
            message: "Internal server error",
            status: "ERROR",
            code: 500
        });
    }       
};

export default {addVenue,addScreen,addSeat,getAllVenues,getAllScreens,addMovie};
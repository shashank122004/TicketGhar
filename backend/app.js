import dotenv from "dotenv";
import express from "express";
import pool from "./utils/db.js";
import  user_auth_routes  from "./routes/userAuth.routes.js";
import admin_auth_routes from "./routes/adminAuth.routes.js";
import adminFunctionRoutes from "./routes/adminFunction.routes.js";
const app = express();


app.use(express.json());
app.use("/api/v1/auth", user_auth_routes);
app.use("/api/v1/admin_auth", admin_auth_routes);
app.use("/api/v1/admin",adminFunctionRoutes);

app.get("/",(req,res)=>{
    res.json({
        message:"ticketGhar server running fine",
        status:"OK",
        code:200
    })
});

app.get("/serverHealth",(req,res)=>{
    const health = pool.query("SELECT 1", (err, result) => {
        if (err) {
            console.error("Database connection error:", err);
            res.status(500).json({
                message: "Database connection error",
                status: "ERROR",
                code: 500
            });
        } else {
            res.json({
                message: "Server is healthy",
                status: "OK",
                code: 200
            });
        }
    })
});


export default app;
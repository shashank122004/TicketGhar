import express from "express";
import pool from "./utils/db.js";
import client from "./utils/redis.js";
import dotenv from "dotenv";
import app from "./app.js"
dotenv.config();



app.use(express.json());


const start = async() =>{
    try{
        const PORT = process.env.PORT || 3000;
        app.listen(PORT, ()=>{
        console.log(`Server running on port ${PORT}`);
        });
        client.connect();
        console.log("connected to redis db");
        pool.connect();
        console.log("db connected");
    }catch(err){
        console.log("err");
    }
};

start();
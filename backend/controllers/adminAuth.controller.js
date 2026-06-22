import { generateKey } from "node:crypto";
import bcrypt from "bcrypt";
import pool from "../utils/db.js";
import sendOtpEmail from "../utils/brevoMailer.js"
import client from "../utils/redis.js"
import jwt from "jsonwebtoken";
import { OAuth2Client } from "google-auth-library";

const generateOTP = async() => {
  return String(Math.floor(100000 + Math.random() * 900000));
};

export const admin_signup = async (req,res)=>{
    try {
        const {email, password} = req.body;
        const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
        
        if (!passwordRegex.test(password)) {
            return res.status(400).json({
                message: "Password must be at least 8 characters long and include uppercase letters, lowercase letters, numbers, and special characters.",
                status: "ERROR",
                code: 400
            });
        }
        
        // Check if email already exists
        const emailCheck = await pool.query("SELECT * FROM users WHERE email = $1", [email]);
        if (emailCheck.rows.length > 0) {
            return res.status(400).json({
                message: "Email already exists",
                status: "ERROR",
                code: 400
            });
        }
        
        // Hash password
        const hashed_password = await bcrypt.hash(password, 10);
        
        // Generate OTP
        const generated_otp = await generateOTP();
        
        // Send OTP email
        const send_otp_email = await sendOtpEmail(email, generated_otp);
        if(!send_otp_email){
            return res.status(400).json({
                message:"Failed to send OTP, try again",
                status: "Failed",
                code: 400
            });
        }
        
        // Store user data and OTP in Redis with 10 minutes expiry
        const userData = { email, password: hashed_password };
        const otpData = { email, otp: generated_otp };
        
        await client.setEx(`user_${email}`, 600, JSON.stringify(userData));
        await client.setEx(`otp_${email}`, 600, JSON.stringify(otpData));
        
        res.status(200).json({
            message: `OTP sent successfully to ${email}`,
            status: "OK",
            code: 200
        });
    } catch(err) {
        console.error("Signup error:", err);
        res.status(500).json({
            message: "Internal server error",
            status: "ERROR",
            code: 500
        });
    }
};


export const admin_verifyOtp = async (req,res)=>{
    try {
        const {email, otp} = req.body;
        
        // Retrieve OTP data from Redis
        const storedOtpData = await client.get(`otp_${email}`);
        
        if (!storedOtpData) {
            return res.status(400).json({
                message: "OTP expired or not found. Please sign up again.",
                status: "Failed",
                code: 400
            });
        }
        
        const otpData = JSON.parse(storedOtpData);
        
        // Verify OTP
        if (otpData.otp !== otp) {
            return res.status(400).json({
                message: "Invalid OTP",
                status: "Failed",
                code: 400
            });
        }
        
        // OTP is valid, retrieve user data from Redis
        const storedUserData = await client.get(`user_${email}`);
        
        if (!storedUserData) {
            return res.status(400).json({
                message: "User data not found. Please sign up again.",
                status: "Failed",
                code: 400
            });
        }
        
        const userData = JSON.parse(storedUserData);
        
        // Insert user into database
        const insertUserQuery = "INSERT INTO users (email, password, role) VALUES ($1, $2, $3) RETURNING id, email";
        const result = await pool.query(insertUserQuery, [userData.email, userData.password, "admin"]);
        
        const adminId = result.rows[0].id;
        
        // Generate access token (15 minutes)
        const accessToken = jwt.sign({ id: adminId, email: userData.email, role: "admin" }, process.env.JWT_SECRET, { expiresIn: "15m" });
        
        // Generate refresh token (7 days)
        const refreshToken = jwt.sign({ id: adminId, email: userData.email, role: "admin" }, process.env.JWT_REFRESH_SECRET, { expiresIn: "7d" });
        
        // Store refresh token in Redis with 7 days expiry
        await client.setEx(`refresh_token_${adminId}`, 604800, refreshToken);
        
        // Delete OTP and user data from Redis
        await client.del(`otp_${email}`);
        await client.del(`user_${email}`);
        
        res.status(200).json({
            message: "Admin registered successfully",
            status: "OK",
            code: 200,
            accessToken,
            refreshToken
        });
    } catch(err) {
        console.error("OTP verification error:", err);
        res.status(500).json({
            message: "Internal server error",
            status: "ERROR",
            code: 500
        });
    }
};

export const admin_login = async (req,res)=>{
    const {email, password} = req.body;
    try {
        const userQuery = "SELECT * FROM users WHERE email = $1 AND role = $2";
        const result = await pool.query(userQuery, [email, "admin"]);
        
        if (result.rows.length === 0) {
            return res.status(400).json({
                message: "Invalid email or password",
                status: "Failed",
                code: 400
            });
        }
        
        const user = result.rows[0];
        
        const isPasswordValid = await bcrypt.compare(password, user.password);
        
        if (!isPasswordValid) {
            return res.status(400).json({
                message: "Invalid email or password",
                status: "Failed",
                code: 400
            });
        }
        
        // Generate access token (15 minutes)
        const accessToken = jwt.sign({ id: user.id, email: user.email, role: "admin" }, process.env.JWT_SECRET, { expiresIn: "15m" });
        
        // Generate refresh token (7 days)
        const refreshToken = jwt.sign({ id: user.id, email: user.email, role: "admin" }, process.env.JWT_REFRESH_SECRET, { expiresIn: "7d" });
        
        // Store refresh token in Redis with 7 days expiry
        await client.setEx(`refresh_token_${user.id}`, 604800, refreshToken);
        
        res.status(200).json({
            message: "Admin login successful",
            status: "OK",
            code: 200,
            accessToken,
            refreshToken
        });
    }catch(err) {
        console.error("Login error:", err);
        res.status(500).json({
            message: "Internal server error",
            status: "ERROR",
            code: 500
    });
    }
};

export const admin_forgotPassword = async (req,res)=>{
    const {email} = req.body;
    try {
        const userQuery = "SELECT * FROM users WHERE email = $1 AND role = $2";
        const result = await pool.query(userQuery, [email, "admin"]);
        
        if (result.rows.length === 0) {
            return res.status(400).json({
                message: "Email not found",
                status: "Failed",
                code: 400
            });
        }
        
        const generated_otp = await generateOTP();
        
        const send_otp_email = await sendOtpEmail(email, generated_otp);
        if(!send_otp_email){
            return res.status(400).json({
                message:"Failed to send OTP, try again",
                status: "Failed",
                code: 400
            });
        }
        
        // Store OTP in Redis with 10 minutes expiry
        const otpData = { email, otp: generated_otp };
        await client.setEx(`reset_otp_${email}`, 600, JSON.stringify(otpData));
        
        res.status(200).json({
            message: `OTP sent successfully to ${email}`,
            status: "OK",
            code: 200
        });
    }catch(err) {
        console.error("Forgot password error:", err);
        res.status(500).json({
            message: "Internal server error",
            status: "ERROR",
            code: 500
        });
    }
};

export const admin_resetPassword = async (req,res)=>{
    const {email, otp, newPassword} = req.body;
    try {
        const storedOtpData = await client.get(`reset_otp_${email}`);
        
        if (!storedOtpData) {
            return res.status(400).json({
                message: "OTP expired or not found. Please try again.",
                status: "Failed",
                code: 400
            });
        }
        
        const otpData = JSON.parse(storedOtpData);
        
        if (otpData.otp !== otp) {
            return res.status(400).json({
                message: "Invalid OTP",
                status: "Failed",
                code: 400
            });
        }
        
        const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
        
        if (!passwordRegex.test(newPassword)) {
            return res.status(400).json({
                message: "Password must be at least 8 characters long and include uppercase letters, lowercase letters, numbers, and special characters.",
                status: "ERROR",
                code: 400
            });
        }
        
        const hashed_password = await bcrypt.hash(newPassword, 10);
        
        const updatePasswordQuery = "UPDATE users SET password = $1 WHERE email = $2";
        await pool.query(updatePasswordQuery, [hashed_password, email]);
        
        await client.del(`reset_otp_${email}`);
        
        res.status(200).json({
            message: "Password reset successful",
            status: "OK",
            code: 200
        });
    }catch(err) {
        console.error("Reset password error:", err);
        res.status(500).json({
            message: "Internal server error",
            status: "ERROR",
            code: 500
        });
    }
};

export const admin_refreshToken = async(req,res)=>{
    try {
        const {refreshToken} = req.body;
        
        if (!refreshToken) {
            return res.status(400).json({
                message: "Refresh token is required",
                status: "Failed",
                code: 400
            });
        }
        
        // Verify refresh token
        const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
        
        // Check if refresh token exists in Redis
        const storedRefreshToken = await client.get(`refresh_token_${decoded.id}`);
        
        if (!storedRefreshToken || storedRefreshToken !== refreshToken) {
            return res.status(401).json({
                message: "Invalid or expired refresh token",
                status: "Failed",
                code: 401
            });
        }
        
        // Generate new access token
        const newAccessToken = jwt.sign({ id: decoded.id, email: decoded.email, role: decoded.role }, process.env.JWT_SECRET, { expiresIn: "15m" });
        
        res.status(200).json({
            message: "Access token refreshed successfully",
            status: "OK",
            code: 200,
            accessToken: newAccessToken
        });
    } catch(err) {
        console.error("Admin token refresh error:", err);
        res.status(401).json({
            message: "Invalid refresh token",
            status: "Failed",
            code: 401
        });
    }
};

export default { admin_login,admin_resetPassword,admin_forgotPassword,admin_signup,admin_verifyOtp,admin_refreshToken };
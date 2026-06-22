import { user_signup,user_resetPassword,user_forgotPassword,user_login,user_verifyOtp } from "../controllers/userAuth.controllers.js";
import otpRateLimit from "../middlewares/otp_ratelimit.js";
import  loginRateLimiter from "../middlewares/login_ratelimit.js";
import Router from "express";

const router = Router();

router.post('/user_signup',otpRateLimit, user_signup);
router.post('/user_verify-otp',user_verifyOtp);
router.post('/user_login',loginRateLimiter, user_login);
router.post('/user_forgot-password', otpRateLimit, user_forgotPassword);
router.post('/user_reset-password', user_resetPassword);

export default router;
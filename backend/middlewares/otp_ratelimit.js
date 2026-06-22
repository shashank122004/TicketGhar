import client from "../utils/redis.js";

export const otpRateLimit = async (req,res,next)=>{
    try{
        const {email}= req.body;
        const otpRequestCount = await client.get(`otp_request_count_${email}`);
        
        if(otpRequestCount && parseInt(otpRequestCount) >= 5){
            return res.status(429).json({
                message: "Too many OTP requests. Please try again after some time.",
                status: "ERROR",
                code: 429
            });
        }
        
        await client.incr(`otp_request_count_${email}`);
        await client.expire(`otp_request_count_${email}`, 900); // Reset count after 15 min
        
        next();
    } catch (error) {
        console.error("Error in OTP rate limit middleware:", error);
        return res.status(500).json({
            message: "Internal server error",
            status: "ERROR",
            code: 500
        });
    }
};

export default otpRateLimit;
import client from "../utils/redis.js";

export const loginRateLimiter = async (req,res,next)=>{
    try{
        const {email} = req.body;
        const login_attempt_counter = await client.get(`login_attempt_${email}`);

        if(login_attempt_counter && parseInt(login_attempt_counter) > 5){
            return res.status(429).json({
                message: "Too many login requests. Please try again after some time.",
                status: "ERROR",
                code: 429
            });
        }
        await client.incr(`login_attempt_${email}`);
        await client.expire(`login_attempt_${email}`, 600); // Reset count after 5 min

        next();
    }catch(error){
        console.error("Error in login rate limit middleware:", error);
        return res.status(500).json({
            message: "Internal server error",
            status: "ERROR",
            code: 500
        });
    }
};

export default loginRateLimiter;
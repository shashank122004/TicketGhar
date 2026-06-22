import jwt from "jsonwebtoken";

export const verify_admin_access = async(req,res,next)=>{
    const access_token = req.headers.authorization?.split(" ")[1];
    if(!access_token){
        return res.status(401).json({
            message: "Access token is missing",
            status: "Failed",
            code: 401
        });
    }
    try{
        const decoded = jwt.verify(access_token, process.env.JWT_SECRET);
        if(decoded.role !== "admin"){
            return res.status(403).json({
                message: "Access denied. Admins only.",
                status: "Failed",
                code: 403
            });
        }
        req.admin = decoded;
        next();
    }catch{
        return res.status(401).json({
            message: "Invalid or expired token",
            status: "Failed",
            code: 401
        });
    }
};


export default verify_admin_access;
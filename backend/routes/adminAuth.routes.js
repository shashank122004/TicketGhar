import { admin_forgotPassword, admin_login, admin_signup, admin_resetPassword, admin_verifyOtp} from "../controllers/adminAuth.controller.js";
import router from "express";

const adminAuthRouter = router.Router();

adminAuthRouter.post("/signup", admin_signup);
adminAuthRouter.post("/login", admin_login);
adminAuthRouter.post("/forgot-password", admin_forgotPassword);
adminAuthRouter.post("/reset-password", admin_resetPassword);
adminAuthRouter.post("/verify-otp", admin_verifyOtp);


export default adminAuthRouter;
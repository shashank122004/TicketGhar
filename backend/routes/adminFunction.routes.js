import router from "express";
import  verify_admin_access  from "../middlewares/verify_admin.js";
import {addVenue,addScreen,addSeat,getAllVenues,getAllScreens,addMovie} from "../controllers/adminFunction.controller.js";

const adminFunctionRoutes = router.Router();

adminFunctionRoutes.post("/addVenue",verify_admin_access,addVenue );
adminFunctionRoutes.get("/getAllVenues/:ownerId",verify_admin_access,getAllVenues );
adminFunctionRoutes.post("/addScreen/:venueId",verify_admin_access,addScreen );
adminFunctionRoutes.get("/getScreens/:venueId",verify_admin_access,getAllScreens );
adminFunctionRoutes.post("/addMovie",verify_admin_access,addMovie );
export default adminFunctionRoutes;
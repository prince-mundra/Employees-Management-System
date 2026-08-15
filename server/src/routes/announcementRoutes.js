import { Router } from "express";
import { cancelAnnouncement, createAnnouncement, getAnnouncements } from "../controllers/announcementController.js";
import { authorize, protect } from "../middleware/auth.js";

const router = Router();

router.use(protect, authorize("ADMIN"));
router.get("/", getAnnouncements);
router.post("/", createAnnouncement);
router.put("/:id/cancel", cancelAnnouncement);

export default router;

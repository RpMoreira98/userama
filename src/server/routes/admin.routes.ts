import { Router } from 'express';
import {
  getAdminStatus,
  loginAdmin,
  setupAdmin,
  uploadProductImage,
} from '../controllers/admin.controller.ts';
import { requireAdminAuth } from '../middleware/adminAuth.ts';
import { adminAuthRateLimit } from '../middleware/rateLimit.ts';

const adminRouter = Router();

adminRouter.get('/status', getAdminStatus);
adminRouter.post('/setup', adminAuthRateLimit, setupAdmin);
adminRouter.post('/login', adminAuthRateLimit, loginAdmin);
adminRouter.post('/upload', requireAdminAuth, uploadProductImage);

export default adminRouter;

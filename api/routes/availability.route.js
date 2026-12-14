import express from 'express';
import { verifyToken } from '../utils/verifyUser.js';
import {
  createAvailabilityRequest,
  getAllAvailabilityRequests,
  updateAvailabilityStatus,
  sendAiOperatorEmail,
} from '../controllers/availability.controller.js';

const router = express.Router();

// User creates availability request (works for logged-in users or guests)
router.post('/create', createAvailabilityRequest);

// Admin views & manages requests
router.get('/admin/all', verifyToken, getAllAvailabilityRequests);
router.patch('/admin/:id/status', verifyToken, updateAvailabilityStatus);

// Admin AI Email Operator endpoint
router.post('/admin/send-email', verifyToken, sendAiOperatorEmail);

export default router;
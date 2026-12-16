import AvailabilityRequest from '../models/availabilityRequest.model.js';
import { errorHandler } from '../utils/error.js';
import { sendEmail } from '../utils/sendEmail.js';

// 1. User submits an availability request before payment
export const createAvailabilityRequest = async (req, res, next) => {
  try {
    const {
      listingId,
      listingTitle,
      name,
      preferredContact,
      email,
      phone,
      message,
    } = req.body;

    if (!listingId || !listingTitle || !name || !preferredContact || !message) {
      return next(errorHandler(400, 'Please fill in all required fields.'));
    }

    if (preferredContact === 'email' && !email?.trim()) {
      return next(errorHandler(400, 'Please enter your email address.'));
    }

    if (preferredContact === 'phone' && !phone?.trim()) {
      return next(errorHandler(400, 'Please enter your phone number.'));
    }

    const newRequest = await AvailabilityRequest.create({
      listingId,
      listingTitle,
      userId: req.user?.id || null,
      name: name.trim(),
      preferredContact,
      email: email?.trim() || '',
      phone: phone?.trim() || '',
      message: message.trim(),
    });

    // Notify admin via Resend (HTTPS port 443) without blocking the request if email fails
    try {
      await sendEmail({
        to: 'Ugochukwumickel15@gmail.com',
        subject: `New Availability Request — ${newRequest.listingTitle}`,
        html: `
          <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden;">
            <div style="background-color: #102A43; padding: 20px 24px; color: #ffffff;">
              <h2 style="margin: 0; font-size: 20px;">MiEstate</h2>
              <p style="margin: 4px 0 0; font-size: 12px; color: #cbd5e1;">New Property Availability Request</p>
            </div>
            <div style="padding: 24px; color: #1e293b; line-height: 1.6; font-size: 14px;">
              <p><strong>Property:</strong> ${newRequest.listingTitle} (ID: ${newRequest.listingId})</p>
              <p><strong>Name:</strong> ${newRequest.name}</p>
              <p><strong>Preferred Contact:</strong> ${newRequest.preferredContact}</p>
              <p><strong>Email:</strong> ${newRequest.email || 'Not provided'}</p>
              <p><strong>Phone:</strong> ${newRequest.phone || 'Not provided'}</p>
              <p><strong>Message:</strong> ${newRequest.message}</p>
            </div>
          </div>
        `,
        text: `New Availability Request for ${newRequest.listingTitle}\nName: ${newRequest.name}\nContact via: ${newRequest.preferredContact}\nEmail: ${newRequest.email || 'N/A'}\nPhone: ${newRequest.phone || 'N/A'}\nMessage: ${newRequest.message}`,
      });
    } catch (emailErr) {
      console.error('Availability request notification email failed:', emailErr.message);
    }

    return res.status(201).json({
      success: true,
      message: 'Availability request sent to MiEstate!',
      request: newRequest,
    });
  } catch (error) {
    next(error);
  }
};

// 2. Admin fetches all availability requests
export const getAllAvailabilityRequests = async (req, res, next) => {
  try {
    if (!req.user?.isAdmin) {
      return next(errorHandler(403, 'Forbidden: Admin access required.'));
    }

    const requests = await AvailabilityRequest.find().sort({ createdAt: -1 });
    return res.status(200).json(requests);
  } catch (error) {
    next(error);
  }
};

// 3. Admin updates request status (Pending / Available / Unavailable)
export const updateAvailabilityStatus = async (req, res, next) => {
  try {
    if (!req.user?.isAdmin) {
      return next(errorHandler(403, 'Forbidden: Admin access required.'));
    }

    const { status } = req.body;
    const updated = await AvailabilityRequest.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    if (!updated) {
      return next(errorHandler(404, 'Availability request not found.'));
    }

    return res.status(200).json(updated);
  } catch (error) {
    next(error);
  }
};

// 4. AI Email Operator sends official feedback email from MiEstate
export const sendAiOperatorEmail = async (req, res, next) => {
  try {
    if (!req.user?.isAdmin) {
      return next(errorHandler(403, 'Forbidden: Admin access required.'));
    }

    const { recipientName, recipientEmail, subject, body, requestId, availabilityStatus } = req.body;

    if (!recipientName || !recipientEmail || !subject || !body) {
      return next(errorHandler(400, 'Name, recipient email, subject, and message body are required.'));
    }

    const htmlTemplate = `
      <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden;">
        <div style="background-color: #102A43; padding: 20px 24px; color: #ffffff;">
          <h2 style="margin: 0; font-size: 20px; letter-spacing: 0.5px;">MiEstate</h2>
          <p style="margin: 4px 0 0; font-size: 12px; color: #cbd5e1;">Official Property Availability Desk</p>
        </div>
        <div style="padding: 24px; color: #1e293b; line-height: 1.6; font-size: 15px; white-space: pre-line;">
          ${body}
        </div>
        <div style="background-color: #f8fafc; padding: 16px 24px; border-top: 1px solid #e2e8f0; font-size: 12px; color: #64748b;">
          Sent on behalf of <strong>MiEstate</strong> • Find a place to call home.
        </div>
      </div>
    `;

    // Sends over HTTPS (port 443) via Resend instead of blocked SMTP ports
    await sendEmail({
      to: recipientEmail.trim(),
      subject: subject.trim(),
      text: body,
      html: htmlTemplate,
    });

    // Mark the linked availability request as replied & update status if provided
    if (requestId) {
      const updateFields = { emailSent: true };
      if (availabilityStatus === 'Available' || availabilityStatus === 'Unavailable') {
        updateFields.status = availabilityStatus;
      }
      await AvailabilityRequest.findByIdAndUpdate(requestId, updateFields);
    }

    return res.status(200).json({
      success: true,
      message: `Official MiEstate email sent to ${recipientEmail}!`,
    });
  } catch (error) {
    next(error);
  }
};
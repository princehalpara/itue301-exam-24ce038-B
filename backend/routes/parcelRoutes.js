const express = require('express');
const Parcel = require('../models/Parcel');
const Hub = require('../models/Hub');
const Customer = require('../models/Customer');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateParcel = require('../middleware/validateParcel');
const parcelEvents = require('../events/parcelEvents');

const router = express.Router();
const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

// POST /api/v1/parcels - Customer only
router.post('/', authGuard, authorize('customer'), validateParcel, async (req, res, next) => {
  try {
    const { originHubId, destinationCity, weightKg, serviceType = 'standard' } = req.body;

    // (a) Verify origin hub exists and is operational
    const hub = await Hub.findById(originHubId);
    if (!hub || !hub.isOperational) {
      return res.status(400).json({
        success: false,
        message: 'Origin hub does not exist or is not operational',
      });
    }

    // (b) Compute charge on the server (ignore any charge sent by client)
    const weight = Number(weightKg);
    const baseCharge = 50 + 20 * weight;
    const charge = Math.round(serviceType === 'express' ? baseCharge * 1.5 : baseCharge);

    // (c) Generate unique trackingId
    const randomDigits = Math.floor(100 + Math.random() * 900);
    const trackingId = `SP${Date.now()}${randomDigits}`;

    // (d) Save parcel
    const parcel = await Parcel.create({
      trackingId,
      customerId: req.user.id,
      originHubId,
      destinationCity: destinationCity.trim(),
      weightKg: weight,
      serviceType,
      charge,
      status: 'booked',
    });

    // Emit parcel-booked event without waiting for the listener
    const customer = await Customer.findById(req.user.id).select('email').lean();
    parcelEvents.emit('parcel-booked', {
      trackingId: parcel.trackingId,
      destinationCity: parcel.destinationCity,
      customerEmail: customer ? customer.email : 'customer@swiftparcel.in',
    });

    res.status(201).json({
      success: true,
      parcel,
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/v1/parcels/my - Customer only
router.get('/my', authGuard, authorize('customer'), async (req, res, next) => {
  try {
    const parcels = await Parcel.find({ customerId: req.user.id })
      .sort({ createdAt: -1 })
      .populate('originHubId', 'name city');

    res.status(200).json({
      success: true,
      parcels,
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/v1/parcels - Agent only (for AgentPanel)
router.get('/', authGuard, authorize('agent'), async (req, res, next) => {
  try {
    const parcels = await Parcel.find()
      .sort({ createdAt: -1 })
      .populate('originHubId', 'name city')
      .populate('customerId', 'name email');

    res.status(200).json({
      success: true,
      parcels,
    });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/v1/parcels/:id/cancel - Owner only
router.patch('/:id/cancel', authGuard, async (req, res, next) => {
  try {
    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: 'Parcel not found',
      });
    }

    if (parcel.customerId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: you can only cancel your own parcels',
      });
    }

    if (parcel.status !== 'booked') {
      return res.status(400).json({
        success: false,
        message: 'Only booked parcels can be cancelled',
      });
    }

    parcel.status = 'cancelled';
    await parcel.save();
    await parcel.populate('originHubId', 'name city');

    res.status(200).json({
      success: true,
      parcel,
    });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/v1/parcels/:id/status - Agent only (forward one step at a time)
router.patch('/:id/status', authGuard, authorize('agent'), async (req, res, next) => {
  try {
    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: 'Parcel not found',
      });
    }

    const currentIndex = FLOW.indexOf(parcel.status);
    if (currentIndex === -1 || currentIndex === FLOW.length - 1) {
      return res.status(400).json({
        success: false,
        message: `Parcel with status '${parcel.status}' cannot be moved forward`,
      });
    }

    const requestedStatus = req.body && req.body.status;
    let nextStatus = FLOW[currentIndex + 1];

    if (requestedStatus !== undefined) {
      const newIndex = FLOW.indexOf(requestedStatus);
      if (newIndex !== currentIndex + 1) {
        return res.status(400).json({
          success: false,
          message: `Invalid status transition from '${parcel.status}' to '${requestedStatus}'. Expected '${nextStatus}'.`,
        });
      }
      nextStatus = requestedStatus;
    }

    parcel.status = nextStatus;
    await parcel.save();
    await parcel.populate('originHubId', 'name city');
    await parcel.populate('customerId', 'name email');

    res.status(200).json({
      success: true,
      parcel,
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;

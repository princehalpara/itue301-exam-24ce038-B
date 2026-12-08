const validateParcel = (req, res, next) => {
  const { originHubId, destinationCity, weightKg, serviceType } = req.body;
  const errors = [];

  if (!originHubId || typeof originHubId !== 'string' || originHubId.trim() === '') {
    errors.push('originHubId is required');
  }

  if (!destinationCity || typeof destinationCity !== 'string' || destinationCity.trim() === '') {
    errors.push('destinationCity must be a non-empty string');
  }

  const parsedWeight = Number(weightKg);
  if (weightKg === undefined || weightKg === null || weightKg === '' || Number.isNaN(parsedWeight)) {
    errors.push('weightKg must be a valid number');
  } else if (parsedWeight < 0.1 || parsedWeight > 30) {
    errors.push('weightKg must be between 0.1 and 30');
  }

  const allowedServiceTypes = ['standard', 'express'];
  if (serviceType !== undefined && !allowedServiceTypes.includes(serviceType)) {
    errors.push('serviceType must be either standard or express');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: errors.join(', '),
      errors,
    });
  }

  next();
};

module.exports = validateParcel;

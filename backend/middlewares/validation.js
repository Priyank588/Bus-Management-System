const Joi = require('joi');

// Validate registration
const validateRegistration = (req, res, next) => {
  const schema = Joi.object({
    name: Joi.string().min(2).required(),
    email: Joi.string().email().required(),
    password: Joi.string().min(6).required(),
    role: Joi.string().valid('admin', 'student', 'driver'),
    phone: Joi.string(),
    rollNumber: Joi.string()
  });

  const { error } = schema.validate(req.body);
  if (error) {
    return res.status(400).json({ message: error.details[0].message });
  }
  next();
};

// Validate bus data
const validateBus = (req, res, next) => {
  const schema = Joi.object({
    busNumber: Joi.string().required(),
    busName: Joi.string().required(),
    totalSeats: Joi.number().min(1).required(),
    assignedDriver: Joi.string(),
    assignedRoute: Joi.string()
  });

  const { error } = schema.validate(req.body);
  if (error) {
    return res.status(400).json({ message: error.details[0].message });
  }
  next();
};

// Validate driver data
const validateDriver = (req, res, next) => {
  const schema = Joi.object({
    name: Joi.string().required(),
    phone: Joi.string().required(),
    licenseNumber: Joi.string().required(),
    email: Joi.string().email()
  });

  const { error } = schema.validate(req.body);
  if (error) {
    return res.status(400).json({ message: error.details[0].message });
  }
  next();
};

module.exports = {
  validateRegistration,
  validateBus,
  validateDriver
};
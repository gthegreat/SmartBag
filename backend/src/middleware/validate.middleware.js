import { ApiError } from '../utils/ApiError.js'; // Ensure this path matches your ApiError utility location

// Simple regex to validate email format
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Generic validation middleware factory to validate request body
 * @param {Object} rules - An object defining validation rules for each field
 * @returns {Function} Express middleware function
 */
export const validateBody = (rules) => {
  return (req, res, next) => {
    const errors = [];

    // Iterate over the provided validation rules
    for (const [field, rule] of Object.entries(rules)) {
      const value = req.body[field];

      // Check if the field is required but missing or empty
      if (rule.required && (value === undefined || value === null || value === '')) {
        errors.push(`${field} is required`);
        continue; // Skip further validations for this field if it's missing
      }

      // If a value is provided, perform additional rule checks
      if (value !== undefined && value !== null && value !== '') {
        // Validate 'email' type format using regex
        if (rule.type === 'email' && !emailRegex.test(value)) {
          errors.push(`${field} must be a valid email`);
        }

        // Validate 'minLength' constraint for strings
        if (rule.minLength && typeof value === 'string' && value.length < rule.minLength) {
          errors.push(`${field} must be at least ${rule.minLength} characters long`);
        }
      }
    }

    // If any validation errors were collected, throw an ApiError with the details
    if (errors.length > 0) {
      throw new ApiError(400, 'Validation failed', errors);
    }

    // If all rules pass, proceed to the next middleware or controller
    next();
  };
};

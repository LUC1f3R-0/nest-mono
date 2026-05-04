import Joi from 'joi';

const validationSchema = Joi.object({
  PORT: Joi.number().port().default(3000),
  X_API_KEY: Joi.string().trim().required(),
  CORS_ORIGINS: Joi.string().allow('').default(''),

  DB_HOST: Joi.string().trim().required(),
  DB_PORT: Joi.number().port().default(5432),
  DB_USERNAME: Joi.string().trim().required(),
  DB_PASSWORD: Joi.string().allow('').required(),
  DB_NAME: Joi.string().trim().required(),
  DB_SSL: Joi.boolean().truthy('true').falsy('false').default(false),
  DB_LOGGING: Joi.boolean().truthy('true').falsy('false').default(false),

  SMTP_HOST: Joi.string().trim().required(),
  SMTP_PORT: Joi.number().port().default(587),
  SMTP_USER: Joi.string().trim().required(),
  SMTP_PASS: Joi.string().allow('').required(),
  SMTP_FROM: Joi.string().email().required(),
  SMTP_SECURE: Joi.boolean().truthy('true').falsy('false').default(false),
});

export default validationSchema;

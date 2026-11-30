import { registerAs } from '@nestjs/config';

export default registerAs('fiat', () => ({
  stripe: {
    secretKey: process.env.STRIPE_SECRET_KEY || '',
    webhookSecret: process.env.STRIPE_WEBHOOK_SECRET || '',
  },
  ramp: {
    apiKey: process.env.RAMP_API_KEY || '',
  },
  moonpay: {
    apiKey: process.env.MOONPAY_API_KEY || '',
  },
}));
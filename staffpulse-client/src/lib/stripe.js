import { loadStripe } from "@stripe/stripe-js";

const key = import.meta.env.VITE_STRIPE_PK;
/** Loaded once; null when the publishable key isn't configured. */
export const stripePromise = key ? loadStripe(key) : null;

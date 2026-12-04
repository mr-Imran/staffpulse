import { useState } from "react";
import { CardElement, Elements, useElements, useStripe } from "@stripe/react-stripe-js";
import { Lock } from "lucide-react";
import Modal from "../ui/Modal";
import Spinner from "../ui/Spinner";
import { stripePromise } from "../../lib/stripe";
import { secureApi } from "../../lib/api";
import { money, monthName } from "../../lib/format";
import { getErrorMessage } from "../../lib/errors";

const CARD_STYLE = {
  style: {
    base: { fontSize: "15px", color: "#0b1b2b", fontFamily: "Manrope, system-ui, sans-serif", "::placeholder": { color: "#9aaec2" } },
    invalid: { color: "#ea580c" },
  },
  hidePostalCode: true,
};

function CheckoutForm({ record, onPaid, onClose }) {
  const stripe = useStripe();
  const elements = useElements();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!stripe || !elements) return;
    setBusy(true);
    setError("");
    try {
      // 1. Server creates the payment for the stored salary amount.
      const { data } = await secureApi.post(`/payroll/${record._id}/payment-intent`);
      // 2. The card is charged in the browser; card details never reach our server.
      const { error: stripeError, paymentIntent } = await stripe.confirmCardPayment(data.clientSecret, {
        payment_method: { card: elements.getElement(CardElement), billing_details: { name: record.employeeName } },
      });
      if (stripeError) throw new Error(stripeError.message);
      // 3. Server checks the payment with Stripe and marks the salary paid.
      const { data: paid } = await secureApi.patch(`/payroll/${record._id}/pay`, { paymentIntentId: paymentIntent.id });
      onPaid(record, paid);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="rounded-2xl bg-canvas p-4 text-sm">
        <div className="flex justify-between"><span className="text-ink-500">Employee</span><span className="font-semibold">{record.employeeName}</span></div>
        <div className="mt-1.5 flex justify-between"><span className="text-ink-500">Period</span><span className="font-semibold">{monthName(record.month)} {record.year}</span></div>
        <div className="mt-3 flex justify-between border-t border-ink-100 pt-3"><span className="font-semibold text-ink-700">Amount</span><span className="text-lg font-extrabold">{money(record.amount)}</span></div>
      </div>
      <div>
        <label className="label">Card details</label>
        <div className="rounded-xl border border-ink-200 bg-white px-3.5 py-3 focus-within:border-pulse-500 focus-within:ring-4 focus-within:ring-pulse-100">
          <CardElement options={CARD_STYLE} />
        </div>
        <p className="mt-1.5 text-xs text-ink-500">Test mode: use card 4242 4242 4242 4242, any future date and any CVC.</p>
        {error && <p className="field-error">{error}</p>}
      </div>
      <div className="flex justify-end gap-2">
        <button type="button" onClick={onClose} disabled={busy} className="btn-outline">Cancel</button>
        <button type="submit" disabled={!stripe || busy} className="btn-primary">
          {busy ? <Spinner className="size-4 !text-white" /> : <Lock className="size-4" />} Pay {money(record.amount)}
        </button>
      </div>
    </form>
  );
}

export default function PaySalaryModal({ record, onClose, onPaid }) {
  return (
    <Modal open={!!record} onClose={onClose} title="Pay salary" description="Payments are processed securely by Stripe.">
      {!stripePromise ? (
        <p className="rounded-xl bg-ember-400/10 p-4 text-sm text-ember-600">Payments aren't configured. Set VITE_STRIPE_PK in the client's environment.</p>
      ) : (
        record && (
          <Elements stripe={stripePromise}>
            <CheckoutForm record={record} onPaid={onPaid} onClose={onClose} />
          </Elements>
        )
      )}
    </Modal>
  );
}

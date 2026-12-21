import {
  CommerceErrorCode,
  commerceError,
  type SubmitRequest,
  type SubmitSuccess,
  type CommerceError,
} from "./contracts";

/** Public website order creation is retired. Admin records agreed sales separately. */
export async function submitOrder(
  input: SubmitRequest,
): Promise<SubmitSuccess | CommerceError> {
  void input;
  return commerceError(
    CommerceErrorCode.ORDER_RETIRED,
    "Website orders are retired. Customers agree on WhatsApp; only the admin records a sale.",
  );
}

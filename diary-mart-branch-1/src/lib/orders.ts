import type { Database } from "@/integrations/supabase/types";

export type OrderStatus = Database["public"]["Enums"]["order_status"];
export type MessageStatus = Database["public"]["Enums"]["message_status"];

export const orderStatusLabel: Record<OrderStatus, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  out_for_delivery: "Out for delivery",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export const orderStatuses = Object.keys(orderStatusLabel) as OrderStatus[];

export const messageStatusLabel: Record<MessageStatus, string> = {
  new: "New",
  in_progress: "In progress",
  resolved: "Resolved",
};

export const messageStatuses = Object.keys(messageStatusLabel) as MessageStatus[];

/** How an order is paid, as shown to customers and admins. */
export function paymentLabel(method: string, status: string): string {
  const how = method === "online" ? "Paid online" : "Cash on delivery";
  if (method === "online") return status === "paid" ? how : "Online payment · not paid yet";
  return status === "paid" ? `${how} · paid` : `${how} · not paid yet`;
}

/** Internal paths only, so a sign-in link can never send someone to another site. */
export function safeReturnPath(value: unknown): string | undefined {
  return typeof value === "string" && value.startsWith("/") && !value.startsWith("//")
    ? value
    : undefined;
}

'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Check,
  MapPin,
  Package,
  Printer,
  RotateCcw,
  Truck,
  X,
} from 'lucide-react';
import { formatCurrency, formatDate } from '@/lib/utils';
import { cancelOwnOrderAction } from '@/actions/order-actions';
import { useStore } from './store-provider';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';

const TRACKER_STEPS = ['PLACED', 'CONFIRMED', 'SHIPPED', 'DELIVERED'] as const;

// Customers may cancel only while the order is still PENDING; once it is
// confirmed the order can no longer be cancelled online.
const CANCELLABLE_STATUSES = ['PENDING'];

// Confirmed but not yet shipped: instead of a Cancel button the customer
// sees a note that the order can no longer be cancelled online.
const CONFIRMED_NOT_SHIPPED_STATUSES = [
  'CONFIRMED',
  'PROCESSING',
  'READY_FOR_SHIPMENT',
];

const COURIER_LABELS: Record<string, string> = {
  INTERNAL_DELIVERY: 'Internal Rider',
  STEADFAST: 'Steadfast Courier',
  PATHAO: 'Pathao Courier',
  REDX: 'RedX Logistics',
};

const SHIPMENT_LABELS: Record<string, string> = {
  IN_TRANSIT: 'In Transit',
  READY_FOR_PICKUP: 'Ready for Pickup',
  DELIVERED: 'Delivered',
  RETURNED: 'Returned',
};

function prettyStatus(status: string): string {
  return status.replaceAll('_', ' ');
}

// Which tracker step the order has reached. -1 = terminal (cancelled /
// returned / refunded): no forward progress to show.
function currentStepIndex(status: string): number {
  switch (status) {
    case 'PENDING':
      return 0;
    case 'CONFIRMED':
    case 'PROCESSING':
    case 'READY_FOR_SHIPMENT':
      return 1;
    case 'SHIPPED':
      return 2;
    case 'DELIVERED':
      return 3;
    default:
      return -1;
  }
}

type PendingConfirm = {
  title: string;
  message: string;
  confirmLabel?: string;
  destructive?: boolean;
  onConfirm: () => Promise<void>;
};

export type CustomerOrderDetail = {
  id: string;
  orderNumber: string;
  status: string;
  paymentMethod: string;
  paymentStatus: string;
  subtotal: number;
  discountAmount: number;
  shippingCharge: number;
  grandTotal: number;
  couponCode: string | null;
  customerName: string;
  customerPhone: string;
  customerEmail: string | null;
  shippingAddressLine: string;
  shippingArea: string | null;
  shippingCity: string;
  shippingPostalCode: string | null;
  shippingZone: string;
  customerNotes: string | null;
  createdAt: string;
  cancelledAt: string | null;
  deliveredAt: string | null;
  trackingNumber: string | null;
  courierProvider: string;
  shipmentStatus: string | null;
  items: Array<{
    id: string;
    productId: string;
    variantId: string | null;
    productName: string;
    variantName: string | null;
    sku: string;
    imageUrl: string | null;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
    productSlug: string | null;
    currentPrice: number;
    currentStock: number;
    isAvailable: boolean;
  }>;
  statusHistory: Array<{
    id: string;
    status: string;
    previousStatus: string | null;
    note: string | null;
    changedByName: string | null;
    createdAt: string;
  }>;
};

export function CustomerOrderDetailClient({
  order,
}: {
  order: CustomerOrderDetail;
}) {
  const router = useRouter();
  const { addToCart, showToast } = useStore();
  const [confirm, setConfirm] = useState<PendingConfirm | null>(null);
  const [confirmLoading, setConfirmLoading] = useState(false);

  const currentStep = currentStepIndex(order.status);
  const isTerminal = currentStep === -1;
  const canCancel = CANCELLABLE_STATUSES.includes(order.status);
  const showConfirmedNote = CONFIRMED_NOT_SHIPPED_STATUSES.includes(
    order.status
  );

  // The placement itself has no status-history row (history is written on
  // status changes), so the timeline starts with a synthesized entry.
  const history = [
    ...order.statusHistory,
    {
      id: 'placed',
      status: 'PENDING',
      previousStatus: null,
      note: 'Order placed',
      changedByName: order.customerName,
      createdAt: order.createdAt,
    },
  ];

  const runConfirmed = async () => {
    if (!confirm) return;
    setConfirmLoading(true);
    try {
      await confirm.onConfirm();
    } finally {
      setConfirmLoading(false);
      setConfirm(null);
    }
  };

  const handleCancel = async () => {
    const res = await cancelOwnOrderAction(order.id);
    if (!res.ok) {
      showToast('Cancellation Failed', res.error ?? 'Could not cancel this order.', 'error');
      return;
    }
    showToast('Order Cancelled', 'Your order has been cancelled.', 'info');
    router.refresh();
  };

  const handleReorder = () => {
    const available = order.items.filter(
      (item) => item.isAvailable && item.productSlug
    );
    if (available.length === 0) {
      showToast(
        'Nothing to Reorder',
        'These items are no longer available.',
        'info'
      );
      return;
    }
    available.forEach((item) => {
      addToCart({
        productId: item.productId,
        variantId: item.variantId,
        title: item.productName,
        variantTitle: item.variantName ?? 'Standard',
        sku: item.sku,
        slug: item.productSlug as string,
        price: item.currentPrice,
        regularPrice: item.currentPrice,
        imageUrl: item.imageUrl ?? '',
        quantity: Math.min(item.quantity, item.currentStock),
        maxStock: item.currentStock,
      });
    });
    const skipped = order.items.length - available.length;
    if (skipped > 0) {
      showToast(
        'Added to Cart',
        `${available.length} item(s) added — ${skipped} no longer available.`,
        'info'
      );
    }
    router.push('/cart');
  };

  const terminalMessage =
    order.status === 'CANCELLED'
      ? `This order was cancelled${order.cancelledAt ? ` on ${formatDate(order.cancelledAt)}` : ''}.`
      : order.status === 'RETURNED'
        ? 'This order was returned.'
        : order.status === 'REFUNDED'
          ? 'This order was refunded.'
          : null;

  return (
    <div className="space-y-6">
      <Link
        href="/account"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal hover:text-navy"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to Order History</span>
      </Link>

      {/* Order header */}
      <div className="rounded-2xl border border-beige-shade bg-white p-6 shadow-luxury">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs text-ink-soft">Order ID</p>
            <p className="font-mono text-base font-bold text-navy">
              {order.orderNumber}
            </p>
            <p className="text-xs text-ink-soft mt-1">
              Placed on {formatDate(order.createdAt, true)}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex rounded-full bg-sky px-3 py-1 text-xs font-semibold text-navy">
              {prettyStatus(order.status)}
            </span>
            <span className="text-xs font-semibold text-teal">
              {order.paymentMethod} ({order.paymentStatus})
            </span>
          </div>
        </div>
      </div>

      {/* Fulfillment & Status History */}
      <div className="rounded-2xl border border-beige-shade bg-white p-6 shadow-luxury space-y-6">
        <h2 className="font-serif text-xl sm:text-2xl font-semibold text-navy">
          Fulfillment &amp; Status History
        </h2>

        {/* Items */}
        <div className="divide-y divide-beige-shade">
          {order.items.map((item) => (
            <div key={item.id} className="flex items-center gap-4 py-3 first:pt-0 last:pb-0">
              {item.imageUrl ? (
                <img
                  src={item.imageUrl}
                  alt={item.productName}
                  className="h-16 w-16 shrink-0 rounded-xl border border-beige-shade object-cover"
                />
              ) : (
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border border-beige-shade bg-beige">
                  <Package className="h-6 w-6 text-teal" />
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-navy truncate">
                  {item.productName}
                </p>
                {item.variantName && (
                  <p className="text-xs text-ink-soft">({item.variantName})</p>
                )}
                <p className="text-xs text-ink-soft mt-0.5">
                  Qty: {item.quantity} • {formatCurrency(item.unitPrice)}
                </p>
              </div>
              <span className="shrink-0 text-sm font-semibold text-navy">
                {formatCurrency(item.totalPrice)}
              </span>
            </div>
          ))}
        </div>

        {/* Tracking */}
        {order.trackingNumber && (
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-beige-shade bg-beige px-3 py-1.5 font-semibold text-navy">
              <Truck className="h-3.5 w-3.5 text-teal" />
              Tracking: {order.trackingNumber}
            </span>
            <span className="inline-flex rounded-full border border-beige-shade bg-beige px-3 py-1.5 font-medium text-navy">
              {COURIER_LABELS[order.courierProvider] ?? order.courierProvider}
              {order.shipmentStatus
                ? ` • ${SHIPMENT_LABELS[order.shipmentStatus] ?? prettyStatus(order.shipmentStatus)}`
                : ''}
            </span>
          </div>
        )}

        {/* Terminal banner (cancelled / returned / refunded) */}
        {isTerminal && terminalMessage && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
            {terminalMessage}
          </div>
        )}

        {/* Progress tracker */}
        <div className="flex items-start pt-1">
          {TRACKER_STEPS.map((step, idx) => {
            const done = currentStep >= 0 && idx < currentStep;
            const isCurrent = idx === currentStep;
            return (
              <React.Fragment key={step}>
                <div className="flex w-20 shrink-0 flex-col items-center gap-2 sm:w-28">
                  <span
                    className={`flex h-10 w-10 items-center justify-center rounded-full sm:h-11 sm:w-11 ${
                      done || isCurrent
                        ? 'bg-teal text-white'
                        : 'bg-beige-shade text-ink-soft'
                    }`}
                  >
                    {(done || isCurrent) && <Check className="h-5 w-5" />}
                  </span>
                  <span
                    className={`text-center text-[10px] font-bold tracking-wide sm:text-xs ${
                      done || isCurrent ? 'text-teal' : 'text-ink-soft'
                    }`}
                  >
                    {step}
                  </span>
                  {isCurrent && (
                    <span className="rounded-full border border-teal bg-sky px-2 py-0.5 text-[10px] font-semibold text-navy">
                      Current Step
                    </span>
                  )}
                </div>
                {idx < TRACKER_STEPS.length - 1 && (
                  <div
                    className={`mt-5 h-0.5 flex-1 ${
                      currentStep >= 0 && idx < currentStep
                        ? 'bg-teal'
                        : 'bg-beige-shade'
                    }`}
                  />
                )}
              </React.Fragment>
            );
          })}
        </div>

        {/* Status history timeline */}
        <div>
          <h3 className="font-serif text-lg font-semibold text-navy mb-3">
            Status History
          </h3>
          <div className="space-y-4">
            {history.map((entry) => (
              <div key={entry.id} className="flex gap-3">
                <div className="flex flex-col items-center">
                  <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-teal" />
                  <span className="w-px flex-1 bg-beige-shade" />
                </div>
                <div className="min-w-0 pb-1">
                  <p className="text-sm font-bold text-navy">
                    {entry.previousStatus
                      ? `${prettyStatus(entry.previousStatus)} → ${prettyStatus(entry.status)}`
                      : prettyStatus(entry.status)}
                  </p>
                  <p className="text-xs text-ink-soft mt-0.5">
                    {formatDate(entry.createdAt, true)}
                    {entry.changedByName ? ` • by ${entry.changedByName}` : ''}
                  </p>
                  {entry.note && (
                    <p className="text-xs text-ink-soft mt-0.5">{entry.note}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap gap-2 border-t border-beige-shade pt-5">
          <Link
            href={`/track-order?q=${order.orderNumber}`}
            className="inline-flex items-center gap-1.5 rounded-xl border border-beige-shade bg-beige px-4 py-2.5 text-xs font-semibold text-navy hover:border-teal"
          >
            <Truck className="h-4 w-4 text-teal" />
            <span>Track</span>
          </Link>
          {canCancel && (
            <button
              type="button"
              onClick={() =>
                setConfirm({
                  title: 'Cancel Order',
                  message: `Cancel order ${order.orderNumber}? The items will return to stock. This cannot be undone.`,
                  confirmLabel: 'Cancel Order',
                  destructive: true,
                  onConfirm: handleCancel,
                })
              }
              className="inline-flex items-center gap-1.5 rounded-xl border border-beige-shade bg-beige px-4 py-2.5 text-xs font-semibold text-navy hover:border-rose-400 hover:text-rose-600"
            >
              <X className="h-4 w-4" />
              <span>Cancel</span>
            </button>
          )}
          {showConfirmedNote && (
            <p className="inline-flex items-center rounded-xl border border-beige-shade bg-beige px-4 py-2.5 text-xs text-ink-soft">
              This order has been confirmed and can no longer be cancelled
              online. Please contact us if you need help.
            </p>
          )}
          <button
            type="button"
            onClick={handleReorder}
            className="inline-flex items-center gap-1.5 rounded-xl border border-beige-shade bg-beige px-4 py-2.5 text-xs font-semibold text-navy hover:border-teal"
          >
            <RotateCcw className="h-4 w-4 text-teal" />
            <span>Reorder</span>
          </button>
          <Link
            href={`/account/orders/${order.id}/print?format=a4`}
            className="inline-flex items-center gap-1.5 rounded-xl bg-teal px-4 py-2.5 text-xs font-semibold text-white hover:bg-teal-hover"
          >
            <Printer className="h-4 w-4" />
            <span>Invoice / Memo</span>
          </Link>
        </div>
      </div>

      {/* Totals & delivery */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-beige-shade bg-white p-6 shadow-luxury space-y-2 text-xs">
          <h3 className="font-serif text-lg font-semibold text-navy mb-2">
            Delivery Address
          </h3>
          <p className="flex items-start gap-2 text-navy">
            <MapPin className="h-4 w-4 shrink-0 text-teal" />
            <span>
              {order.customerName} • {order.customerPhone}
              <br />
              {order.shippingAddressLine}
              {order.shippingArea ? `, ${order.shippingArea}` : ''},{' '}
              {order.shippingCity}
              {order.shippingPostalCode ? ` ${order.shippingPostalCode}` : ''}{' '}
              ({order.shippingZone})
            </span>
          </p>
          {order.customerNotes && (
            <p className="text-ink-soft pt-1">
              Customer note: {order.customerNotes}
            </p>
          )}
        </div>
        <div className="rounded-2xl border border-beige-shade bg-white p-6 shadow-luxury space-y-2 text-xs">
          <h3 className="font-serif text-lg font-semibold text-navy mb-2">
            Payment Summary
          </h3>
          <div className="flex justify-between text-navy">
            <span>Subtotal</span>
            <span className="font-semibold">{formatCurrency(order.subtotal)}</span>
          </div>
          {order.discountAmount > 0 && (
            <div className="flex justify-between text-navy">
              <span>Discount{order.couponCode ? ` (${order.couponCode})` : ''}</span>
              <span className="font-semibold">
                − {formatCurrency(order.discountAmount)}
              </span>
            </div>
          )}
          <div className="flex justify-between text-navy">
            <span>Delivery Charge</span>
            <span className="font-semibold">{formatCurrency(order.shippingCharge)}</span>
          </div>
          <div className="flex justify-between border-t border-beige-shade pt-2 text-sm font-bold text-navy">
            <span>Grand Total</span>
            <span>{formatCurrency(order.grandTotal)}</span>
          </div>
          <p className="text-ink-soft pt-1">
            {order.paymentMethod} • {order.paymentStatus}
          </p>
        </div>
      </div>

      <ConfirmDialog
        open={confirm !== null}
        title={confirm?.title ?? ''}
        message={confirm?.message ?? ''}
        confirmLabel={confirm?.confirmLabel}
        destructive={confirm?.destructive}
        loading={confirmLoading}
        onConfirm={runConfirmed}
        onCancel={() => setConfirm(null)}
      />
    </div>
  );
}

import React from 'react';
import { notFound, redirect } from 'next/navigation';
import { prisma, ensureDatabaseReady } from '@/lib/db/prisma';
import { getCurrentUser } from '@/lib/auth/session';
import { CustomerOrderDetailClient } from '@/components/storefront/customer-order-detail-client';

export const dynamic = 'force-dynamic';

export default async function CustomerOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await ensureDatabaseReady();
  const user = await getCurrentUser();
  if (!user) {
    redirect('/auth/login');
  }
  const { id } = await params;

  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      items: true,
      shipment: true,
      statusHistory: { orderBy: { createdAt: 'desc' } },
    },
  });

  if (!order) {
    notFound();
  }

  // A customer may only view their own orders.
  const isOwner =
    order.customerId === user.id || order.customerEmail === user.email;
  if (!isOwner) {
    redirect('/account');
  }

  // Current product data for the Reorder button (slug, stock, live price).
  const products = await prisma.product.findMany({
    where: { id: { in: order.items.map((i) => i.productId) } },
    select: {
      id: true,
      slug: true,
      regularPrice: true,
      salePrice: true,
      stockQuantity: true,
      status: true,
    },
  });
  const productById = new Map(products.map((p) => [p.id, p]));

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <CustomerOrderDetailClient
        order={{
          id: order.id,
          orderNumber: order.orderNumber,
          status: order.status,
          paymentMethod: order.paymentMethod,
          paymentStatus: order.paymentStatus,
          subtotal: Number(order.subtotal),
          discountAmount: Number(order.discountAmount),
          shippingCharge: Number(order.shippingCharge),
          grandTotal: Number(order.grandTotal),
          couponCode: order.couponCode,
          customerName: order.customerName,
          customerPhone: order.customerPhone,
          customerEmail: order.customerEmail,
          shippingAddressLine: order.shippingAddressLine,
          shippingArea: order.shippingArea,
          shippingCity: order.shippingCity,
          shippingPostalCode: order.shippingPostalCode,
          shippingZone: order.shippingZone,
          customerNotes: order.customerNotes,
          createdAt: order.createdAt.toISOString(),
          cancelledAt: order.cancelledAt?.toISOString() ?? null,
          deliveredAt: order.deliveredAt?.toISOString() ?? null,
          trackingNumber: order.shipment?.trackingNumber ?? null,
          courierProvider:
            order.shipment?.courierProvider ?? 'INTERNAL_DELIVERY',
          shipmentStatus: order.shipment?.status ?? null,
          items: order.items.map((item) => {
            const product = productById.get(item.productId);
            const currentPrice = product
              ? Number(product.salePrice ?? product.regularPrice)
              : Number(item.unitPrice);
            return {
              id: item.id,
              productId: item.productId,
              variantId: item.variantId,
              productName: item.productName,
              variantName: item.variantName,
              sku: item.sku,
              imageUrl: item.imageUrl,
              quantity: item.quantity,
              unitPrice: Number(item.unitPrice),
              totalPrice: Number(item.totalPrice),
              productSlug: product?.slug ?? null,
              currentPrice,
              currentStock: product?.stockQuantity ?? 0,
              isAvailable:
                !!product &&
                product.status === 'PUBLISHED' &&
                product.stockQuantity > 0,
            };
          }),
          statusHistory: order.statusHistory.map((h) => ({
            id: h.id,
            status: h.status,
            previousStatus: h.previousStatus,
            note: h.note,
            changedByName: h.changedByName,
            createdAt: h.createdAt.toISOString(),
          })),
        }}
      />
    </div>
  );
}

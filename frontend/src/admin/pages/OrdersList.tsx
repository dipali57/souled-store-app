import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { useGetAllOrdersQuery, useUpdateOrderStatusMutation } from '../redux/ordersApi';
import DataTable from '../components/DataTable';
import LoadingSpinner from '../components/LoadingSpinner';
import ConfirmDialog from '../components/ConfirmDialog';
import { formatDate, formatPrice, getErrorMessage } from '../utils/format';
import {
  ORDER_STATUS_TRANSITIONS,
  type Order,
  type OrderStatus,
} from '../../api/types/admin.types';

const STATUS_LABELS: Record<OrderStatus, string> = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  shipped: 'Shipped',
  delivered: 'Delivered',
  canceled: 'Canceled',
};

const STATUS_COLORS: Record<OrderStatus, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  confirmed: 'bg-blue-100 text-blue-800',
  shipped: 'bg-purple-100 text-purple-800',
  delivered: 'bg-green-100 text-green-800',
  canceled: 'bg-red-100 text-red-800',
};

const normalizeStatus = (status?: string): OrderStatus => {
  const s = (status ?? '').toLowerCase();
  if (s === 'cancelled') return 'canceled';
  return (s in STATUS_LABELS ? s : 'pending') as OrderStatus;
};

const OrdersList: React.FC = () => {
  const { data: orders = [], isLoading } = useGetAllOrdersQuery();
  const [updateOrderStatus, { isLoading: isUpdating }] = useUpdateOrderStatusMutation();
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [pendingCancel, setPendingCancel] = useState<Order | null>(null);

  const applyStatus = async (id: number, status: OrderStatus) => {
    setUpdatingId(id);
    try {
      await updateOrderStatus({ id, status: { status } }).unwrap();
      toast.success(`Order #${id} marked as ${STATUS_LABELS[status]}`);
    } catch (error) {
      console.error('Failed to update order status:', error);
      toast.error(getErrorMessage(error, 'Failed to update order status'));
    } finally {
      setUpdatingId(null);
    }
  };

  const handleStatusChange = (order: Order, next: OrderStatus) => {
    // Canceling is irreversible and restocks items, so confirm first.
    if (next === 'canceled') {
      setPendingCancel(order);
      return;
    }
    applyStatus(order.id, next);
  };

  const columns = [
    { key: 'id', label: 'Order ID' },
    {
      key: 'user',
      label: 'Customer',
      render: (user: Order['user']) =>
        user
          ? [user.firstName, user.lastName].filter(Boolean).join(' ') || user.email
          : 'Guest',
    },
    {
      key: 'orderItems',
      label: 'Items',
      render: (items: Order['orderItems']) =>
        items?.reduce((sum, item) => sum + item.quantity, 0) ?? 0,
    },
    {
      key: 'totalAmount',
      label: 'Total',
      render: (value: number | string) => formatPrice(value),
    },
    {
      key: 'status',
      label: 'Status',
      render: (value: string, row: Order) => {
        const current = normalizeStatus(value);
        const nextOptions = ORDER_STATUS_TRANSITIONS[current];
        const isFinal = nextOptions.length === 0;
        return (
          <select
            value={current}
            disabled={isFinal || (isUpdating && updatingId === row.id)}
            onChange={(e) => handleStatusChange(row, e.target.value as OrderStatus)}
            title={isFinal ? 'This order is closed and can no longer change' : undefined}
            className={`px-2 py-1 rounded-full text-xs font-semibold disabled:cursor-not-allowed ${STATUS_COLORS[current]}`}
          >
            <option value={current}>{STATUS_LABELS[current]}</option>
            {nextOptions.map((status) => (
              <option key={status} value={status}>
                → {STATUS_LABELS[status]}
              </option>
            ))}
          </select>
        );
      },
    },
    {
      key: 'orderDate',
      label: 'Date',
      render: (value: string) => formatDate(value, true),
    },
  ];

  if (isLoading) return <LoadingSpinner />;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-2">Orders</h1>
      <p className="text-sm text-gray-500 mb-6">
        Orders move Pending → Confirmed → Shipped → Delivered. Pending or confirmed
        orders can be canceled, which returns their items to stock.
      </p>
      <DataTable columns={columns} data={orders} />

      <ConfirmDialog
        isOpen={!!pendingCancel}
        title="Cancel Order"
        message={`Cancel order #${pendingCancel?.id}? Items will be returned to stock and this cannot be undone.`}
        confirmLabel="Yes, cancel order"
        cancelLabel="No"
        isLoading={isUpdating}
        onConfirm={async () => {
          if (pendingCancel) await applyStatus(pendingCancel.id, 'canceled');
          setPendingCancel(null);
        }}
        onCancel={() => setPendingCancel(null)}
      />
    </div>
  );
};

export default OrdersList;

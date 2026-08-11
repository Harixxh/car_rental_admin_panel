export const mockPayments = [
  {
    id: 'pay-501',
    transaction_id: 'TXN-IND-99812',
    booking_id: 'BK-2026-0801',
    customer_name: 'Aarav Sharma',
    user: 'Aarav Sharma',
    amount: 12800,
    payment_method: 'UPI (Google Pay)',
    paymentMethod: 'UPI (Google Pay)',
    payment_status: 'completed',
    status: 'completed',
    created_at: '2026-08-08 14:32',
    date: '2026-08-08'
  },
  {
    id: 'pay-502',
    transaction_id: 'TXN-IND-99813',
    booking_id: 'BK-2026-0802',
    customer_name: 'Priya Patel',
    user: 'Priya Patel',
    amount: 55500,
    payment_method: 'Credit Card (HDFC)',
    paymentMethod: 'Credit Card (HDFC)',
    payment_status: 'completed',
    status: 'completed',
    created_at: '2026-08-09 10:15',
    date: '2026-08-09'
  },
  {
    id: 'pay-503',
    transaction_id: 'TXN-IND-99814',
    booking_id: 'BK-2026-0803',
    customer_name: 'Rohan Verma',
    user: 'Rohan Verma',
    amount: 84000,
    payment_method: 'Net Banking (ICICI)',
    paymentMethod: 'Net Banking (ICICI)',
    payment_status: 'pending',
    status: 'pending',
    created_at: '2026-08-10 09:45',
    date: '2026-08-10'
  },
  {
    id: 'pay-504',
    transaction_id: 'TXN-IND-99815',
    booking_id: 'BK-2026-0804',
    customer_name: 'Vikram Malhotra',
    user: 'Vikram Malhotra',
    amount: 58000,
    payment_method: 'UPI (PhonePe)',
    paymentMethod: 'UPI (PhonePe)',
    payment_status: 'completed',
    status: 'completed',
    created_at: '2026-08-01 11:20',
    date: '2026-08-01'
  },
  {
    id: 'pay-505',
    transaction_id: 'TXN-IND-99816',
    booking_id: 'BK-2026-0805',
    customer_name: 'Sneha Reddy',
    user: 'Sneha Reddy',
    amount: 63000,
    payment_method: 'Debit Card (SBI)',
    paymentMethod: 'Debit Card (SBI)',
    payment_status: 'refunded',
    status: 'refunded',
    created_at: '2026-08-04 16:50',
    date: '2026-08-04'
  }
];

export const mockPaymentStats = {
  totalRevenue: 2845000,
  todayRevenue: 85200,
  monthlyRevenue: 1240000,
  pendingPayments: 168000,
  refunds: 63000
};

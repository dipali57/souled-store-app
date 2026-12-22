import React from 'react';
import { Package, ShoppingCart, Users, Star } from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';
import { useGetAllProductsQuery } from '../redux/productsApi';
import { useGetAllOrdersQuery } from '../redux/ordersApi';
import { useGetAllUsersQuery } from '../redux/usersApi';
import { useGetAllReviewsQuery } from '../redux/reviewsApi';

const Dashboard: React.FC = () => {
  const { data: products, isLoading: productsLoading } = useGetAllProductsQuery();
  const { data: orders, isLoading: ordersLoading } = useGetAllOrdersQuery();
  const { data: users, isLoading: usersLoading } = useGetAllUsersQuery();
  const { data: reviews, isLoading: reviewsLoading } = useGetAllReviewsQuery({});

  if (productsLoading || ordersLoading || usersLoading || reviewsLoading) {
    return <LoadingSpinner />;
  }

  const stats = [
    {
      title: 'Total Products',
      value: products?.length || 0,
      icon: Package,
      color: 'bg-blue-500',
    },
    {
      title: 'Total Orders',
      value: orders?.length || 0,
      icon: ShoppingCart,
      color: 'bg-green-500',
    },
    {
      title: 'Total Users',
      value: users?.length || 0,
      icon: Users,
      color: 'bg-purple-500',
    },
    {
      title: 'Total Reviews',
      value: reviews?.meta?.total ?? 0,
      icon: Star,
      color: 'bg-yellow-500',
    },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat) => (
          <div
            key={stat.title}
            className="bg-white rounded-lg shadow-md p-6 flex items-center justify-between"
          >
            <div>
              <p className="text-gray-500 text-sm">{stat.title}</p>
              <p className="text-2xl font-bold">{stat.value}</p>
            </div>
            <div className={`${stat.color} p-3 rounded-full`}>
              <stat.icon className="w-6 h-6 text-white" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Dashboard;
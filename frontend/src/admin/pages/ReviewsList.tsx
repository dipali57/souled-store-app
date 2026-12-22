import React from 'react';
import { Trash2, Star } from 'lucide-react';
import {
  useDeleteReviewMutation,
  useGetAllReviewsQuery,
} from '../redux/reviewsApi';
import LoadingSpinner from '../components/LoadingSpinner';
import DataTable from '../components/DataTable';
import { formatDate } from '../utils/format';

const ReviewsList: React.FC = () => {
  const { data: response, isLoading } = useGetAllReviewsQuery({});
  const [deleteReview] = useDeleteReviewMutation();

  // ✅ IMPORTANT: extract data
  const reviews = response?.data || [];

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this review?')) {
      try {
        await deleteReview(id).unwrap();
      } catch (error) {
        console.error('Failed to delete review:', error);
      }
    }
  };

  const columns = [
    { key: 'id', label: 'ID' },

    // ✅ FIXED: user object
    {
      key: 'user',
      label: 'User',
      render: (user: any) =>
        user
          ? user.firstName
            ? `${user.firstName} ${user.lastName}`
            : user.email
          : 'Guest',
    },

    // ✅ FIXED: product object
    {
      key: 'product',
      label: 'Product',
      render: (product: any) =>
        product ? product.name || `Product #${product.id}` : 'N/A',
    },

    // ✅ SAFE rating
    {
      key: 'rating',
      label: 'Rating',
      render: (value: number) => (
        <div className="flex items-center gap-1">
          <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
          <span>{value || 0}/5</span>
        </div>
      ),
    },

    { key: 'comment', label: 'Comment' },

    // ✅ SAFE date
    {
      key: 'createdAt',
      label: 'Date',
      render: (value: string) => formatDate(value),
    },
  ];

  if (isLoading) return <LoadingSpinner />;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Reviews</h1>

      <DataTable
        columns={columns}
        data={reviews}
        actions={(row: any) => (
          <button
            onClick={() => handleDelete(row.id)}
            className="text-red-600 hover:text-red-800"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      />
    </div>
  );
};

export default ReviewsList;
import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { Plus, Edit, Trash2 } from 'lucide-react';
import { useDeleteProductMutation, useGetAllProductsQuery } from '../redux/productsApi';
import LoadingSpinner from '../components/LoadingSpinner';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import AddProduct from './AdminProductForm';
import EditProduct from './EditProduct';
import ConfirmDialog from '../components/ConfirmDialog';
import { formatDate, formatPrice, getErrorMessage } from '../utils/format';
import type { Product } from '../../api/types/admin.types';

const ProductsList: React.FC = () => {
  const { data: products, isLoading } = useGetAllProductsQuery();
  const [deleteProduct, { isLoading: isDeleting }] = useDeleteProductMutation();
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);

  const handleDelete = async () => {
    if (!productToDelete) return;
    try {
      // invalidatesTags: ['Products'] refetches the list automatically
      await deleteProduct(Number(productToDelete.id)).unwrap();
      toast.success('Product deleted');
    } catch (error) {
      console.error('Failed to delete product:', error);
      toast.error(getErrorMessage(error, 'Failed to delete product'));
    } finally {
      setProductToDelete(null);
    }
  };

  const handleEdit = (product: Product) => {
    setSelectedProduct(product);
    setIsEditModalOpen(true);
  };

  const handleOpenAddModal = () => {
    setIsAddModalOpen(true);
  };

  const columns = [
    { key: 'id', label: 'ID' },
    { key: 'name', label: 'Name' },
    {
      key: 'category',
      label: 'Category',
      render: (category: Product['category']) => category?.name ?? 'N/A',
    },
    { key: 'price', label: 'Price', render: (value: number | string) => formatPrice(value) },
    { key: 'stock', label: 'Stock' },
    {
      key: 'createdAt',
      label: 'Created',
      render: (value: string) => formatDate(value, true),
    },
  ];

  if (isLoading) return <LoadingSpinner />;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Products</h1>
        <button
          onClick={handleOpenAddModal}
          className="bg-blue-500 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-600 transition-colors"
          type="button"
        >
          <Plus className="w-5 h-5" />
          Add Product
        </button>
      </div>

      <DataTable
        columns={columns}
        data={products || []}
        actions={(row) => (
          <div className="flex gap-2">
            <button
              onClick={() => handleEdit(row)}
              className="text-blue-600 hover:text-blue-800"
              type="button"
            >
              <Edit className="w-4 h-4" />
            </button>
            <button
              onClick={() => setProductToDelete(row)}
              className="text-red-600 hover:text-red-800"
              type="button"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        )}
      />

      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Add New Product"
      >
        <AddProduct 
 onSuccess={() => setIsAddModalOpen(false)}
        />
      </Modal>

      <Modal
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false);
          setSelectedProduct(null);
        }}
        title="Edit Product"
      >
        {selectedProduct && (
          <EditProduct
            product={selectedProduct}
            onSuccess={() => {
              setIsEditModalOpen(false);
              setSelectedProduct(null);
            }}
            onCancel={() => {
              setIsEditModalOpen(false);
              setSelectedProduct(null);
            }}
          />
        )}
      </Modal>

      <ConfirmDialog
        isOpen={!!productToDelete}
        title="Delete Product"
        message={`Are you sure you want to delete "${productToDelete?.name ?? ''}"?`}
        confirmLabel="Delete"
        cancelLabel="Cancel"
        isLoading={isDeleting}
        onConfirm={handleDelete}
        onCancel={() => setProductToDelete(null)}
      />
    </div>
  );
};

export default ProductsList;
import { useState, useEffect, useMemo } from 'react';
import {
  Button,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  CircularProgress,
  Alert,
  Box,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { useTranslation } from 'react-i18next';
import api from '../api/axios';
import OrderRow from '../components/OrderRow';
import OrderFormDialog from '../components/OrderFormDialog';
import ConfirmDialog from '../components/ConfirmDialog';

const FILTER_STATUSES = ['all', 'pending', 'on_the_way', 'delivered', 'cancelled'];

export default function OrdersPage() {
  const { t } = useTranslation();

  const [orders, setOrders] = useState([]);
  const [couriers, setCouriers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const [formOpen, setFormOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      const [ordersRes, couriersRes] = await Promise.all([
        api.get('/orders'),
        api.get('/couriers').catch(() => ({ data: [] })),
      ]);

      const ordersList = Array.isArray(ordersRes.data)
        ? ordersRes.data
        : ordersRes.data?.data || [];
      const couriersList = Array.isArray(couriersRes.data)
        ? couriersRes.data
        : couriersRes.data?.data || [];

      setOrders(ordersList);
      setCouriers(couriersList);
    } catch (err) {
      if (err.response?.status === 404) {
        setError(t('errors.notFound'));
      } else {
        setError(t('errors.serverError'));
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const matchesStatus =
        statusFilter === 'all' || order.status === statusFilter;
      const matchesSearch = (order.customerName || '')
        .toLowerCase()
        .includes(searchQuery.trim().toLowerCase());
      return matchesStatus && matchesSearch;
    });
  }, [orders, searchQuery, statusFilter]);

  const handleOpenCreate = () => {
    setSelectedOrder(null);
    setFormOpen(true);
  };

  const handleOpenEdit = (order) => {
    setSelectedOrder(order);
    setFormOpen(true);
  };

  const handleFormSuccess = (savedItem, isEdit) => {
    const savedId = savedItem?._id || savedItem?.id;
    if (!savedId) {
      fetchData();
      return;
    }

    if (isEdit) {
      setOrders((prev) =>
        prev.map((item) => ((item._id || item.id) === savedId ? savedItem : item))
      );
    } else {
      setOrders((prev) => [savedItem, ...prev]);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    const targetId = deleteTarget._id || deleteTarget.id;
    setDeleting(true);
    try {
      await api.delete(`/orders/${targetId}`);
      setOrders((prev) =>
        prev.filter((item) => (item._id || item.id) !== targetId)
      );
      setDeleteTarget(null);
    } catch (err) {
      setError(
        err.response?.status === 404
          ? t('errors.notFound')
          : t('errors.serverError')
      );
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <h2 className="text-xl font-semibold text-slate-800">
          {t('tabs.orders')}
        </h2>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={handleOpenCreate}
        >
          {t('actions.addOrder')}
        </Button>
      </div>

      <Paper className="p-4 rounded-xl shadow-sm flex flex-col sm:flex-row gap-3">
        <TextField
          label={t('orders.searchPlaceholder')}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          size="small"
          className="flex-1"
        />

        <FormControl size="small" className="w-full sm:w-52">
          <InputLabel id="filter-status-label">{t('orders.status')}</InputLabel>
          <Select
            labelId="filter-status-label"
            value={statusFilter}
            label={t('orders.status')}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            {FILTER_STATUSES.map((st) => (
              <MenuItem key={st} value={st}>
                {st === 'all' ? t('orders.filterAll') : t(`statuses.${st}`)}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Paper>

      {error && <Alert severity="error">{error}</Alert>}

      {loading ? (
        <Box className="flex justify-center py-12 bg-white rounded-xl shadow-sm">
          <CircularProgress />
        </Box>
      ) : orders.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-xl shadow-sm text-slate-500">
          {t('orders.empty')}
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-xl shadow-sm text-slate-500">
          {t('orders.notFoundFilter')}
        </div>
      ) : (
        <TableContainer component={Paper} className="rounded-xl shadow-sm overflow-x-auto">
          <Table>
            <TableHead className="bg-slate-50">
              <TableRow>
                <TableCell className="font-semibold">{t('orders.customerName')}</TableCell>
                <TableCell className="font-semibold">{t('orders.address')}</TableCell>
                <TableCell className="font-semibold">{t('orders.price')}</TableCell>
                <TableCell className="font-semibold">{t('orders.status')}</TableCell>
                <TableCell className="font-semibold">{t('orders.isPaid')}</TableCell>
                <TableCell className="font-semibold">{t('orders.courier')}</TableCell>
                <TableCell align="right" className="font-semibold">
                  {t('orders.actions')}
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredOrders.map((order) => (
                <OrderRow
                  key={order._id || order.id}
                  order={order}
                  onEdit={handleOpenEdit}
                  onDelete={setDeleteTarget}
                />
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <OrderFormDialog
        open={formOpen}
        onClose={() => setFormOpen(false)}
        order={selectedOrder}
        couriers={couriers}
        onSuccess={handleFormSuccess}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={t('orders.deleteConfirmTitle')}
        message={t('orders.deleteConfirmMessage')}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        loading={deleting}
      />
    </div>
  );
}

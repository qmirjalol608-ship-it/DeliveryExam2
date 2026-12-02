import { useState, useEffect } from 'react';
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
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { useTranslation } from 'react-i18next';
import api from '../api/axios';
import CourierRow from '../components/CourierRow';
import CourierFormDialog from '../components/CourierFormDialog';
import ConfirmDialog from '../components/ConfirmDialog';

export default function CouriersPage() {
  const { t } = useTranslation();

  const [couriers, setCouriers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [formOpen, setFormOpen] = useState(false);
  const [selectedCourier, setSelectedCourier] = useState(null);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchCouriers = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/couriers');
      const list = Array.isArray(res.data) ? res.data : res.data?.data || [];
      setCouriers(list);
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
    fetchCouriers();
  }, []);

  const handleOpenCreate = () => {
    setSelectedCourier(null);
    setFormOpen(true);
  };

  const handleOpenEdit = (courier) => {
    setSelectedCourier(courier);
    setFormOpen(true);
  };

  const handleFormSuccess = (savedItem, isEdit) => {
    const savedId = savedItem?._id || savedItem?.id;
    if (!savedId) {
      fetchCouriers();
      return;
    }

    if (isEdit) {
      setCouriers((prev) =>
        prev.map((item) => ((item._id || item.id) === savedId ? savedItem : item))
      );
    } else {
      setCouriers((prev) => [savedItem, ...prev]);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    const targetId = deleteTarget._id || deleteTarget.id;
    setDeleting(true);
    try {
      await api.delete(`/couriers/${targetId}`);
      setCouriers((prev) =>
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
          {t('tabs.couriers')}
        </h2>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={handleOpenCreate}
        >
          {t('actions.addCourier')}
        </Button>
      </div>

      {error && <Alert severity="error">{error}</Alert>}

      {loading ? (
        <Box className="flex justify-center py-12 bg-white rounded-xl shadow-sm">
          <CircularProgress />
        </Box>
      ) : couriers.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-xl shadow-sm text-slate-500">
          {t('couriers.empty')}
        </div>
      ) : (
        <TableContainer component={Paper} className="rounded-xl shadow-sm overflow-x-auto">
          <Table>
            <TableHead className="bg-slate-50">
              <TableRow>
                <TableCell className="font-semibold">{t('couriers.fullname')}</TableCell>
                <TableCell className="font-semibold">{t('couriers.email')}</TableCell>
                <TableCell className="font-semibold">{t('couriers.phone')}</TableCell>
                <TableCell className="font-semibold">{t('couriers.vehicle')}</TableCell>
                <TableCell align="right" className="font-semibold">
                  {t('couriers.actions')}
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {couriers.map((courier) => (
                <CourierRow
                  key={courier._id || courier.id}
                  courier={courier}
                  onEdit={handleOpenEdit}
                  onDelete={setDeleteTarget}
                />
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <CourierFormDialog
        open={formOpen}
        onClose={() => setFormOpen(false)}
        courier={selectedCourier}
        onSuccess={handleFormSuccess}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={t('couriers.deleteConfirmTitle')}
        message={t('couriers.deleteConfirmMessage')}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        loading={deleting}
      />
    </div>
  );
}

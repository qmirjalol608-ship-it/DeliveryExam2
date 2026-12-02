import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Alert,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
   FormHelperText,
  FormControlLabel,
  Switch,
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import api from '../api/axios';

const STATUSES = ['pending', 'on_the_way', 'delivered', 'cancelled'];

const INITIAL_STATE = {
  customerName: '',
  address: '',
  price: '',
  status: 'pending',
  isPaid: false,
  courier: '',
};

export default function OrderFormDialog({
  open,
   onClose,
  order,
  couriers = [],
  onSuccess,
}) {
  const { t } = useTranslation();
  const isEdit = Boolean(order);

  const [formData, setFormData] = useState(INITIAL_STATE);
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) {
      setErrors({});
      setApiError('');
      if (order) {
        const courierId =
          order.courier && typeof order.courier === 'object'
            ? order.courier._id || order.courier.id || ''
            : order.courier || '';

        setFormData({
          customerName: order.customerName || '',
          address: order.address || '',
          price: order.price ?? '',
          status: order.status || 'pending',
          isPaid: Boolean(order.isPaid),
          courier: courierId,
        });
      } else {
        setFormData(INITIAL_STATE);
      }
    }
  }, [open, order]);

  const validate = () => {
    const newErrors = {};
    if (!formData.customerName.trim()) {
      newErrors.customerName = t('validation.customerNameRequired');
    }
    if (!formData.address.trim()) {
      newErrors.address = t('validation.addressRequired');
    }
    const numericPrice = Number(formData.price);
    if (formData.price === '' || Number.isNaN(numericPrice) || numericPrice <= 0) {
      newErrors.price = t('validation.pricePositive');
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSwitchChange = (e) => {
    setFormData((prev) => ({ ...prev, isPaid: e.target.checked }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError('');
    if (!validate()) return;

    const payload = {
      customerName: formData.customerName.trim(),
      address: formData.address.trim(),
      price: Number(formData.price),
      status: formData.status,
      isPaid: formData.isPaid,
      courier: formData.courier || null,
    };

    setLoading(true);
    try {
      const id = order?._id || order?.id;
      const response = isEdit
        ? await api.put(`/orders/${id}`, payload)
        : await api.post('/orders', payload);

      const savedItem = response.data?.data || response.data;
      onSuccess(savedItem, isEdit);
      onClose();
    } catch (err) {
      const statusCode = err.response?.status;
      if (statusCode === 400) {
        const backendMsg = err.response?.data?.message;
        setApiError(
          Array.isArray(backendMsg)
            ? backendMsg.join(', ')
            : backendMsg || t('errors.badRequest')
        );
      } else if (statusCode === 404) {
        setApiError(t('errors.notFound'));
      } else {
        setApiError(t('errors.serverError'));
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={loading ? undefined : onClose} maxWidth="sm" fullWidth>
      <form onSubmit={handleSubmit}>
        <DialogTitle>
          {isEdit ? t('actions.editOrder') : t('actions.addOrder')}
        </DialogTitle>

        <DialogContent className="flex flex-col gap-4 !pt-3">
          {apiError && <Alert severity="error">{apiError}</Alert>}

          <TextField
            label={t('orders.customerName')}
            name="customerName"
            value={formData.customerName}
            onChange={handleChange}
            error={Boolean(errors.customerName)}
            helperText={errors.customerName}
            fullWidth
            size="small"
          />

          <TextField
            label={t('orders.address')}
            name="address"
            value={formData.address}
            onChange={handleChange}
            error={Boolean(errors.address)}
            helperText={errors.address}
            fullWidth
            size="small"
          />

          <TextField
            label={t('orders.price')}
            name="price"
            type="number"
            value={formData.price}
            onChange={handleChange}
            error={Boolean(errors.price)}
            helperText={errors.price}
            fullWidth
            size="small"
          />

          <FormControl fullWidth size="small">
            <InputLabel id="order-status-label">{t('orders.status')}</InputLabel>
            <Select
              labelId="order-status-label"
              name="status"
              value={formData.status}
              label={t('orders.status')}
              onChange={handleChange}
            >
              {STATUSES.map((st) => (
                <MenuItem key={st} value={st}>
                  {t(`statuses.${st}`)}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl fullWidth size="small">
            <InputLabel id="order-courier-label">{t('orders.courier')}</InputLabel>
            <Select
              labelId="order-courier-label"
              name="courier"
                value={formData.courier}
              label={t('orders.courier')}
              onChange={handleChange}
            >
              <MenuItem value="">
                 <em>{t('orders.noCourier')}</em>
              </MenuItem>
              {couriers.map((c) => {
                const cId = c._id || c.id;
                return (
                  <MenuItem key={cId} value={cId}>
                    {c.fullname}
                  </MenuItem>
                );
              })}
            </Select>
            {errors.courier && <FormHelperText>{errors.courier}</FormHelperText>}
          </FormControl>

          <FormControlLabel
            control={
              <Switch
                 checked={formData.isPaid}
                onChange={handleSwitchChange}
                color="primary"
              />
            }
            label={t('orders.isPaid')}
          />
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={onClose} disabled={loading} color="inherit">
            {t('actions.cancel')}
          </Button>
            <Button type="submit" variant="contained" disabled={loading}>
            {loading ? t('actions.saving') : t('actions.save')}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}

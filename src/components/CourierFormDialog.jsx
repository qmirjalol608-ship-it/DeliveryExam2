import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,

  DialogActions,
  TextField,
  Button,
  Alert,
} from '@mui/material';
 import { useTranslation } from 'react-i18next';
import api from '../api/axios';

 const INITIAL_STATE = {
  fullname: '',
  email: '',
  phone: '',
  vehicle: '',
};


  export default function CourierFormDialog({
  open,
  onClose,
  courier,
  onSuccess,
}) {
  const { t } = useTranslation();
  const isEdit = Boolean(courier);

  const [formData, setFormData] = useState(INITIAL_STATE);
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) {
      setErrors({});
      setApiError('');
      if (courier) {
        setFormData({
          fullname: courier.fullname || '',
          email: courier.email || '',
          phone: courier.phone || '',
          vehicle: courier.vehicle || '',
        });
      } else {
        setFormData(INITIAL_STATE);
      }
    }
  }, [open, courier]);

  const validate = () => {
    const newErrors = {};
    if (!formData.fullname.trim()) newErrors.fullname = t('validation.required');
    if (!formData.email.trim()) newErrors.email = t('validation.required');
    if (!formData.phone.trim()) newErrors.phone = t('validation.required');
    if (!formData.vehicle.trim()) newErrors.vehicle = t('validation.required');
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError('');
    if (!validate()) return;

    setLoading(true);
    try {
      const id = courier?._id || courier?.id;
      const response = isEdit
        ? await api.put(`/couriers/${id}`, formData)
        : await api.post('/couriers', formData);

      const savedItem = response.data?.data || response.data;
      onSuccess(savedItem, isEdit);
      onClose();
    } catch (err) {
      const status = err.response?.status;
      if (status === 400) {
        const backendMsg = err.response?.data?.message;
        setApiError(
          Array.isArray(backendMsg)
            ? backendMsg.join(', ')
            : backendMsg || t('errors.badRequest')
        );
      } else if (status === 404) {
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
          {isEdit ? t('actions.editCourier') : t('actions.addCourier')}
        </DialogTitle>

        <DialogContent className="flex flex-col gap-4 !pt-3">
          {apiError && <Alert severity="error">{apiError}</Alert>}

          <TextField
            label={t('couriers.fullname')}
            name="fullname"
            value={formData.fullname}
            onChange={handleChange}
            error={Boolean(errors.fullname)}
            helperText={errors.fullname}
            fullWidth
            size="small"
          />

          <TextField
            label={t('couriers.email')}
            name="email"
            type="email"
            value={formData.email}
            onChange={handleChange}
            error={Boolean(errors.email)}
            helperText={errors.email}
            fullWidth
            size="small"
          />

          <TextField
            label={t('couriers.phone')}
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            error={Boolean(errors.phone)}
            helperText={errors.phone}
            fullWidth
            size="small"
          />

          <TextField
            label={t('couriers.vehicle')}
            name="vehicle"
            value={formData.vehicle}
            onChange={handleChange}
            error={Boolean(errors.vehicle)}
            helperText={errors.vehicle}
            fullWidth
            size="small"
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

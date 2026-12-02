import { TableRow, TableCell, Chip, IconButton, Tooltip } from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { useTranslation } from 'react-i18next';

const STATUS_COLORS = {
  pending: 'warning',
  on_the_way: 'info',
  delivered: 'success',
  cancelled: 'error',

};

export default function OrderRow({ order, onEdit, onDelete }) {
  const { t, i18n } = useTranslation();

  const courierObj =

    order.courier && typeof order.courier === 'object' ? order.courier : null;

  const formattedPrice = Number(order.price || 0).toLocaleString(
    i18n.language === 'en' ? 'en-US' : 'uz-UZ'
  );

  return (
    <TableRow hover>
      <TableCell className="font-medium">{order.customerName}</TableCell>
         <TableCell>{order.address}</TableCell>
      <TableCell>{formattedPrice}</TableCell>
        <TableCell>
        <Chip

           label={t(`statuses.${order.status}`, { defaultValue: order.status })}
          color={STATUS_COLORS[order.status] || 'default'}
            size="small"
        />
      </TableCell>
      <TableCell>
        <Chip
          label={order.isPaid ? t('orders.paid') : t('orders.unpaid')}
          color={order.isPaid ? 'success' : 'default'}
            variant={order.isPaid ? 'filled' : 'outlined'}
          size="small"
        />
      </TableCell>
      <TableCell>
         {courierObj
          ? `${courierObj.fullname || ''}${
              courierObj.phone ? ` (${courierObj.phone})` : ''
            }`
          : t('orders.noCourier')}
      </TableCell>
      <TableCell align="right">
          <Tooltip title={t('actions.edit')}>
          <IconButton
            color="primary"
            size="small"
            onClick={() => onEdit(order)}
          >
            <EditIcon fontSize="small" />
          </IconButton>
         </Tooltip>
        <Tooltip title={t('actions.delete')}>
          <IconButton
            color="error"
            size="small"
            onClick={() => onDelete(order)}
          >
            <DeleteIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      </TableCell>
    </TableRow>
  );
}

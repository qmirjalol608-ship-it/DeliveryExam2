import { TableRow, TableCell, IconButton, Tooltip } from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';

import { useTranslation } from 'react-i18next';

export default function CourierRow({ courier, onEdit, onDelete }) {
  const { t } = useTranslation();

  return (
    <TableRow hover>
      <TableCell className="font-medium">{courier.fullname}</TableCell>
      <TableCell>{courier.email}</TableCell>
      <TableCell>{courier.phone}</TableCell>
      <TableCell>{courier.vehicle}</TableCell>
      <TableCell align="right">
        <Tooltip title={t('actions.edit')}>
          <IconButton
            color="primary"
            size="small"
            onClick={() => onEdit(courier)}
          >
            <EditIcon fontSize="small" />
          </IconButton>
        </Tooltip>
        <Tooltip title={t('actions.delete')}>
          <IconButton
            color="error"
            size="small"
            onClick={() => onDelete(courier)}
          >
            <DeleteIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      </TableCell>
    </TableRow>
  );
}

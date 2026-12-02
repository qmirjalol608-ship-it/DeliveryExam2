import { useState } from 'react';
import { Tabs, Tab, Box, Paper } from '@mui/material';
import PeopleAltIcon from '@mui/icons-material/PeopleAlt';
import ShoppingBagIcon from '@mui/icons-material/ShoppingBag';
import { useTranslation } from 'react-i18next';
import Header from './components/Header';
import CouriersPage from './pages/CouriersPage';
import OrdersPage from './pages/OrdersPage';

export default function App() {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState('couriers');

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col">
      <Header />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <Paper elevation={1} className="mb-6 rounded-xl overflow-hidden">
          <Tabs
            value={activeTab}
            onChange={(_, newValue) => setActiveTab(newValue)}
            variant="fullWidth"
            textColor="primary"
            indicatorColor="primary"
          >
            <Tab
              value="couriers"
              icon={<PeopleAltIcon />}
              iconPosition="start"
              label={t('tabs.couriers')}
            />
            <Tab
              value="orders"
              icon={<ShoppingBagIcon />}
              iconPosition="start"
              label={t('tabs.orders')}
            />
          </Tabs>
        </Paper>

        <Box>
          {activeTab === 'couriers' ? <CouriersPage /> : <OrdersPage />}
        </Box>
      </main>
    </div>
  );
}

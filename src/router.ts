import {createRouter, createWebHistory} from 'vue-router';

import PageFirst from './pages/index/PageFirst.vue';
import PageCurrency from '@pages/currency/PageCurrency.vue';
import PageBills from '@pages/bills/PageBills.vue';
import PageShops from '@pages/currency/PageShops.vue';
import EditBill from '@pages/bills/EditBill.vue';

const routes= [
    { path: '/', component: PageFirst},
    { path: '/index', component: PageFirst},
    { path: '/currency', component: PageCurrency},
    { path: '/bills', component: PageBills},
    { path: '/bills/:id/edit', component: EditBill},
    { path: '/shops', component: PageShops},
];

const router = createRouter({
    history: createWebHistory(),
    routes,
});

export default router;
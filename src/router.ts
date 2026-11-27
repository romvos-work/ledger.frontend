import {createRouter, createWebHistory} from 'vue-router';

import PageFirst from './pages/index/PageFirst.vue';
import PageCurrency from '@pages/currency/PageCurrency.vue';
import PageBills from '@pages/bills/PageBills.vue';
import PageProducts from '@pages/products/PageProducts.vue';
import PageProductEdit from '@pages/products/PageProductEdit.vue';
import PageShops from '@pages/currency/PageShops.vue';
import PageBillEdit from '@pages/bills/PageBillEdit.vue';
import PagePazaak from '@pages/pazaak/PagePazaak.vue';
import PageTags from '@pages/tags/PageTags.vue';
import Dashboard from '@pages/dashboard/Dashboard.vue';
import PageTagEdit from "@pages/tags/PageTagEdit.vue";

const routes= [
    { path: '/', component: Dashboard },
    { path: '/dashboard', component: Dashboard },
    { path: '/currency', component: PageCurrency },
    { path: '/products', component: PageProducts },
    { path: '/product/:id/edit', component: PageProductEdit },
    { path: '/tags', component: PageTags },
    { path: '/tags/:id/edit', component: PageTagEdit },
    { path: '/bills', component: PageBills },
    { path: '/bills/:id/edit', component: PageBillEdit },
    { path: '/shops', component: PageShops },
    { path: '/pazaak', component: PagePazaak },
];

const router = createRouter({
    history: createWebHistory(),
    routes,
});

export default router;
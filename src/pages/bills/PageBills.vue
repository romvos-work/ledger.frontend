<script lang="ts">
import {defineComponent} from 'vue';
import axios from 'axios';

export default defineComponent({
  name: 'PageBills',
  created() {
    this.getList();
    this.getShops();
    this.getCurrency();
  },
  data() {
    return {
      items: [],
      currencies: [],
      shops: [],
      formatDate: new Date(),
      formBill: {
        shopId: null,
        purchasedAt: null,
      },
    };
  },
  methods: {
    billRemove(item) {
      axios.post(`/api/bills/${item.id}/delete`)
          .then(response => {
              if (response.status !== 200) {
                console.log('billRemove', response);
                return false;
              }
              this.getList();
          })
          .catch(error => { console.log('billRemove', error) });
    },
    getList() {
      axios.post('/api/bills/list', {
            sorter: { column: 'id', direction: 'desc' },
          })
          .then(response => { this.items = response?.data })
          .catch(error => { console.log('getList', error) });
    },
    getCurrency() {
      axios.get('/api/currency/list', {})
          .then(response => {
            this.currencies = response.data || [];
          });
    },
    getShops() {
      axios.get('/api/shops/list', {})
          .then(response => {
            this.shops = response.data || [];
          });
    },
    submitBill() {
      const params = this.formBill;

      axios.post('/api/bills/store', params)
          .then(response => {
              console.log(response.data);
              this.getList();
          })
          .catch(error => {
            console.log(error);
          });
    },
    billState(state) {
      switch (state) {
        case 0: return 'создан';
        default: return 'не установлен';
      }
    }
  },
});

</script>

<template>
  <div class="flex flex-wrap -mx-3 mb-2">
    <div class="w-full md:w-1/3 px-3 mb-6 md:mb-0">
      <label class="block uppercase tracking-wide text-gray-700 text-xs font-bold mb-2" for="grid-city">
        Магазин
      </label>
      <div class="relative">
        <select
            v-model="formBill.shopId"
            id="form-shop-id"
            class="block appearance-none w-full bg-gray-200 border border-gray-200 text-gray-700 py-3 px-4 pr-8 rounded leading-tight focus:outline-none focus:bg-white focus:border-gray-500"
        >
          <option v-for="shop in shops" :value="shop.id">{{ shop.name }}</option>
        </select>
        <div class="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
          <svg class="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
        </div>

        <input type="date" v-model="formBill.purchasedAt" />

      </div>
    </div>
    <div class="w-full md:w-1/3 px-3 mb-6 md:mb-0">
      <div class="md:w-2/3">
        <button
            @click="submitBill()"
            type="button"
            class="shadow bg-purple-500 hover:bg-purple-400 focus:shadow-outline focus:outline-none text-white font-bold py-2 px-4 rounded" >
          Добавить
        </button>
      </div>
    </div>
  </div>
  <div class="relative overflow-x-auto">
    <table class="w-full text-sm text-left rtl:text-right text-gray-500 dark:text-gray-400">
      <thead class="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
      <tr>
        <th scope="col" class="px-6 py-3">
          ID
        </th>
        <th scope="col" class="px-6 py-3">
          Магазин
        </th>
        <th scope="col" class="px-6 py-3">
          Итого
        </th>
        <th scope="col" class="px-6 py-3">
          Дата
        </th>
        <th scope="col" class="px-6 py-3">
          Действия
        </th>
      </tr>
      </thead>
      <tbody>
      <tr v-if="items.length > 0"
          v-for="item in items"
          class="bg-white border-b dark:bg-gray-800 dark:border-gray-700"
      >
        <td class="px-6 py-4">
          {{ item.id || 'не установлено' }}
        </td>
        <td class="px-6 py-4">
          {{ item.shop?.name || 'не установлено' }}
        </td>
        <td class="px-6 py-4">
          {{ item.total?.toFixed(2) || 'не установлено' }}
        </td>
        <td class="px-6 py-4">
          {{  item.purchasedAt?.split(' ')[0]  || 'не установлено' }}
        </td>
        <td class="px-6 py-4">
          <div class="w-full md:w-1/3 px-3 mb-6 md:mb-0">
            <div class="md:w-2/3">
              <a :href="`/bills/${item.id}/edit`"
                  class="shadow bg-green-500 hover:bg-green-700 focus:shadow-outline focus:outline-none text-white font-bold py-2 px-4 rounded" >
                редактировать
              </a>
            </div>
          </div>

          <div class="w-full md:w-1/3 px-3 mb-6 md:mb-0">
            <div class="md:w-2/3">
              <i @click="billRemove(item)" title="удалить">
                <svg class="w-6 h-6 text-gray-800 dark:text-white" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
                  <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 7h14m-9 3v8m4-8v8M10 3h4a1 1 0 0 1 1 1v3H9V4a1 1 0 0 1 1-1ZM6 7h12v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V7Z"/>
                </svg>
              </i>
            </div>
          </div>
        </td>
      </tr>

      <tr v-else
          class="bg-white border-b dark:bg-gray-800 dark:border-gray-700"
      >
        <td class="px-6 py-4">
          чеков не найдено
        </td>
      </tr>

      </tbody>
    </table>
  </div>
</template>

<style scoped>

</style>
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
      formBill: {
        shopId: null,
      },
    };
  },
  methods: {
    getList() {
      axios.get('/api/bills/list', {})
          .then(response => {
            this.items = response.data || [];
          });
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
          Статус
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
      <tr v-if="items.length > 1"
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
          {{ billState(item.state) || 'не установлено' }}
        </td>
        <td class="px-6 py-4">
          {{ item.total || 'не установлено' }}
        </td>
        <td class="px-6 py-4">
          {{ item.createdAt || 'не установлено' }}
        </td>
        <td class="px-6 py-4">
          <div class="w-full md:w-1/3 px-3 mb-6 md:mb-0">
            <div class="md:w-2/3">
              <button
                  @click="editBill(item.id)"
                  type="button"
                  class="shadow bg-green-500 hover:bg-green-700 focus:shadow-outline focus:outline-none text-white font-bold py-2 px-4 rounded" >
                редактировать
              </button>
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
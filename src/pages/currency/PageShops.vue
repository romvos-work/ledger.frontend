<script lang="ts">
import {defineComponent} from 'vue'
import axios from "axios";
import LayoutPage from "@/layouts/LayoutPage.vue";

export default defineComponent({
  name: "PageShops",
  components: {LayoutPage},
  created() {
    this.getList();
    this.getCurrency();
  },
  data() {
    return {
      items: [],
      form: {
        name: '',
        currencyId: null,
      },
      filter: {
        id: null,
        name: null,
      },
      sorter: {
        column: null,
        direction: null,
      },
      currencies: null,
    };
  },
  methods: {
    createShop() {
      axios.post('/api/shops/store', this.form)
          .then(response => {
            if (response.status !== 200) {
              console.log('createShop', response);
              return false;
            }

            this.getList();
          })
          .catch(error => { console.log('createShop', error) });
    },
    getCurrency() {
      axios.get('/api/currency/list')
          .then(response => { this.currencies = response.data })
          .catch(error => { console.log('getCurrency', error) });
    },
    getList() {
      axios.post('/api/shops/list', {
            filter: this.filter,
            sorter: this.sorter,
          })
          .then(response => { this.items = response.data || [] })
          .catch(error => { console.log(error) });
    },
  },
})
</script>

<template>
  <layout-page>
    <template #content>
      <div class="relative overflow-x-auto">
        <form @submit.prevent="createShop">
          <label for="name"></label>
          <input
              v-model="form.name"
              id="name"
              type="text"
              placeholder="название" />

          <label for="currency"></label>
          <select v-model="form.currencyId">
            <option v-for="currency in currencies"
                    :value="currency.id"
            >{{ currency.name }}</option>
          </select>

          <button type="submit"> Добавить </button>
        </form>
        <table class="w-full text-sm text-left rtl:text-right text-gray-500 dark:text-gray-400">
          <thead class="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
          <tr>
            <th scope="col" class="px-6 py-3"> ID </th>
            <th scope="col" class="px-6 py-3"> Товар </th>
            <th scope="col" class="px-6 py-3"> Валюта </th>
          </tr>
          </thead>
          <tbody>
          <tr v-if="items.length > 1"
              v-for="item in items"
              class="bg-white border-b dark:bg-gray-800 dark:border-gray-700"
          >
            <td class="px-6 py-4"> {{ item.id || 'не установлено' }} </td>
            <td class="px-6 py-4"> {{ item.name || 'не установлено' }} </td>
            <td class="px-6 py-4"> {{ item.currency?.name || 'не установлено' }} </td>
          </tr>

          <tr v-else class="bg-white border-b dark:bg-gray-800 dark:border-gray-700">
            <td class="px-6 py-4"> no currency found </td>
          </tr>

          </tbody>
        </table>
      </div>
    </template>
  </layout-page>

</template>

<style scoped>

</style>
<script lang="ts">
import {defineComponent} from 'vue'
import axios from "axios";

export default defineComponent({
  name: "PageShops",
  created() {
    this.getList();
  },
  data() {
    return {
      items: [],
    };
  },
  methods: {
    getList() {
      axios.get('/api/shops/list', {})
          .then(response => {
            this.items = response.data || [];
          })
          .catch(error => {
            console.log(error);
          });
    },
  },
})
</script>

<template>
  <div class="relative overflow-x-auto">
    <table class="w-full text-sm text-left rtl:text-right text-gray-500 dark:text-gray-400">
      <thead class="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
      <tr>
        <th scope="col" class="px-6 py-3">
          ID
        </th>
        <th scope="col" class="px-6 py-3">
          Товар
        </th>
        <th scope="col" class="px-6 py-3">
          Валюта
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
          {{ item.name || 'не установлено' }}
        </td>
        <td class="px-6 py-4">
          {{ item.currency?.name || 'не установлено' }}
        </td>
      </tr>

      <tr v-else
          class="bg-white border-b dark:bg-gray-800 dark:border-gray-700"
      >
        <td class="px-6 py-4">
          no currency found
        </td>
      </tr>

      </tbody>
    </table>
  </div>
</template>

<style scoped>

</style>
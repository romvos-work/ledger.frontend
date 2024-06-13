<script lang="ts">
import {defineComponent} from 'vue'
import Datatable from '@/components/DataTable/Datatable.vue';
import axios from "axios";

export default defineComponent({
  name: "PageCurrency",
  components: {
    Datatable
  },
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
          axios.get('/api/currency/list', {})
              .then(response => {
                  this.items = response.data || [];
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
            NAME
          </th>
        </tr>
      </thead>
      <tbody>
        <tr v-if="items.length > 1"
            v-for="item in items"
            class="bg-white border-b dark:bg-gray-800 dark:border-gray-700"
        >
          <td class="px-6 py-4">
            {{ item.id || 'not set' }}
          </td>
          <td class="px-6 py-4">
            {{ item.name || 'not set' }}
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
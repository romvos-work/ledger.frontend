<script lang="ts">
import { defineComponent } from 'vue';
import axios from 'axios';
import SorterTrigger from "@components/DataTable/SorterTrigger.vue";
import LayoutPage from "@/layouts/LayoutPage.vue";

export default defineComponent({
  name: 'PageProducts',
  components: {
    LayoutPage,
    SorterTrigger
  },
  created() {
    this.getProducts();
  },
  data () {
    return {
      items: null,
      form: {
        name: null,
        measureType: null,
        measureSuffix: null,
        unitWeight: null,
      },
      filter: {
        id: null,
        name: null,
        measureType: null,
        measureSuffix: null,
        unitWeight: null,
      },
      sorter: {
        column: '',
        direction: '',
      },
      direction: {
        asc: 'asc',
        desc: 'desc',
      },
      timerSort: null,
    };
  },
  methods: {
    productDelete(id) {
      axios.post(`/api/product/${id}/delete`)
          .then(response => {
              if (response.status !== 200) {
                console.log('productDelete', response);
                return false;
              }
              this.getProducts();
          })
          .catch(error => { console.log('productDelete', error) });
    },
    getProducts() {
      axios.post('/api/product/list', {
            filter: this.filter,
            sorter: this.sorter,
          })
          .then(response => {
            if (response.status !== 200) {
              console.log(response);
              return false;
            }

            this.items = response.data.items;
          })
          .catch(error => { console.log(error) });
    },
    submitProduct() {
      const params = this.form;
      axios.post('/api/product/store', params)
          .then(response => {
            if (response.status !== 200) {
              console.log(response);
              return false;
            }

            this.getProducts();
          })
          .catch(error => { console.log(error) });
    },
  }
});
</script>

<template>
  <layout-page>
    <template #content>
      <div class="relative z-0 w-full mb-5 group ">
        <input
            v-model="form.name"
            type="text"
            class="block py-2.5 px-0 w-full text-sm text-gray-900 bg-transparent border-0 border-b-2 border-gray-300 appearance-none dark:text-white dark:border-gray-600 dark:focus:border-blue-500 focus:outline-none focus:ring-0 focus:border-blue-600 peer"
            placeholder="название"
            required
        />

        <div class="relative z-0 w-full mb-5 group">
          <select
              v-model="form.measureType"
              class="block py-2.5 px-0 w-full text-sm text-gray-900 bg-transparent border-0 border-b-2 border-gray-300 appearance-none dark:text-white dark:border-gray-600 dark:focus:border-blue-500 focus:outline-none focus:ring-0 focus:border-blue-600 peer"
              required
          >
            <option value="unit" selected>штучный</option>
            <option value="wieght">весовой</option>
          </select>
        </div>

        <div class="relative z-0 w-full mb-5 group">
          <select
              v-model="form.measureSuffix"
              class="block py-2.5 px-0 w-full text-sm text-gray-900 bg-transparent border-0 border-b-2 border-gray-300 appearance-none dark:text-white dark:border-gray-600 dark:focus:border-blue-500 focus:outline-none focus:ring-0 focus:border-blue-600 peer"
              placeholder="цена"
              required
          >
            <option value="шт" selected> шт </option>
            <option value="гр"> гр </option>
            <option value="мл"> мл </option>
          </select>
        </div>

        <div class="relative z-0 w-full mb-5 group">
          <input
              v-model="form.unitWeight"
              type="text"
              class="block py-2.5 px-0 w-full text-sm text-gray-900 bg-transparent border-0 border-b-2 border-gray-300 appearance-none dark:text-white dark:border-gray-600 dark:focus:border-blue-500 focus:outline-none focus:ring-0 focus:border-blue-600 peer"
              placeholder="вес"
          />
        </div>
        <div >
          <button @click="submitProduct()"
                  type="submit"
                  class="text-white bg-blue-700 hover:bg-blue-800 focus:ring-4 focus:outline-none focus:ring-blue-300 font-medium rounded-lg text-sm w-full sm:w-auto px-5 py-2.5 text-center dark:bg-blue-600 dark:hover:bg-blue-700 dark:focus:ring-blue-800">
            Добавить
          </button>
        </div>
      </div>

      <div class="relative overflow-x-auto">
        <table class="w-full text-sm text-left rtl:text-right text-gray-500 dark:text-gray-400">
          <thead class="text-xs text-gray-700 uppercase bg-blue-300 dark:bg-gray-700 dark:text-gray-400">
          <tr>
            <th scope="col" class="px-6 py-3">
              <sorter-trigger
                  v-model="sorter"
                  :column="'id'"
                  :title="'ID'"
                  @sorter-updated="getProducts"
              />
              <input v-model="filter.id" @change="getProducts" />
            </th>
            <th scope="col" class="px-6 py-3">
              <sorter-trigger
                  v-model="sorter"
                  :column="'name'"
                  :title="'Название'"
                  @sorter-updated="getProducts"
              />
              <input v-model="filter.name" @change="getProducts" />
            </th>
            <th scope="col" class="px-6 py-3">
              <sorter-trigger
                  v-model="sorter"
                  :column="'measureType'"
                  :title="'Тип'"
                  @sorter-updated="getProducts"
              />
              <input v-model="filter.measureType" @change="getProducts" /> </th>
            <th scope="col" class="px-6 py-3">
              <sorter-trigger
                  v-model="sorter"
                  :column="'measureSuffix'"
                  :title="'Суффикс'"
                  @sorter-updated="getProducts"
              />
              <input v-model="filter.measureSuffix" @change="getProducts" />  </th>
            <th scope="col" class="px-6 py-3">
              <sorter-trigger
                  v-model="sorter"
                  :column="'unitWeight'"
                  :title="'Вес'"
                  @sorter-updated="getProducts"
              />
              <input v-model="filter.unitWeight" @change="getProducts" />  </th>
            <th scope="col" class="px-6 py-3"> Действия </th>
          </tr>
          </thead>
          <tbody>
          <tr v-if="this.items?.length"
              v-for="item in this.items"
              class="bg-white border-b dark:bg-gray-800 dark:border-gray-700"
          >
            <td class="px-6 py-4"> {{ item.id || 'не установлено' }} </td>
            <td class="px-6 py-4"> {{ item.name || 'не установлено' }} </td>
            <td class="px-6 py-4"> {{ item.measureType || 'не установлено' }} </td>
            <td class="px-6 py-4"> {{ item.measureSuffix || 'не установлено' }} </td>
            <td class="px-6 py-4"> {{ item.unitWeight || 'не установлено' }} </td>
            <td class="px-6 py-4">

              <a :href="`/product/${item.id}/edit`" target="_blank" title="редактировать">
                <svg class="w-6 h-6 text-gray-800 dark:text-white" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 20 20">
                  <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 1v3m5-3v3m5-3v3M1 7h7m1.506 3.429 2.065 2.065M19 7h-2M2 3h16a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Zm6 13H6v-2l5.227-5.292a1.46 1.46 0 0 1 2.065 2.065L8 16Z"></path>
                </svg>
              </a>

              <i @click="productDelete(item.id)">
                <svg class="w-6 h-6 text-gray-800 dark:text-white" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
                  <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 7h14m-9 3v8m4-8v8M10 3h4a1 1 0 0 1 1 1v3H9V4a1 1 0 0 1 1-1ZM6 7h12v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V7Z"/>
                </svg>
              </i>
            </td>
          </tr>

          <tr v-else
              class="bg-white border-b dark:bg-gray-800 dark:border-gray-700"
          >
            <td class="px-6 py-4"> товаров не найдено </td>
          </tr>

          </tbody>
        </table>
      </div>
    </template>
  </layout-page>

</template>

<style scoped> </style>
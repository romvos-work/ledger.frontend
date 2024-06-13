<script lang="ts">
import {defineComponent} from 'vue';
import axios from 'axios';
import router from '@/router.ts';
import Autocomplete from '@components/Autocomplete/Autocomplete.vue';

export default defineComponent({
  name: 'EditBill',
  components: {
    Autocomplete
  },
  created() {
    this.getBill();
  },
  data () {
    return {
      bill: null,
      formItem: {
        billId: router.currentRoute.value.params.id,
        productId: null,
        amount: null,
        price: null,
        discount: null,
      },
      listProducts: null,
      listProductsMeta: null,
    };
  },
  methods: {
    getBill() {
      let id = router.currentRoute.value.params.id;
      if (!id) {
        console.log('invalid id', id);
        return false;
      }

      const params = {
        relations: [
            'shop',
            'items',
            'items.product',
        ],
      }
      axios.get(`/api/bills/${id}`, {params})
          .then(response => {
            this.bill = response.data;
          })
          .catch(error => {
            console.log(error);
          });
    },
    submitItem() {
      const params = this.formItem;
      axios.post('/api/bills/storeItem', params)
          .then(response => {
            if (response.status !== 200) {
              console.log(response);
              return false;
            }

            this.formItem.productId = null;
            this.getBill();
          })
          .catch(error => {
            console.log(error);
          });
    },
    getProducts(searchTerm) {
      const params = {
        filter: 'name',
        search: searchTerm,
      };
      axios.get('/api/product/list', {params})
          .then(response => {
            this.listProducts = response.data.items;
            this.listProductsMeta = response.data.meta;
          })
    },
    setProduct(productId) {
      console.log('setProduct', productId);
      this.formItem.productId = productId;
    },
  },
})
</script>

<template>


  <div class="p-5 bg-white dark:bg-gray-900 antialiased ">
    <div class="max-w-md mx-auto grid grid-cols-5 gap-5">
      <div >
        <autocomplete
            @search-changed="getProducts($event)"
            @value-selected="setProduct($event)"
            :item-name="'name'"
            :item-value="'id'"
            :items="listProducts"
            :items-meta="listProductsMeta"
        />
      </div>

      <div class="relative z-0 w-full mb-5 group">
        <input
            v-model="formItem.amount"
            type="text"
            class="block py-2.5 px-0 w-full text-sm text-gray-900 bg-transparent border-0 border-b-2 border-gray-300 appearance-none dark:text-white dark:border-gray-600 dark:focus:border-blue-500 focus:outline-none focus:ring-0 focus:border-blue-600 peer"
            placeholder="количество"
            required
        />
      </div>

      <div class="relative z-0 w-full mb-5 group">
        <input
            v-model="formItem.price"
            type="text"
            class="block py-2.5 px-0 w-full text-sm text-gray-900 bg-transparent border-0 border-b-2 border-gray-300 appearance-none dark:text-white dark:border-gray-600 dark:focus:border-blue-500 focus:outline-none focus:ring-0 focus:border-blue-600 peer"
            placeholder="цена"
            required
        />
      </div>

      <div class="relative z-0 w-full mb-5 group">
        <input
            v-model="formItem.discount"
            type="text"
            class="block py-2.5 px-0 w-full text-sm text-gray-900 bg-transparent border-0 border-b-2 border-gray-300 appearance-none dark:text-white dark:border-gray-600 dark:focus:border-blue-500 focus:outline-none focus:ring-0 focus:border-blue-600 peer"
            placeholder="скидка"
        />
      </div>

      <div >
        <button
            @click="submitItem()"
            type="submit"
            class="text-white bg-blue-700 hover:bg-blue-800 focus:ring-4 focus:outline-none focus:ring-blue-300 font-medium rounded-lg text-sm w-full sm:w-auto px-5 py-2.5 text-center dark:bg-blue-600 dark:hover:bg-blue-700 dark:focus:ring-blue-800">
          Добавить
        </button>
      </div>
    </div>

    <div class="relative overflow-x-auto">
      <table class="w-full text-sm text-left rtl:text-right text-gray-500 dark:text-gray-400">
        <thead class="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
        <tr>
          <th scope="col" class="px-6 py-3">
            Товар
          </th>
          <th scope="col" class="px-6 py-3">
            Цена
          </th>
        </tr>
        </thead>
        <tbody>
        <tr v-if="this.bill?.items.length > 1"
            v-for="(item, index) in this.bill.items"
            class="bg-white border-b dark:bg-gray-800 dark:border-gray-700 grid grid-cols-7 gap-2"
        >
          <div class="col-span-1">{{ index }}</div>
          <div class="col-span-4 px-6">
            {{ item.product?.name || 'не установлено' }}
          </div>
          <div class="col-span-1 text-right">
            {{ item.priceTotal || 'не установлено' }}
          </div>
          <div class="col-span-6 text-right ">
            {{ item.amount.toFixed(3) || 'не установлено' }}
            x
            {{ item.price.toFixed(2) }}
            <span v-if="item.discount">-{{ item.discount}}%</span>
          </div>

        </tr>

        <tr v-else
            class="bg-white border-b dark:bg-gray-800 dark:border-gray-700"
        >
          <td class="px-6 py-4">
            товары отсутствуют
          </td>
        </tr>

        </tbody>
      </table>
    </div>
  </div>

</template>

<style scoped>

</style>
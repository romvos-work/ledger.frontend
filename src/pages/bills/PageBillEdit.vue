<script lang="ts">
import { defineComponent } from 'vue';
import axios from 'axios';
import router from '@/router.ts';
import Autocomplete from '@components/Autocomplete/Autocomplete.vue';
import TagEdit from "@pages/bills/TagEdit.vue";
import LayoutPage from "@/layouts/LayoutPage.vue";
import CommentEdit from "@pages/bills/CommentEdit.vue";

export default defineComponent({
  name: 'PageBillEdit',
  components: {
    CommentEdit,
    LayoutPage,
    TagEdit,
    Autocomplete
  },
  created() {
    this.getBill();
  },
  data () {
    return {
      bill: null,
      formItem: {
        name: '',
        billId: router.currentRoute.value.params.id,
        productId: null,
        amount: 1,
        price: null,
        discount: null,
      },
      filterItems: null,
      listItems: null,
      listProducts: null,
      listProductsMeta: null,
      sorter: {
        column: null,
        direction: null,
      },
      tagEditShow: false,
      tagEditIdx: null,
      tagEditItem: {},
      tagEditTags: null,
      commentEditItem: null,
      commentEditShow: false,
      commentEditIndex: null,
      commentEditTimer: null,
    };
  },
  methods: {
    filterBillItems() {
      console.log('filterItems', this.filterItems);

      if (!this.filterItems) {
        this.listItems = this.bill?.items;
        return false;
      }

      this.listItems = this.bill.items.filter(itm => itm.product?.name.includes(this.filterItems));
    },
    itemRemove(item, index) {
      axios.post(`/api/bill-item/${item.id}/delete`)
          .then(response => {
            if (response.status !== 200) {
              console.log('itemRemove', response);
              return false;
            }
            this.bill = response.data;
            this.listItems = this.bill?.items || null;
          })
          .catch(error => { console.log('itemRemove', error) });
    },
    commentEditInit(item, index, show) {
      this.commentEditItem = item;
      this.commentEditShow = true;
      this.commentEditIndex = index;
    },
    commentChange(event) {
      console.log('commentChange ', event);
      axios.post(`/api/bill-item/${event.billItemId}/set-comment`, { comment: event.commentNew })
          .then(response => {
            if (response.status === 200) {
              this.bill.items[event.idx].comment = response.data.comment;
            } else {
              console.log('commentChange failed', response);
            }
          })
          .catch(error => { console.log('commentChange', error) });
    },
    tagEditInit(item, index) {
      this.tagEditItem = item;
      this.tagEditIdx = index;
      this.tagEditShow = true;
    },
    getTags(tagName) {
      console.log('getTags', tagName);
      axios.post('/api/tags/list', {
            filter: {name: tagName},
          })
          .then(response => { this.tagEditTags = response.data })
          .catch(error => { console.log('getTags', error) });
    },
    tagAdd(event) {
      axios.post(`/api/bill-item/${event.billItem.id}/tag-add`, { tagId: event.tag.id })
          .then(response => {
            this.bill.items[event.idx] = response.data
            this.tagEditInit(this.bill.items[event.idx], event.idx);
          })
          .catch(error => { console.log('tagAdd', error) });
    },
    tagRemove(event) {
      axios.post(`/api/bill-item/${event.billItem.id}/tag-remove`, { tagId: event.tag.id })
          .then(response => {
            if (response.data?.id) {
              this.bill.items[event.idx] = response.data
              this.tagEditInit(this.bill.items[event.idx], event.idx);
            } else {
              console.log('tagRemove', response);
            }
          })
          .catch(error => { console.log('tagAdd', error) });
    },
    formClear() {
      this.formItem.name = '';
      this.formItem.productId = null;
      this.formItem.amount = 1;
      this.formItem.discount = null;
      this.formItem.price = null;
    },
    getBill() {
      let id = router.currentRoute.value.params.id;
      if (!id) {
        console.log('invalid id', id);
        return false;
      }

      const params = {
        relations: [
            'shop',
            'shop.currency',
            'items',
            'items.product',
            'items.tags',
        ],
      }
      axios.get(`/api/bills/${id}`, {params})
          .then(response => {
            this.bill = response.data;
            this.listItems = this.bill.items;
          })
          .catch(error => { console.log(error) });
    },
    submitItem() {
      const params = this.formItem;
      axios.post('/api/bills/storeItem', params)
          .then(response => {
            if (response.status !== 200) {
              console.log(response);
              return false;
            }

            this.formClear();

            this.bill = response.data;
            this.listItems = this.bill.items;
          })
          .catch(error => { console.log(error) });
    },
    getProducts(searchTerm) {
      const params = {
        filter: {
          name: searchTerm
        },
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
  <layout-page>
    <template #content>
    <div class="p-5 bg-white dark:bg-gray-900 antialiased ">
      <div class="max-w-l mx-auto grid grid-cols-5 gap-5">
        <div >
          <autocomplete
              @search-changed="getProducts($event)"
              @value-selected="setProduct($event)"
              v-model="formItem.name"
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

      <div class="container-bill text-left">
        <p>магазин: {{ bill?.shop?.name || 'не найден' }}</p>
        <p>валюта: {{ bill?.shop?.currency?.name || 'не найдена' }}</p>
        <p>дата: {{ bill?.purchasedAt.split(' ')[0] || 'не найден' }}</p>
        <hr />
        <p class="font-bold">итого: {{ bill?.total.toFixed(2) || 'не найдено' }}</p>
      </div>

      <div class="relative overflow-x-auto">
        <table class="w-full text-sm text-left rtl:text-right text-gray-500 dark:text-gray-400">
          <thead class="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
            <tr>
              <th scope="col" class="px-6 py-3"> ID </th>
              <th scope="col" class="px-6 py-3">
                Товар
                <input
                  v-model="filterItems"
                  @change="filterBillItems"
                />
              </th>
              <th scope="col" class="px-6 py-3"> Цена </th>
              <th scope="col" class="px-6 py-3"> Действия </th>
            </tr>
          </thead>
          <tbody >
            <div class="container-rows w-full">
              <tr v-if="listItems?.length > 0"
                  v-for="(item, index) in listItems"
                  class="bg-white border-b dark:bg-gray-800 dark:border-gray-700 grid grid-cols-7 gap-2"
              >
                <td><div class="col-span-1"> {{ index }} </div></td>
                <td class="col-span-4 px-6">
                  <a :href="`/product/${item.product.id}/edit`" target="_blank">
                    {{ item.product?.name || 'не установлено' }}
                  </a>
                </td>
                <td class="col-span-1 text-right">
                  <span class="font-bold"> {{ item.priceTotal?.toFixed(2) || 'не установлено' }} </span>
                  <div class="col-span-6 text-right ">
                    {{ item.amount.toFixed(3) || 'не установлено' }} x {{ item.price.toFixed(2) }}
                    <span v-if="item.discount">-{{ item.discount}}%</span>
                  </div>
                </td>
                <td>
                  <i @click="itemRemove(item, index)" title="удалить">
                    <svg class="w-6 h-6 text-gray-800 dark:text-white" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
                      <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 7h14m-9 3v8m4-8v8M10 3h4a1 1 0 0 1 1 1v3H9V4a1 1 0 0 1 1-1ZM6 7h12v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V7Z"/>
                    </svg>
                  </i>
                  <i @click="tagEditInit(item, index)" title="редактировать тэги">
                    <svg class="w-6 h-6 text-gray-800 dark:text-white" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 14 20">
                      <path d="M13 20a1 1 0 0 1-.64-.231L7 15.3l-5.36 4.469A1 1 0 0 1 0 19V2a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v17a1 1 0 0 1-1 1Z"></path>
                    </svg>
                  </i>
                  <i @click="commentEditInit(item, index, true)" title="добавить комментарий">
                    <svg class="w-6 h-6 text-gray-800 dark:text-white" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 20 20">
                      <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 1v3m5-3v3m5-3v3M1 7h7m1.506 3.429 2.065 2.065M19 7h-2M2 3h16a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Zm6 13H6v-2l5.227-5.292a1.46 1.46 0 0 1 2.065 2.065L8 16Z"></path>
                    </svg>
                  </i>
                </td>
              </tr>

              <tr v-else class="bg-white border-b dark:bg-gray-800 dark:border-gray-700">
                <td class="px-6 py-4"> товары отсутствуют </td>
              </tr>
            </div>
          </tbody>
        </table>
      </div>
    </div>

    <tag-edit
      :show="tagEditShow"
      :bill-item="tagEditItem"
      :tags="tagEditTags"
      :index="tagEditIdx"
      @change-tag-name="getTags($event)"
      @tag-add="tagAdd($event)"
      @tag-remove="tagRemove($event)"
    />

    <comment-edit
        :show="commentEditShow"
        :bill-item="commentEditItem"
        :index="commentEditIndex"
        @comment-change="commentChange"
    />
    </template>
  </layout-page>
</template>

<style scoped>
.container-rows {
  height: 500px !important;
  overflow: hidden;
  overflow-y: scroll;
}
</style>
<script lang="ts">
import {defineComponent} from 'vue'
import axios from 'axios';
import router from '@/router.ts';
import TagEdit from "@pages/bills/TagEdit.vue";
import LayoutPage from "@/layouts/LayoutPage.vue";

export default defineComponent({
  name: 'PageProductEdit',
  components: {LayoutPage, TagEdit},
  created() {
    this.getProduct();
  },
  data() {
    return {
      tags: null,
      tagsProduct: null,
      tagName: null,
      product: {
        name: null,
        measureType: null,
        measureSuffix: null,
        unitWeight: null,
      },
      tagEditShow: false,
      tagEditBill: null,
    };
  },
  methods: {
    tagRemove(tag) {
      axios.post(`/api/product/${this.product?.id}/tag-remove`, {tagId: tag.id})
          .then(response => { this.product = response.data })
          .catch(error => { console.log('updateTag', error) });
    },
    tagAdd(tag) {
      console.log('updateTag', tag);
      axios.post(`/api/product/${this.product?.id}/tag-add`, {tagId: tag.id})
          .then(response => { this.product = response.data })
          .catch(error => { console.log('updateTag', error) });
    },
    getTags() {
      axios.post('/api/tags/list', {
            filter: { name: this.tagName},
            sorter: { column: 'name'},
          })
          .then(response => { this.tags = response.data })
          .catch(error => { console.log('getTags', error) });
    },
    getProduct() {
      axios.post(`/api/product/${router.currentRoute.value.params.id}`, {relations: 'tags'})
          .then(response => { this.product = response.data })
          .catch(error => { console.log('getProduct', error) });
    },
    update() {
      console.log('update', this.product);
      axios.post(`/api/product/${router.currentRoute.value.params.id}/update`, this.product)
          .then(response => { this.product = response.data })
          .catch(error => { console.log('update', error) });
    }
  },
});
</script>

<template>
  <layout-page>
    <template #content>

      <form @submit.prevent="update"
            class="max-w-sm mx-auto"
      >
        <div class="mb-5">
          <label for="name" class="block mb-2 text-sm font-medium text-gray-900 dark:text-white"> Название </label>
          <input v-model="product.name"
                 id="name"
                 class="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
          />
        </div>
        <div class="mb-5">
          <label for="type" class="block mb-2 text-sm font-medium text-gray-900 dark:text-white"> Тип </label>
          <select v-model="product.measureType"
                  id="type"
                  class="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
          >
            <option>unit</option>
            <option>weight</option>
          </select>
        </div>

        <div class="mb-5">
          <label for="suffix" class="block mb-2 text-sm font-medium text-gray-900 dark:text-white"> Суффикс </label>
          <select v-model="product.measureSuffix"
                  id="suffix"
                  class="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
          >
            <option>шт</option>
            <option>гр</option>
            <option>мл</option>
          </select>
        </div>
        <div class="mb-5">
          <label for="weight" class="block mb-2 text-sm font-medium text-gray-900 dark:text-white"> Вес </label>
          <input v-model="product.unitWeight"
                 id="weight"
                 class="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
          />
        </div>
        <button type="submit">сохранить</button>
      </form>

      <div class="max-w-sm mx-auto">
        <div class="mb-5">
          <input v-model="tagName"
                 @change="getTags"
                 class="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
          />
        </div>
        <div class="mb-5">
          <button v-if="product.tags?.length > 0" v-for="tagAssigned in product.tags"
                  class="tag-button text-white bg-green-700 hover:bg-green-800 focus:ring-4 focus:outline-none focus:ring-green-300 font-medium rounded-lg text-sm w-full sm:w-auto px-5 py-2.5 text-center dark:bg-green-600 dark:hover:bg-green-700 dark:focus:ring-green-800"
                  @click="tagRemove(tagAssigned)"
          >
            {{ tagAssigned?.name || 'неизвестный тэг' }}
          </button>
          <button v-if="tags?.length > 0" v-for="tag in tags"
                  @click="tagAdd(tag)"
                  class="tag-button text-white bg-blue-700 hover:bg-blue-800 focus:ring-4 focus:outline-none focus:ring-blue-300 font-medium rounded-lg text-sm w-full sm:w-auto px-5 py-2.5 text-center dark:bg-blue-600 dark:hover:bg-blue-700 dark:focus:ring-blue-800"
          >
            {{ tag?.name || 'неизвестный тэг' }}
          </button>
        </div>
      </div>

    </template>
  </layout-page>
</template>

<style scoped>

.tag-button {
  margin-top: 5px;
  margin-left: 5px;
}
</style>
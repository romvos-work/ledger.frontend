<script lang="ts">
import {defineComponent} from 'vue'
import axios from "axios";
import router from "@/router.ts";
import LayoutPage from "@/layouts/LayoutPage.vue";

export default defineComponent({
  name: 'PageTagEdit',
  components: {LayoutPage},
  props: {},
  data() {
    return {
      tag: null,
    };
  },
  created() {
    this.getTag();
  },
  methods: {
    getTag() {
      axios.get(`/api/tags/${router.currentRoute.value.params.id}`)
          .then(response => { this.tag = response.data })
          .catch(error => { console.log('getProduct', error) });
    },
    update() {
      console.log('update', this.product);
      axios.post(`/api/tags/${router.currentRoute.value.params.id}/update`, this.tag)
          .then(response => { this.tag = response.data })
          .catch(error => { console.log('update', error) });
    }
  },
})
</script>

<template>
  <layout-page>
    <template #content>

      <form @submit.prevent="update" class="max-w-sm mx-auto">
        <div class="mb-5">
          <label for="name" class="block mb-2 text-sm font-medium text-gray-900 dark:text-white"> Название </label>
          <input v-model="tag.name"
                 id="name"
                 class="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
          />
        </div>
        <button type="submit">сохранить</button>
      </form>

    </template>
  </layout-page>
</template>

<style scoped>

</style>
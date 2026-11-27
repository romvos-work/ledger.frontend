<script lang="ts">
import {defineComponent} from 'vue'
import axios from 'axios';
import SorterTrigger from "@components/DataTable/SorterTrigger.vue";
import LayoutPage from "@/layouts/LayoutPage.vue";
import {api} from "@/utils/api.ts";

export default defineComponent({
  name: 'PageTags',
  components: {LayoutPage, SorterTrigger},
  created() {
    this.getTags();
  },
  data() {
    return {
      tags: null,
      form: {
        name: '',
      },
      filter: {
        id: null,
        name: null,
      },
      sorter: {
        column: null,
        direction: null,
      },
    };
  },
  methods: {
    getTags() {
      api.post('/api/tags/list', {
            filter: this.filter,
            sorter: this.sorter,
          })
          .then(response => { this.tags = response.data })
          .catch(error => { console.log('getTags', error) });
    },
    // getTags() {
    //   axios.post('/api/tags/list', {
    //         filter: this.filter,
    //         sorter: this.sorter,
    //       })
    //       .then(response => { this.tags = response.data })
    //       .catch(error => { console.log('getTags', error) });
    // },
    submit() {
      axios.post('/api/tags/store', this.form)
          .then(response => {
            if (response.status !== 200) {
              console.log(response);
              return false;
            }
            this.getTags()
          })
          .catch(error => { console.log('submit', error) });
    },
  }
})
</script>

<template>
  <layout-page >
    <template #content>
      <div class="flex flex-wrap -mx-3 mb-2">
        <div class="w-full md:w-1/3 px-3 mb-6 md:mb-0">

          <div class="relative">
            <div class="gray inset-y-0 right-0 flex items-center px-2 text-gray-700">
              <label class="block uppercase tracking-wide text-gray-700 text-xs font-bold mb-2" for="grid-city">
                Тэг
              </label>
              <input
                  v-model="form.name"
                  placeholder="название"
                  type="text"  />
            </div>
          </div>
        </div>
        <div class="w-full md:w-1/3 px-3 mb-6 md:mb-0">
          <div class="md:w-2/3">
            <button
                @click="submit()"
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
            <sorter-trigger
              v-model="sorter"
              :column="'id'"
              :title="'ID'"
              @sorter-updated="getTags"
            />
            <input v-model="filter.id" @change="getTags" />
          </th>
          <th scope="col" class="px-6 py-3">
            <sorter-trigger
              v-model="sorter"
              :column="'name'"
              :title="'Название'"
              @sorter-updated="getTags"
            />
            <input v-model="filter.name" @change="getTags" />
          </th>
        </tr>
        </thead>
        <tbody>
        <tr v-if="tags?.length"
            v-for="tag in tags"
            class="bg-white border-b dark:bg-gray-800 dark:border-gray-700"
        >
          <td class="px-6 py-4"> {{ tag.id || 'не установлено' }} </td>
          <td class="px-6 py-4"> {{ tag.name || 'не установлено' }} </td>
          <td class="px-6 py-4">
            <div class="w-full md:w-1/3 px-3 mb-6 md:mb-0">
              <div class="md:w-2/3">
                <a :href="`/tags/${tag.id}/edit`"
                   class="shadow bg-green-500 hover:bg-green-700 focus:shadow-outline focus:outline-none text-white font-bold py-2 px-4 rounded" >
                  редактировать
                </a>
              </div>
            </div>
          </td>
        </tr>

        <tr v-else
            class="bg-white border-b dark:bg-gray-800 dark:border-gray-700"
        >
          <td class="px-6 py-4">
            тэгов не найдено
          </td>
        </tr>

        </tbody>
      </table>
    </div>
    </template>
  </layout-page>
</template>

<style scoped>

</style>
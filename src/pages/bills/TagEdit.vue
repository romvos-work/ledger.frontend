<script lang="ts">
import {defineComponent} from 'vue'

export default defineComponent({
  name: 'TagEdit',
  components: {},
  emits: ['change-tag-name', 'tag-add', 'tag-remove'],
  props: {
    billItem: {
      type: Object,
      default: {},
    },
    tags: null,
    show: {
      type: Boolean,
      default: false,
    },
    index: {
      type: Object,
      default: null,
    },
  },
  data() {
    return {
      tagName: null,
    };
  },
})
</script>

<template>
      <div v-show="show" class="max-w-sm mx-auto">
        <div class="mb-5">
          Тэг
          <input v-model="tagName"
                 @change="$emit('change-tag-name', tagName)"
                 class="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
          />
        </div>
        <div class="mb-5">
        <button v-if="billItem.tags?.length > 0" v-for="tagAssigned in billItem.tags"
                class="tag-button text-white bg-green-700 hover:bg-green-800 focus:ring-4 focus:outline-none focus:ring-green-300 font-medium rounded-lg text-sm w-full sm:w-auto px-5 py-2.5 text-center dark:bg-green-600 dark:hover:bg-green-700 dark:focus:ring-green-800"
                @click="$emit('tag-remove', {tag: tagAssigned, billItem: billItem, idx: index})"
        >
          {{ tagAssigned?.name || 'неизвестный тэг' }}
        </button>
        <button v-if="tags?.length > 0" v-for="tag in tags"
                @click="$emit('tag-add', {tag: tag, billItem: billItem, idx: index})"
                class="tag-button text-white bg-blue-700 hover:bg-blue-800 focus:ring-4 focus:outline-none focus:ring-blue-300 font-medium rounded-lg text-sm w-full sm:w-auto px-5 py-2.5 text-center dark:bg-blue-600 dark:hover:bg-blue-700 dark:focus:ring-blue-800"
        >
          {{ tag?.name || 'неизвестный тэг' }}
        </button>
      </div>
    </div>

</template>

<style scoped>
.tag-button {
  margin-top: 5px;
  margin-left: 5px;
}
</style>
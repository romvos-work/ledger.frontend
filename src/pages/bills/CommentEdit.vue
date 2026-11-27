<script lang="ts">
import {defineComponent} from 'vue'

export default defineComponent({
  name: 'CommentEdit',
  components: {},
  emits: ['comment-change'],
  props: {
    billItem: {
      type: Object,
      default: {},
    },
    show: {
      type: Boolean,
      default: false,
    },
    index: {
      type: Number,
      default: null,
    },
  },
  methods: {
    emitByTimeout(event) {
      console.log('emitByTime');
        clearTimeout(this.timer);
        this.timer = setTimeout(() => {
          console.log('lets emit');
          this.$emit('comment-change', event);
        }, 300);
    },
  },
  data() {
    return {
      comment: null,
      timer: null,
    };
  },
})
</script>

<template>
      <div v-show="show" class="max-w-sm mx-auto">
        <div class="mb-5">
          Коммент: {{ billItem?.comment || 'пустой' }}
          <textarea v-model="comment"
                 @change="emitByTimeout({
                   billItemId: billItem.id,
                   commentNew: comment,
                   idx: index
                 })"
                 rows="3"
                 class="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
          />
        </div>
      <hr>
    </div>

</template>

<style scoped>
.tag-button {
  margin-top: 5px;
  margin-left: 5px;
}
</style>
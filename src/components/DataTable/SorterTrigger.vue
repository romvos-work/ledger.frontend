<script lang="ts">
import { defineComponent } from 'vue';

export default defineComponent({
  name: 'SorterTrigger',
  emits: ['sorter-updated'],
  props: {
    modelValue: {
      type: Object,
      default: null,
    },
    title: {
      type: String,
      default: '',
    },
    column : {
      type: String,
      default: '',
    },
  },
  data() {
    return {
      direction: {
        asc: 'asc',
        desc: 'desc',
      },
    };
  },
  methods: {
    updateSorter() {
      if (
          !this.modelValue.column
          || this.modelValue.column !== this.column
      ) {
        this.modelValue.column = this.column;
        this.modelValue.direction = this.direction.asc;

        this.$emit('sorter-updated');
        return false;
      }

      switch (this.modelValue.direction) {
        case null:
          this.modelValue.direction = this.direction.asc;
          break;
        case this.direction.asc:
          this.modelValue.direction = this.direction.desc;
          break;
        case this.direction.desc:
          this.modelValue.column = '';
          this.modelValue.direction = null;
          break;
        default: break;
      }

      this.$emit('sorter-updated');
    },
  },
});

</script>

<template>
  <span @click="updateSorter" >
    {{ title }}
    <i :class="{
      arrow: modelValue.column === column,
      up: modelValue.direction === direction.asc,
      down: modelValue.direction === direction.desc,
    }" class="container-arrow" />
  </span>
</template>

<style scoped>
.container-arrow {
  margin-left: 5px;
  padding: 5px;
}

.arrow {
  border: solid black;
  border-width: 0 3px 3px 0;
  display: inline-block;
  padding: 3px;
}

.up {
  transform: rotate(-135deg);
  -webkit-transform: rotate(-135deg);
}

.down {
  transform: rotate(45deg);
  -webkit-transform: rotate(45deg);
}
</style>
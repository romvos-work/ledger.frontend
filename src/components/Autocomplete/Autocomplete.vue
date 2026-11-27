<script lang="ts">
import { defineComponent, type PropType } from 'vue';

type Suggestion = Record<string, string | number>;

export default defineComponent({
  name: 'Autocomplete',
  emits: ['update:modelValue', 'value-selected', 'search-changed'],
  props: {
    modelValue: { type: String, default: '' },
    labelText: { type: String, default: 'Товар' },
    itemName: { type: String, default: 'name' },
    itemValue: { type: String, default: 'id' },
    items: { type: Array as PropType<Suggestion[]>, default: () => [] },
    itemsMeta: { type: Object as PropType<{ total?: number } | null>, default: null },
  },
  data() {
    return {
      itemHighlighted: 0,
      visible: false,
      timer: undefined as number | undefined,
    };
  },
  beforeUnmount() {
    window.clearTimeout(this.timer);
  },
  methods: {
    onInput(event: Event) {
      const value = (event.target as HTMLInputElement).value;
      this.$emit('update:modelValue', value);
      this.$emit('value-selected', null);
      this.visible = true;
      this.itemHighlighted = 0;
      window.clearTimeout(this.timer);
      this.timer = window.setTimeout(() => this.$emit('search-changed', value), 250);
    },
    onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        this.visible = false;
        return;
      }
      if (!this.visible || !this.items?.length) return;

      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        const step = event.key === 'ArrowDown' ? 1 : -1;
        this.itemHighlighted = Math.max(0, Math.min(this.itemHighlighted + step, this.items.length - 1));
      } else if (event.key === 'Enter') {
        event.preventDefault();
        this.choose(this.items[this.itemHighlighted]);
      }
    },
    choose(item: Suggestion) {
      window.clearTimeout(this.timer);
      this.visible = false;
      this.$emit('update:modelValue', String(item[this.itemName]));
      this.$emit('value-selected', item[this.itemValue]);
    },
  },
});
</script>

<template>
  <div class="relative min-w-0">
    <label class="grid gap-1.5">
      {{ labelText }}
      <input
        :value="modelValue"
        type="text"
        autocomplete="off"
        placeholder="Начните вводить название"
        @input="onInput"
        @focus="visible = true"
        @blur="visible = false"
        @keydown="onKeyDown"
      />
    </label>
    <ul
      v-if="visible && items?.length"
      class="suggestions"
      aria-label="Подходящие товары"
    >
      <li v-for="(item, index) in items" :key="item[itemValue]">
        <button
          class="suggestion"
          :class="{ highlighted: index === itemHighlighted }"
          type="button"
          tabindex="-1"
          @mousedown.prevent
          @click="choose(item)"
        >
          {{ item[itemName] }}
        </button>
      </li>
      <li v-if="itemsMeta?.total" class="px-2 py-1 text-xs text-[var(--muted)]">Найдено: {{ itemsMeta.total }}</li>
    </ul>
  </div>
</template>

<style scoped>
.suggestions {
  position: absolute;
  z-index: 10;
  inset-inline: 0;
  top: calc(100% + 0.25rem);
  max-height: 15rem;
  overflow-y: auto;
  padding: 0.25rem;
  border: 1px solid var(--line);
  border-radius: 0.375rem;
  background: var(--sheet);
  box-shadow: 0 4px 8px rgb(15 23 42 / 12%);
}

.suggestion {
  width: 100%;
  padding: 0.375rem 0.5rem;
  border-radius: 0.25rem;
  background: transparent;
  color: var(--text);
  text-align: start;
}

.suggestion:hover,
.highlighted {
  background: var(--action-hover);
}
</style>

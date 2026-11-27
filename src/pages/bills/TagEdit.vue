<script lang="ts">
import { defineComponent, type PropType } from 'vue';

interface Tag {
  id: number;
  name: string;
}

export default defineComponent({
  name: 'TagEdit',
  emits: ['change-tag-name', 'tag-add', 'tag-remove'],
  props: {
    billItem: {
      type: Object as PropType<{ id: number; tags?: Tag[] }>,
      required: true,
    },
    tags: {
      type: Array as PropType<Tag[]>,
      default: () => [],
    },
  },
  data() {
    return { tagName: '' };
  },
  computed: {
    suggestedTags(): Tag[] {
      return this.tags.filter(tag => !this.billItem.tags?.some(assigned => assigned.id === tag.id));
    },
  },
});
</script>

<template>
  <div class="grid gap-3">
    <label class="grid gap-1.5 text-sm font-semibold text-[var(--muted)]">
      Поиск по названию тега
      <input
        v-model="tagName"
        type="search"
        placeholder="Например, продукты"
        @input="$emit('change-tag-name', ($event.target as HTMLInputElement).value)"
      />
    </label>
    <div v-if="billItem.tags?.length">
      <h3 class="mb-1.5 text-sm font-medium text-[var(--muted)]">Добавленные</h3>
      <div class="tag-list">
        <button
          v-for="tag in billItem.tags"
          :key="tag.id"
          type="button"
          :aria-label="`Удалить тег: ${tag.name}`"
          @click="$emit('tag-remove', { tag, billItem })"
        >
          {{ tag.name }} <span aria-hidden="true">×</span>
        </button>
      </div>
    </div>
    <div v-if="suggestedTags.length">
      <h3 class="mb-1.5 text-sm font-medium text-[var(--muted)]">Подходящие теги</h3>
      <div class="tag-list">
        <button
          v-for="tag in suggestedTags"
          :key="tag.id"
          type="button"
          :aria-label="`Добавить тег: ${tag.name}`"
          @click="$emit('tag-add', { tag, billItem })"
        >
          <span aria-hidden="true">+</span> {{ tag.name }}
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.tag-list {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.375rem;
}

.tag-list button {
  max-width: 100%;
  min-height: 2rem;
  padding: 0.25rem 0.625rem;
  border: 1px solid var(--line);
  border-radius: 0.375rem;
  background: var(--sheet);
  color: var(--text);
  font-size: 0.875rem;
  overflow-wrap: anywhere;
}

.tag-list button:hover {
  background: var(--action-hover);
}
</style>

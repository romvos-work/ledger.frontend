<script lang="ts">
import {defineComponent} from 'vue'
import axios from 'axios';
import SorterTrigger from "@components/DataTable/SorterTrigger.vue";
import {api} from "@/utils/api.ts";

interface Tag {
  id: number;
  name: string;
}

export default defineComponent({
  name: 'PageTags',
  components: {SorterTrigger},
  created() {
    this.getTags();
  },
  data() {
    return {
      tags: [] as Tag[],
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
      api.post<Tag[]>('/api/tags/list', {
            filter: this.filter,
            sorter: this.sorter,
          })
          .then(response => { this.tags = response.data ?? [] })
          .catch(error => { console.log('getTags', error) });
    },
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
  <form aria-labelledby="tag-form-title" @submit.prevent="submit">
    <h2 id="tag-form-title" class="mb-4 text-lg font-semibold text-slate-800 dark:text-slate-200">Добавить тег</h2>

    <div class="tag-form-fields">
      <label class="grid min-w-0 gap-1.5 text-sm font-semibold text-slate-600 dark:text-slate-300">
        Название тега
        <input v-model="form.name" class="tag-input" type="text" required />
      </label>
      <button class="tag-submit" type="submit">Добавить</button>
    </div>
  </form>

  <div class="table-scroll" role="region" tabindex="0" aria-label="Таблица тегов">
    <table class="tags-table" aria-label="Теги">
      <thead>
        <tr>
          <th scope="col" class="w-24">
            <SorterTrigger v-model="sorter" column="id" title="ID" @sorter-updated="getTags" />
            <input v-model="filter.id" class="tag-input column-filter" size="1" aria-label="Фильтр по ID" @change="getTags" />
          </th>
          <th scope="col">
            <SorterTrigger v-model="sorter" column="name" title="Название" @sorter-updated="getTags" />
            <input v-model="filter.name" class="tag-input column-filter" size="1" aria-label="Фильтр по названию" @change="getTags" />
          </th>
          <th scope="col" class="w-px">Действия</th>
        </tr>
      </thead>
      <tbody v-if="tags.length">
        <tr v-for="tag in tags" :key="tag.id">
          <td class="tabular-nums">{{ tag.id }}</td>
          <td class="break-words">{{ tag.name || '—' }}</td>
          <td>
            <RouterLink
              :to="`/tags/${tag.id}/edit`"
              class="row-action"
              title="Редактировать"
              :aria-label="`Редактировать тег: ${tag.name}`"
            >
              <svg class="size-[1.125rem]" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 20 20">
                <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 1v3m5-3v3m5-3v3M1 7h7m1.506 3.429 2.065 2.065M19 7h-2M2 3h16a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Zm6 13H6v-2l5.227-5.292a1.46 1.46 0 0 1 2.065 2.065L8 16Z" />
              </svg>
            </RouterLink>
          </td>
        </tr>
      </tbody>
      <tbody v-else>
        <tr>
          <td colspan="3" class="empty-state">Тегов не найдено</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
.tag-form-fields {
  @apply grid items-end gap-3.5;
}

.tag-input {
  @apply w-full min-w-0 rounded-md border px-2.5 py-2 text-sm font-normal text-slate-800 dark:text-slate-200;
  min-height: 2.625rem;
  border-color: #aebbc9;
  background: var(--sheet);
}

.tag-submit {
  @apply rounded-md px-[1.125rem] py-2 text-sm font-semibold text-white;
  min-height: 2.625rem;
  background: #234d73;
}

.tag-submit:hover {
  background: #183f60;
}

.tag-input:focus-visible,
.tag-submit:focus-visible,
.row-action:focus-visible,
.table-scroll:focus-visible {
  @apply outline outline-2 outline-offset-2 outline-blue-700 dark:outline-blue-300;
}

.table-scroll {
  @apply mt-6 overflow-x-auto rounded-lg border;
  border-color: var(--line);
}

.tags-table {
  @apply w-full text-sm text-slate-800 dark:text-slate-200;
}

.tags-table th,
.tags-table td {
  @apply px-3.5 py-2.5 text-start;
}

.tags-table th {
  @apply bg-slate-100 align-top font-semibold text-slate-600 dark:bg-[#222d3c] dark:text-slate-300;
  font-size: 0.8125rem;
}

.tags-table :deep(th > span) {
  @apply cursor-pointer whitespace-nowrap;
}

.tags-table :deep(.arrow) {
  border-color: currentColor;
}

.column-filter {
  @apply mt-1.5 block min-w-12 rounded px-1.5 py-1;
  min-height: 0;
  border-color: var(--line);
}

.tags-table td {
  border-top: 1px solid var(--line);
}

.tags-table tbody tr:hover {
  @apply bg-slate-50 dark:bg-[#1d2837];
}

.row-action {
  @apply inline-grid size-9 place-items-center rounded-md text-slate-600 hover:bg-[#eaf1f7] hover:text-slate-800 dark:text-slate-300 dark:hover:bg-[#293b51] dark:hover:text-slate-100;
}

.tags-table .empty-state {
  @apply p-6 text-center text-slate-600 dark:text-slate-300;
}

@media (min-width: 40rem) {
  .tag-form-fields {
    grid-template-columns: minmax(0, 24rem) auto;
    justify-content: start;
  }
}

@media (prefers-color-scheme: dark) {
  .tag-input:not(.column-filter) {
    border-color: #63768d;
  }

  .tag-submit {
    background: #305d88;
  }

  .tag-submit:hover {
    background: #3b6b99;
  }
}
</style>

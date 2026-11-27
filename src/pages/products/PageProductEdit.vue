<script lang="ts">
import { defineComponent } from 'vue';
import axios from 'axios';

interface Tag {
  id: number;
  name: string;
}

interface Product {
  id?: number;
  name: string | null;
  measureType: string | null;
  measureSuffix: string | null;
  unitWeight: number | string | null;
  tags?: Tag[];
}

export default defineComponent({
  name: 'PageProductEdit',
  data() {
    return {
      tags: [] as Tag[],
      tagName: '',
      product: {
        name: null,
        measureType: null,
        measureSuffix: null,
        unitWeight: null,
      } as Product,
    };
  },
  computed: {
    suggestedTags(): Tag[] {
      return this.tags.filter(tag => !this.product.tags?.some(assigned => assigned.id === tag.id));
    },
  },
  watch: {
    tagName(value: string, _previous: string, onCleanup: (cleanup: () => void) => void) {
      this.tags = [];
      const query = value.trim();
      if (!query) return;

      const controller = new AbortController();
      const timer = window.setTimeout(() => this.getTags(query, controller.signal), 250);
      onCleanup(() => {
        window.clearTimeout(timer);
        controller.abort();
      });
    },
  },
  created() {
    this.getProduct();
  },
  methods: {
    tagRemove(tag: Tag) {
      axios.post(`/api/product/${this.product.id}/tag-remove`, {tagId: tag.id})
          .then(response => { this.product = response.data })
          .catch(error => { console.log('updateTag', error) });
    },
    tagAdd(tag: Tag) {
      axios.post(`/api/product/${this.product.id}/tag-add`, {tagId: tag.id})
          .then(response => { this.product = response.data })
          .catch(error => { console.log('updateTag', error) });
    },
    getTags(name: string, signal: AbortSignal) {
      axios.post<Tag[]>('/api/tags/list', {
            filter: { name },
            sorter: { column: 'name' },
          }, { signal })
          .then(response => { this.tags = response.data })
          .catch(error => {
            if (!axios.isCancel(error)) console.log('getTags', error);
          });
    },
    getProduct() {
      axios.post(`/api/product/${this.$route.params.id}`, {relations: 'tags'})
          .then(response => { this.product = response.data })
          .catch(error => { console.log('getProduct', error) });
    },
    update() {
      axios.post(`/api/product/${this.$route.params.id}/update`, this.product)
          .then(response => { this.product = response.data })
          .catch(error => { console.log('update', error) });
    },
  },
});
</script>

<template>
  <div class="product-editor">
    <h1>Редактирование товара</h1>

    <form class="product-form" @submit.prevent="update">
      <div class="product-fields">
        <label class="product-field product-name">
          <span>Название</span>
          <input v-model="product.name" type="text" />
        </label>

        <label class="product-field">
          <span>Тип товара</span>
          <select v-model="product.measureType">
            <option value="unit">Штучный</option>
            <option :value="product.measureType === 'wieght' ? 'wieght' : 'weight'">Весовой</option>
          </select>
        </label>

        <label class="product-field">
          <span>Единица измерения</span>
          <select v-model="product.measureSuffix">
            <option value="шт">шт</option>
            <option value="гр">гр</option>
            <option value="мл">мл</option>
          </select>
        </label>

        <label class="product-field">
          <span>Вес</span>
          <input v-model="product.unitWeight" type="text" />
        </label>
      </div>
      <button class="save-product" type="submit">Сохранить</button>
    </form>

    <section class="tag-editor" aria-labelledby="product-tags-heading">
      <h2 id="product-tags-heading">Теги товара</h2>

      <label class="product-field">
        <span>Поиск по названию тега</span>
        <input v-model="tagName" type="search" placeholder="Например, молочные продукты" />
      </label>

      <div v-if="product.tags?.length">
        <h3>Добавленные</h3>
        <ul class="tag-list">
          <li v-for="tag in product.tags" :key="tag.id">
            <button class="tag-button" type="button" :aria-label="`Удалить тег: ${tag.name}`" @click="tagRemove(tag)">
              {{ tag.name }} <span aria-hidden="true">×</span>
            </button>
          </li>
        </ul>
      </div>

      <div v-if="suggestedTags.length">
        <h3>Подходящие теги</h3>
        <ul class="tag-list">
          <li v-for="tag in suggestedTags" :key="tag.id">
            <button class="tag-button" type="button" :aria-label="`Добавить тег: ${tag.name}`" @click="tagAdd(tag)">
              <span aria-hidden="true">+</span> {{ tag.name }}
            </button>
          </li>
        </ul>
      </div>
    </section>
  </div>
</template>

<style scoped>
.product-editor {
  --text: #263447;
  --muted: #526278;
  --field-border: #aebbc9;
  --accent: #234d73;
  --accent-hover: #183f60;
  --tag-hover: #eaf1f7;

  display: grid;
  gap: 1.5rem;
  max-width: 48rem;
  margin-inline: auto;
  color: var(--text);
}

.product-editor h1 {
  font-size: 1.375rem;
  font-weight: 650;
}

.product-form,
.tag-editor {
  display: grid;
  gap: 1rem;
}

.product-fields {
  display: grid;
  gap: 0.875rem;
}

.product-field {
  display: grid;
  min-width: 0;
  gap: 0.375rem;
  color: var(--muted);
  font-size: 0.875rem;
  font-weight: 600;
}

.product-field input,
.product-field select {
  width: 100%;
  min-height: 2.625rem;
  padding: 0.5rem 0.625rem;
  border: 1px solid var(--field-border);
  border-radius: 0.375rem;
  background: var(--sheet);
  color: var(--text);
  font-weight: 400;
}

.save-product {
  justify-self: start;
  padding: 0.5rem 1.125rem;
  background: var(--accent);
  color: #fff;
  font-size: 0.875rem;
  font-weight: 600;
}

.save-product:hover {
  background: var(--accent-hover);
}

.tag-editor {
  padding: clamp(0.875rem, 2vw, 1.25rem);
  border: 1px solid var(--line);
  border-radius: 0.5rem;
}

.tag-editor h2 {
  font-weight: 650;
}

.tag-editor h3 {
  margin-bottom: 0.375rem;
  color: var(--muted);
  font-size: 0.8125rem;
  font-weight: 600;
}

.tag-list {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.375rem;
}

.tag-list li {
  max-width: 100%;
}

.tag-button {
  min-height: 2rem;
  padding: 0.25rem 0.625rem;
  border: 1px solid var(--line);
  border-radius: 0.375rem;
  background: var(--sheet);
  color: var(--text);
  font-size: 0.875rem;
  overflow-wrap: anywhere;
}

.tag-button:hover {
  background: var(--tag-hover);
}

@media (min-width: 40rem) {
  .product-fields {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .product-name {
    grid-column: 1 / -1;
  }
}

@media (prefers-color-scheme: dark) {
  .product-editor {
    --text: #e2e8f0;
    --muted: #b8c7da;
    --field-border: #63768d;
    --accent: #305d88;
    --accent-hover: #3b6b99;
    --tag-hover: #293b51;
  }
}
</style>

<script lang="ts">
import { defineComponent } from 'vue';
import axios from 'axios';
import Autocomplete from '@components/Autocomplete/Autocomplete.vue';
import TagEdit from './TagEdit.vue';
import CommentEdit from './CommentEdit.vue';

interface Tag {
  id: number;
  name: string;
}

interface BillItem {
  id: number;
  product?: { id: number; name: string } | null;
  tags?: Tag[];
  comment?: string | null;
  amount: number | string | null;
  price: number | string | null;
  discount?: number | null;
  priceTotal?: number | string | null;
}

interface Bill {
  shop?: { name: string; currency?: { name: string } | null } | null;
  purchasedAt?: string | null;
  total?: number | string | null;
  items: BillItem[];
}

export default defineComponent({
  name: 'PageBillEdit',
  components: { Autocomplete, TagEdit, CommentEdit },
  data() {
    return {
      bill: null as Bill | null,
      formItem: {
        name: '',
        productId: null as number | null,
        amount: 1 as number | string,
        price: '' as number | string,
        discount: '' as number | string,
      },
      filterItems: '',
      listProducts: [],
      listProductsMeta: null,
      editor: null as { itemId: number } | null,
      tagEditTags: [] as Tag[],
      tagQuery: '',
    };
  },
  computed: {
    listItems(): BillItem[] {
      const filter = this.filterItems.trim().toLowerCase();
      return (this.bill?.items ?? []).filter(item => !filter || item.product?.name.toLowerCase().includes(filter));
    },
    editedItem(): BillItem | undefined {
      return this.bill?.items.find(item => item.id === this.editor?.itemId);
    },
  },
  watch: {
    '$route.params.id': {
      immediate: true,
      handler(id) {
        this.bill = null;
        this.editor = null;
        if (id) this.getBill(id);
      },
    },
  },
  methods: {
    getBill(id: string) {
      const relations = ['shop', 'shop.currency', 'items', 'items.product', 'items.tags'];
      axios.get<Bill>(`/api/bills/${id}`, { params: { relations } })
          .then(({ data }) => {
            if (id === this.$route.params.id) this.bill = data;
          })
          .catch(error => console.log('getBill', error));
    },
    submitItem() {
      if (!this.formItem.productId) return;
      const billId = this.$route.params.id;
      const { name, productId, amount, price, discount } = this.formItem;
      axios.post<Bill>('/api/bills/storeItem', { billId, name, productId, amount, price, discount: discount === '' ? null : discount })
          .then(({ data }) => {
            if (billId !== this.$route.params.id) return;
            this.bill = data;
            this.formItem = { name: '', productId: null, amount: 1, price: '', discount: '' };
            this.listProducts = [];
            this.listProductsMeta = null;
          })
          .catch(error => console.log('submitItem', error));
    },
    itemRemove(item: BillItem) {
      const billId = this.$route.params.id;
      axios.post<Bill>(`/api/bill-item/${item.id}/delete`)
          .then(({ data }) => {
            if (billId !== this.$route.params.id) return;
            this.bill = data;
            if (this.editor?.itemId === item.id) this.editor = null;
          })
          .catch(error => console.log('itemRemove', error));
    },
    clearProductSuggestions() {
      this.listProducts = [];
      this.listProductsMeta = null;
    },
    getProducts(searchTerm: string) {
      if (!searchTerm.trim()) return;
      axios.get('/api/product/list', { params: { filter: { name: searchTerm } } })
          .then(({ data }) => {
            if (this.formItem.name !== searchTerm || this.formItem.productId) return;
            this.listProducts = data.items;
            this.listProductsMeta = data.meta;
          })
          .catch(error => console.log('getProducts', error));
    },
    openTagEditor(itemId: number) {
      this.tagQuery = '';
      this.tagEditTags = [];
      this.editor = { itemId };
    },
    getTags(name: string) {
      this.tagQuery = name.trim();
      const query = this.tagQuery;
      const editor = this.editor;
      this.tagEditTags = [];
      if (!query) return;

      axios.post<Tag[]>('/api/tags/list', { filter: { name: query } })
          .then(({ data }) => {
            if (this.editor === editor && this.tagQuery === query) this.tagEditTags = data;
          })
          .catch(error => console.log('getTags', error));
    },
    changeTag(action: 'add' | 'remove', event: { billItem: BillItem; tag: Tag }) {
      const { billItem, tag } = event;
      axios.post<BillItem>(`/api/bill-item/${billItem.id}/tag-${action}`, { tagId: tag.id })
          .then(({ data }) => {
            const item = this.bill?.items.find(item => item.id === billItem.id);
            if (item && data.id) item.tags = data.tags;
          })
          .catch(error => console.log('changeTag', error));
    },
    commentChange(event: { billItemId: number; commentNew: string }) {
      axios.post<BillItem>(`/api/bill-item/${event.billItemId}/set-comment`, { comment: event.commentNew })
          .then(({ data }) => {
            const item = this.bill?.items.find(item => item.id === event.billItemId);
            if (item) item.comment = data.comment;
          })
          .catch(error => console.log('commentChange', error));
    },
    formatNumber(value: number | string | null | undefined, digits = 2) {
      return value != null && Number.isFinite(Number(value)) ? Number(value).toFixed(digits) : '—';
    },
  },
});
</script>

<template>
  <div class="bill-editor">
    <h1 class="text-xl font-semibold">Редактирование чека</h1>
    <dl class="bill-summary">
      <div><dt>Магазин</dt><dd>{{ bill?.shop?.name || '—' }}</dd></div>
      <div><dt>Валюта</dt><dd>{{ bill?.shop?.currency?.name || '—' }}</dd></div>
      <div><dt>Дата покупки</dt><dd>{{ bill?.purchasedAt?.split(' ')[0] || '—' }}</dd></div>
      <div><dt>Итого</dt><dd class="font-semibold tabular-nums">{{ formatNumber(bill?.total) }}</dd></div>
    </dl>

    <form aria-labelledby="add-bill-item" @submit.prevent="submitItem">
      <h2 id="add-bill-item" class="mb-3 font-semibold">Добавить позицию</h2>
      <div class="item-fields">
        <div class="bill-field product-field">
          <Autocomplete
            v-model="formItem.name"
            :items="listProducts"
            :items-meta="listProductsMeta"
            @update:model-value="clearProductSuggestions"
            @search-changed="getProducts"
            @value-selected="formItem.productId = $event"
          />
        </div>
        <label class="bill-field">
          <span>Количество</span>
          <input v-model="formItem.amount" type="text" inputmode="decimal" required />
        </label>
        <label class="bill-field">
          <span>Цена</span>
          <input v-model="formItem.price" type="text" inputmode="decimal" required />
        </label>
        <label class="bill-field">
          <span>Скидка, %</span>
          <input v-model="formItem.discount" type="text" inputmode="numeric" />
        </label>
        <button class="primary-button" type="submit" :disabled="!bill || !formItem.productId">Добавить</button>
      </div>
    </form>

    <section aria-labelledby="bill-items-heading">
      <div class="items-heading">
        <h2 id="bill-items-heading" class="font-semibold">Позиции чека</h2>
        <input v-model="filterItems" type="search" aria-label="Фильтр по названию товара" placeholder="Поиск по названию" />
      </div>

      <div class="table-scroll" role="region" tabindex="0" aria-labelledby="bill-items-heading">
        <table>
          <thead>
            <tr>
              <th scope="col">ID</th>
              <th scope="col">Товар</th>
              <th scope="col" class="amount">Сумма</th>
              <th scope="col">Действия</th>
            </tr>
          </thead>
          <tbody v-if="listItems.length">
            <tr v-for="item in listItems" :key="item.id">
              <td class="tabular-nums">{{ item.id }}</td>
              <td>
                <a v-if="item.product" class="product-link" :href="`/product/${item.product.id}/edit`" target="_blank" rel="noopener">
                  {{ item.product.name }}
                </a>
                <span v-else>—</span>
                <p v-if="item.comment" class="muted mt-1">{{ item.comment }}</p>
              </td>
              <td class="amount tabular-nums">
                <div class="font-semibold">{{ formatNumber(item.priceTotal) }}</div>
                <div class="muted whitespace-nowrap">
                  {{ formatNumber(item.amount, 3) }} × {{ formatNumber(item.price) }}
                  <span v-if="item.discount">−{{ item.discount }}%</span>
                </div>
              </td>
              <td class="actions-column">
                <div class="row-actions">
                  <button type="button" class="row-action" @click="openTagEditor(item.id)">Теги</button>
                  <CommentEdit :bill-item="item" @comment-change="commentChange" />
                  <button type="button" class="row-action delete-action" title="Удалить позицию" aria-label="Удалить позицию" @click="itemRemove(item)">
                    <svg class="size-[1.125rem]" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 7h14m-9 3v8m4-8v8M10 3h4a1 1 0 0 1 1 1v3H9V4a1 1 0 0 1 1-1ZM6 7h12v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V7Z" />
                    </svg>
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
          <tbody v-else>
            <tr><td colspan="4" class="empty-state">{{ filterItems.trim() ? 'Товары не найдены' : 'В чеке нет позиций' }}</td></tr>
          </tbody>
        </table>
      </div>
    </section>

    <section v-if="editor && editedItem" class="item-editor" aria-labelledby="item-editor-title">
      <div class="items-heading">
        <h2 id="item-editor-title" class="font-semibold">
          Теги · {{ editedItem.product?.name || `Позиция №${editedItem.id}` }}
        </h2>
        <button type="button" class="row-action" @click="editor = null">Закрыть</button>
      </div>
      <TagEdit
        :key="editedItem.id"
        :bill-item="editedItem"
        :tags="tagEditTags"
        @change-tag-name="getTags"
        @tag-add="changeTag('add', $event)"
        @tag-remove="changeTag('remove', $event)"
      />
    </section>
  </div>
</template>

<style scoped>
.bill-editor {
  --header: #f1f5f9;
  --row-hover: #f8fafc;
  --text: #263447;
  --muted: #526278;
  --field-border: #aebbc9;
  --accent: #234d73;
  --accent-hover: #183f60;
  --action-hover: #eaf1f7;
  --danger: #9f2638;

  display: grid;
  gap: 1.5rem;
  color: var(--text);
}

.bill-summary {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(8rem, 1fr));
  gap: 0.75rem 1rem;
  padding: 1rem;
  border: 1px solid var(--line);
  border-radius: 0.5rem;
  background: var(--row-hover);
}

.bill-summary dt,
.muted {
  color: var(--muted);
  font-size: 0.8125rem;
}

.bill-summary dd {
  margin-top: 0.25rem;
  overflow-wrap: anywhere;
}

.item-fields {
  display: grid;
  align-items: end;
  gap: 0.875rem;
}

.bill-field {
  display: grid;
  min-width: 0;
  gap: 0.375rem;
  color: var(--muted);
  font-size: 0.875rem;
  font-weight: 600;
}

.bill-editor :deep(input),
.bill-editor :deep(textarea) {
  min-width: 0;
  width: 100%;
  min-height: 2.625rem;
  padding: 0.5rem 0.625rem;
  border: 1px solid var(--field-border);
  border-radius: 0.375rem;
  background: var(--sheet);
  color: var(--text);
  font-size: 0.875rem;
  font-weight: 400;
}

.bill-editor :deep(:focus-visible) {
  outline: 2px solid currentColor;
  outline-offset: 2px;
}

.primary-button {
  min-height: 2.625rem;
  padding: 0.5rem 1.125rem;
  border-radius: 0.375rem;
  background: var(--accent);
  color: white;
  font-size: 0.875rem;
  font-weight: 600;
}

.primary-button:hover:not(:disabled) {
  background: var(--accent-hover);
}

.primary-button:disabled {
  opacity: 0.6;
  cursor: default;
}

.items-heading {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  margin-bottom: 0.75rem;
}

.items-heading input {
  width: min(100%, 16rem);
}

.table-scroll,
.item-editor {
  border: 1px solid var(--line);
  border-radius: 0.5rem;
}

.table-scroll {
  overflow-x: auto;
}

.item-editor {
  padding: 1rem;
}

table {
  width: 100%;
  font-size: 0.875rem;
}

th,
td {
  padding: 0.625rem 0.875rem;
  text-align: start;
}

th {
  background: var(--header);
  color: var(--muted);
  font-size: 0.8125rem;
  font-weight: 600;
}

td {
  border-top: 1px solid var(--line);
}

tbody tr:hover {
  background: var(--row-hover);
}

.product-link {
  color: var(--accent);
  text-decoration: underline;
  text-underline-offset: 0.15em;
}

.amount {
  text-align: end;
}

.actions-column {
  width: 1%;
}

.row-actions {
  display: flex;
  align-items: center;
  gap: 0.375rem;
}

.row-actions :deep(.row-action),
.item-editor .row-action {
  display: inline-grid;
  min-width: 2.25rem;
  min-height: 2.25rem;
  flex: none;
  place-items: center;
  padding: 0.25rem 0.5rem;
  border-radius: 0.375rem;
  background: transparent;
  color: var(--muted);
  font-size: 0.8125rem;
}

.row-actions :deep(.row-action:hover),
.item-editor .row-action:hover {
  background: var(--action-hover);
  color: var(--text);
}

.delete-action:hover {
  color: var(--danger);
}

.empty-state {
  padding: 1.5rem;
  text-align: center;
  color: var(--muted);
}

@media (min-width: 38rem) {
  .item-fields {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .product-field {
    grid-column: 1 / -1;
  }
}

@media (min-width: 62rem) {
  .item-fields {
    grid-template-columns: minmax(0, 2fr) repeat(3, minmax(0, 1fr)) auto;
  }

  .product-field {
    grid-column: auto;
  }
}

@media (prefers-color-scheme: dark) {
  .bill-editor {
    --header: #222d3c;
    --row-hover: #1d2837;
    --text: #e2e8f0;
    --muted: #b8c7da;
    --field-border: #63768d;
    --accent: #9ac6f2;
    --accent-hover: #3b6b99;
    --action-hover: #293b51;
    --danger: #fda4af;
  }

  .primary-button {
    background: #305d88;
  }
}
</style>

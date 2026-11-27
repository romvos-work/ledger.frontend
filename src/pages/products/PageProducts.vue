<script lang="ts">
import { defineComponent } from 'vue';
import axios from 'axios';
import SorterTrigger from "@components/DataTable/SorterTrigger.vue";

interface Product {
  id: number;
  name?: string;
  measureType?: string;
  measureSuffix?: string;
  unitWeight?: number | string;
}

export default defineComponent({
  name: 'PageProducts',
  components: {
    SorterTrigger
  },
  created() {
    this.getProducts();
  },
  data () {
    return {
      items: null as Product[] | null,
      form: {
        name: '',
        measureType: 'unit',
        measureSuffix: 'шт',
        unitWeight: null,
      },
      filter: {
        id: null,
        name: null,
        measureType: null,
        measureSuffix: null,
        unitWeight: null,
      },
      sorter: {
        column: '',
        direction: '',
      },
      direction: {
        asc: 'asc',
        desc: 'desc',
      },
      timerSort: null,
    };
  },
  methods: {
    productDelete(id: Product["id"]) {
      axios.post(`/api/product/${id}/delete`)
          .then(response => {
              if (response.status !== 200) {
                console.log('productDelete', response);
                return false;
              }
              this.getProducts();
          })
          .catch(error => { console.log('productDelete', error) });
    },
    getProducts() {
      axios.post('/api/product/list', {
            filter: this.filter,
            sorter: this.sorter,
          })
          .then(response => {
            if (response.status !== 200) {
              console.log(response);
              return false;
            }

            this.items = response.data.items;
          })
          .catch(error => { console.log(error) });
    },
    submitProduct() {
      const params = this.form;
      axios.post('/api/product/store', params)
          .then(response => {
            if (response.status !== 200) {
              console.log(response);
              return false;
            }

            this.getProducts();
          })
          .catch(error => { console.log(error) });
    },
  }
});
</script>

<template>
  <div class="products-page">
    <form class="product-form" aria-labelledby="product-form-title" @submit.prevent="submitProduct">
      <h2 id="product-form-title" class="product-form-title">Добавить товар</h2>

      <div class="product-form-fields">
        <label class="product-field product-name">
          <span>Название</span>
          <input v-model="form.name" type="text" required />
        </label>

        <label class="product-field">
          <span>Тип товара</span>
          <select v-model="form.measureType" required>
            <option value="unit">Штучный</option>
            <option value="wieght">Весовой</option>
          </select>
        </label>

        <label class="product-field">
          <span>Единица измерения</span>
          <select v-model="form.measureSuffix" required>
            <option value="шт">шт</option>
            <option value="гр">гр</option>
            <option value="мл">мл</option>
          </select>
        </label>

        <label class="product-field">
          <span>Вес</span>
          <input v-model="form.unitWeight" type="text" />
        </label>

        <button class="product-submit" type="submit">Добавить</button>
      </div>
    </form>

    <div class="table-scroll" tabindex="0" role="region" aria-label="Таблица товаров">
      <table class="products-table" aria-label="Товары">
        <thead>
          <tr>
            <th scope="col">
              <sorter-trigger
                  v-model="sorter"
                  :column="'id'"
                  :title="'ID'"
                  @sorter-updated="getProducts"
              />
              <input v-model="filter.id" class="column-filter" size="1" aria-label="Фильтр: ID" @change="getProducts" />
            </th>
            <th scope="col">
              <sorter-trigger
                  v-model="sorter"
                  :column="'name'"
                  :title="'Название'"
                  @sorter-updated="getProducts"
              />
              <input v-model="filter.name" class="column-filter" size="1" aria-label="Фильтр: название" @change="getProducts" />
            </th>
            <th scope="col">
              <sorter-trigger
                  v-model="sorter"
                  :column="'measureType'"
                  :title="'Тип'"
                  @sorter-updated="getProducts"
              />
              <input v-model="filter.measureType" class="column-filter" size="1" aria-label="Фильтр: тип" @change="getProducts" />
            </th>
            <th scope="col">
              <sorter-trigger
                  v-model="sorter"
                  :column="'measureSuffix'"
                  :title="'Суффикс'"
                  @sorter-updated="getProducts"
              />
              <input v-model="filter.measureSuffix" class="column-filter" size="1" aria-label="Фильтр: суффикс" @change="getProducts" />
            </th>
            <th scope="col">
              <sorter-trigger
                  v-model="sorter"
                  :column="'unitWeight'"
                  :title="'Вес'"
                  @sorter-updated="getProducts"
              />
              <input v-model="filter.unitWeight" class="column-filter" size="1" aria-label="Фильтр: вес" @change="getProducts" />
            </th>
            <th scope="col" class="actions-column">Действия</th>
          </tr>
        </thead>
        <tbody v-if="items?.length">
          <tr v-for="item in items" :key="item.id">
            <td> {{ item.id || 'не установлено' }} </td>
            <td> {{ item.name || 'не установлено' }} </td>
            <td> {{ item.measureType || 'не установлено' }} </td>
            <td> {{ item.measureSuffix || 'не установлено' }} </td>
            <td> {{ item.unitWeight || 'не установлено' }} </td>
            <td class="actions-column">
              <div class="row-actions">
                <a class="row-action" :href="`/product/${item.id}/edit`" target="_blank" title="Редактировать" aria-label="Редактировать">
                  <svg class="action-icon" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 20 20">
                    <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 1v3m5-3v3m5-3v3M1 7h7m1.506 3.429 2.065 2.065M19 7h-2M2 3h16a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Zm6 13H6v-2l5.227-5.292a1.46 1.46 0 0 1 2.065 2.065L8 16Z"></path>
                  </svg>
                </a>

                <button type="button" class="row-action delete-action" title="Удалить" aria-label="Удалить" @click="productDelete(item.id)">
                  <svg class="action-icon" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
                    <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 7h14m-9 3v8m4-8v8M10 3h4a1 1 0 0 1 1 1v3H9V4a1 1 0 0 1 1-1ZM6 7h12v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V7Z"/>
                  </svg>
                </button>
              </div>
            </td>
          </tr>
        </tbody>
        <tbody v-else>
          <tr>
            <td colspan="6" class="empty-state">Товаров не найдено</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<style scoped>
.products-page {
  --header: #f1f5f9;
  --row-hover: #f8fafc;
  --text: #263447;
  --muted: #526278;
  --action-hover: #eaf1f7;
  --delete-hover: #9f2638;
  --field-border: #aebbc9;
  --focus: #35638d;
  --submit: #234d73;
  --submit-hover: #183f60;
}

.product-form-title {
  margin-bottom: 1rem;
  color: var(--text);
  font-size: 1.125rem;
  font-weight: 650;
}

.product-form-fields {
  display: grid;
  align-items: end;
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
.product-field select,
.product-submit {
  min-height: 2.625rem;
  border-radius: 0.375rem;
  font-size: 0.875rem;
}

.product-field input,
.product-field select {
  width: 100%;
  padding: 0.5rem 0.625rem;
  border: 1px solid var(--field-border);
  background: var(--sheet);
  color: var(--text);
  font-weight: 400;
}

.product-form :focus-visible {
  outline: 2px solid var(--focus);
  outline-offset: 2px;
}

.product-submit {
  padding: 0.5rem 1.125rem;
  background: var(--submit);
  color: #fff;
  font-weight: 600;
}

.product-submit:hover {
  background: var(--submit-hover);
}

@media (min-width: 36rem) {
  .product-form-fields {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .product-name {
    grid-column: 1 / -1;
  }
}

@media (min-width: 60rem) {
  .product-form-fields {
    grid-template-columns: minmax(0, 2fr) repeat(2, minmax(0, 1.125fr)) minmax(0, 0.75fr) auto;
  }

  .product-name {
    grid-column: auto;
  }
}

.table-scroll {
  margin-top: 1.5rem;
  overflow-x: auto;
  border: 1px solid var(--line);
  border-radius: 0.5rem;
}

.products-table {
  width: 100%;
  color: var(--text);
  text-align: start;
  font-size: 0.875rem;
}

.products-table th,
.products-table td {
  padding: 0.625rem 0.875rem;
  text-align: start;
}

.products-table th {
  background: var(--header);
  color: var(--muted);
  vertical-align: top;
  font-size: 0.8125rem;
  font-weight: 600;
}

.products-table :deep(th > span) {
  cursor: pointer;
  white-space: nowrap;
}

.products-table :deep(.arrow) {
  border-color: currentColor;
}

.products-table td {
  border-top: 1px solid var(--line);
  overflow-wrap: anywhere;
}

.products-table tbody tr:hover {
  background: var(--row-hover);
}

.column-filter {
  display: block;
  width: 100%;
  min-width: 3rem;
  margin-top: 0.375rem;
  padding: 0.25rem 0.375rem;
  border: 1px solid var(--line);
  border-radius: 0.25rem;
  background: var(--sheet);
  color: var(--text);
  font-weight: 400;
}

.products-table .actions-column {
  width: 1%;
  white-space: nowrap;
}

.row-actions {
  display: flex;
  align-items: center;
  gap: 0.375rem;
}

.row-action {
  display: inline-grid;
  flex: none;
  width: 2.25rem;
  height: 2.25rem;
  place-items: center;
  padding: 0;
  border-radius: 0.375rem;
  background: transparent;
  color: var(--muted);
}

.row-action:hover {
  background: var(--action-hover);
  color: var(--text);
}

.delete-action:hover {
  color: var(--delete-hover);
}

.action-icon {
  width: 1.125rem;
  height: 1.125rem;
}

.products-table .empty-state {
  padding: 1.5rem;
  text-align: center;
  color: var(--muted);
}

@media (prefers-color-scheme: dark) {
  .products-page {
    --header: #222d3c;
    --row-hover: #1d2837;
    --text: #e2e8f0;
    --muted: #b8c7da;
    --action-hover: #293b51;
    --delete-hover: #fda4af;
    --field-border: #63768d;
    --focus: #9ac6f2;
    --submit: #305d88;
    --submit-hover: #3b6b99;
  }
}
</style>

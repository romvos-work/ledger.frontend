<script lang="ts">
import {defineComponent} from 'vue'
import axios from "axios";

interface Currency {
  id: number;
  name: string;
}

interface Shop {
  id: number;
  name: string;
  currency?: Currency | null;
}

export default defineComponent({
  name: "PageShops",
  created() {
    this.getList();
    this.getCurrency();
  },
  data() {
    return {
      items: [] as Shop[],
      form: {
        name: '',
        currencyId: null,
      },
      filter: {
        id: null,
        name: null,
      },
      sorter: {
        column: null,
        direction: null,
      },
      currencies: [] as Currency[],
    };
  },
  methods: {
    createShop() {
      axios.post('/api/shops/store', this.form)
          .then(response => {
            if (response.status !== 200) {
              console.log('createShop', response);
              return false;
            }

            this.getList();
          })
          .catch(error => { console.log('createShop', error) });
    },
    getCurrency() {
      axios.get('/api/currency/list')
          .then(response => { this.currencies = response.data })
          .catch(error => { console.log('getCurrency', error) });
    },
    getList() {
      axios.post('/api/shops/list', {
            filter: this.filter,
            sorter: this.sorter,
          })
          .then(response => { this.items = response.data || [] })
          .catch(error => { console.log(error) });
    },
  },
})
</script>

<template>
  <form aria-labelledby="shop-form-title" @submit.prevent="createShop">
    <h2 id="shop-form-title" class="mb-4 text-lg font-semibold text-slate-800 dark:text-slate-200">
      Добавить магазин
    </h2>

    <div class="shop-form-fields">
      <label class="shop-field">
        <span>Название магазина</span>
        <input v-model="form.name" type="text" />
      </label>

      <label class="shop-field">
        <span>Валюта</span>
        <select v-model="form.currencyId">
          <option :value="null" disabled>Выберите валюту</option>
          <option v-for="currency in currencies" :key="currency.id" :value="currency.id">
            {{ currency.name }}
          </option>
        </select>
      </label>

      <button class="shop-submit" type="submit">Добавить</button>
    </div>
  </form>

  <div class="table-scroll" role="region" tabindex="0" aria-label="Таблица магазинов">
    <table class="shops-table" aria-label="Магазины">
      <thead>
        <tr>
          <th scope="col">ID</th>
          <th scope="col">Магазин</th>
          <th scope="col">Валюта</th>
        </tr>
      </thead>
      <tbody v-if="items.length">
        <tr v-for="item in items" :key="item.id">
          <td class="w-px tabular-nums">{{ item.id ?? '—' }}</td>
          <td class="break-words">{{ item.name || '—' }}</td>
          <td>{{ item.currency?.name || '—' }}</td>
        </tr>
      </tbody>
      <tbody v-else>
        <tr>
          <td colspan="3" class="empty-state">Магазинов не найдено</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
.shop-form-fields {
  display: grid;
  align-items: end;
  gap: 0.875rem;
}

.shop-field {
  @apply grid min-w-0 gap-1.5 text-sm font-semibold text-slate-600 dark:text-slate-300;
}

.shop-field input,
.shop-field select {
  @apply w-full min-w-0 rounded-md border border-slate-400 px-2.5 py-2 text-sm font-normal text-slate-800 dark:border-slate-500 dark:text-slate-200;
  min-height: 2.625rem;
  background: var(--sheet);
}

.shop-submit {
  @apply rounded-md px-[1.125rem] py-2 text-sm font-semibold text-white;
  min-height: 2.625rem;
  background: #234d73;
}

.shop-submit:hover {
  background: #183f60;
}

.shop-form-fields :focus-visible,
.table-scroll:focus-visible {
  @apply outline outline-2 outline-offset-2 outline-blue-700 dark:outline-blue-300;
}

.table-scroll {
  @apply mt-6 overflow-x-auto rounded-lg border;
  border-color: var(--line);
}

.shops-table {
  @apply w-full text-sm text-slate-800 dark:text-slate-200;
}

.shops-table th,
.shops-table td {
  @apply px-3.5 py-2.5 text-start;
}

.shops-table th {
  @apply bg-slate-100 font-semibold text-slate-600 dark:bg-[#222d3c] dark:text-slate-300;
  font-size: 0.8125rem;
}

.shops-table td {
  border-top: 1px solid var(--line);
}

.shops-table tbody tr:hover {
  @apply bg-slate-50 dark:bg-[#1d2837];
}

.shops-table .empty-state {
  @apply p-6 text-center text-slate-600 dark:text-slate-300;
}

@media (min-width: 40rem) {
  .shop-form-fields {
    grid-template-columns: minmax(0, 24rem) minmax(0, 12rem) auto;
    justify-content: start;
  }
}

@media (prefers-color-scheme: dark) {
  .shop-submit {
    background: #305d88;
  }

  .shop-submit:hover {
    background: #3b6b99;
  }
}
</style>

<script lang="ts">
import {defineComponent} from 'vue';
import axios from 'axios';

interface Shop {
  id: number;
  name: string;
}

interface Bill {
  id: number;
  shop?: Shop | null;
  total?: number | null;
  purchasedAt?: string | null;
}

export default defineComponent({
  name: 'PageBills',
  created() {
    this.getList();
    this.getShops();
    this.getCurrency();
  },
  data() {
    return {
      items: [] as Bill[],
      currencies: [],
      shops: [] as Shop[],
      formatDate: new Date(),
      formBill: {
        shopId: null,
        purchasedAt: null,
      },
    };
  },
  methods: {
    billRemove(item: Bill) {
      axios.post(`/api/bills/${item.id}/delete`)
          .then(response => {
              if (response.status !== 200) {
                console.log('billRemove', response);
                return false;
              }
              this.getList();
          })
          .catch(error => { console.log('billRemove', error) });
    },
    getList() {
      axios.post('/api/bills/list', {
            sorter: { column: 'id', direction: 'desc' },
          })
          .then(response => { this.items = response?.data })
          .catch(error => { console.log('getList', error) });
    },
    getCurrency() {
      axios.get('/api/currency/list', {})
          .then(response => {
            this.currencies = response.data || [];
          });
    },
    getShops() {
      axios.get('/api/shops/list', {})
          .then(response => {
            this.shops = response.data || [];
          });
    },
    submitBill() {
      const params = this.formBill;

      axios.post('/api/bills/store', params)
          .then(response => {
              console.log(response.data);
              this.getList();
          })
          .catch(error => {
            console.log(error);
          });
    },
    billState(state: number) {
      switch (state) {
        case 0: return 'создан';
        default: return 'не установлен';
      }
    }
  },
});

</script>

<template>
  <div class="bills-page">
    <form aria-labelledby="bill-form-title" @submit.prevent="submitBill">
      <h2 id="bill-form-title" class="mb-4 text-lg font-semibold text-slate-800 dark:text-slate-200">
        Добавить чек
      </h2>

      <div class="bill-form-fields">
        <label class="bill-field">
          <span>Магазин</span>
          <select v-model="formBill.shopId">
            <option :value="null" disabled>Выберите магазин</option>
            <option v-for="shop in shops" :key="shop.id" :value="shop.id">{{ shop.name }}</option>
          </select>
        </label>

        <label class="bill-field">
          <span>Дата покупки</span>
          <input v-model="formBill.purchasedAt" type="date" />
        </label>

        <button class="bill-submit" type="submit">Добавить</button>
      </div>
    </form>

    <div class="table-scroll" role="region" tabindex="0" aria-label="Таблица чеков">
      <table class="bills-table" aria-label="Чеки">
        <thead>
          <tr>
            <th scope="col">ID</th>
            <th scope="col">Магазин</th>
            <th scope="col" class="amount">Итого</th>
            <th scope="col">Дата</th>
            <th scope="col" class="actions-column">Действия</th>
          </tr>
        </thead>
        <tbody v-if="items.length">
          <tr v-for="item in items" :key="item.id">
            <td class="number">{{ item.id }}</td>
            <td class="shop-name">{{ item.shop?.name || '—' }}</td>
            <td class="amount number">{{ item.total?.toFixed(2) ?? '—' }}</td>
            <td class="number">{{ item.purchasedAt?.split(' ')[0] || '—' }}</td>
            <td class="actions-column">
              <div class="row-actions">
                <RouterLink :to="`/bills/${item.id}/edit`" class="row-action" title="Редактировать" aria-label="Редактировать чек">
                  <svg class="action-icon" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 20 20">
                    <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 1v3m5-3v3m5-3v3M1 7h7m1.506 3.429 2.065 2.065M19 7h-2M2 3h16a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Zm6 13H6v-2l5.227-5.292a1.46 1.46 0 0 1 2.065 2.065L8 16Z" />
                  </svg>
                </RouterLink>

                <button class="row-action delete-action" type="button" title="Удалить" aria-label="Удалить чек" @click="billRemove(item)">
                  <svg class="action-icon" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 7h14m-9 3v8m4-8v8M10 3h4a1 1 0 0 1 1 1v3H9V4a1 1 0 0 1 1-1ZM6 7h12v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V7Z" />
                  </svg>
                </button>
              </div>
            </td>
          </tr>
        </tbody>
        <tbody v-else>
          <tr>
            <td colspan="5" class="empty-state">Чеков не найдено</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<style scoped>
.bills-page {
  --header: #f1f5f9;
  --row-hover: #f8fafc;
  --text: #263447;
  --muted: #526278;
  --field-border: #aebbc9;
  --focus: #35638d;
  --accent: #234d73;
  --accent-hover: #183f60;
  --action-hover: #eaf1f7;
  --delete-hover: #9f2638;
}

.bill-form-fields {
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

.bill-field select,
.bill-field input,
.bill-submit {
  min-height: 2.625rem;
  border-radius: 0.375rem;
  font-size: 0.875rem;
}

.bill-field select,
.bill-field input {
  min-width: 0;
  width: 100%;
  padding: 0.5rem 0.625rem;
  border: 1px solid var(--field-border);
  background: var(--sheet);
  color: var(--text);
  font-weight: 400;
}

.bill-submit {
  padding: 0.5rem 1.125rem;
  background: var(--accent);
  color: #fff;
  font-weight: 600;
}

.bill-submit:hover {
  background: var(--accent-hover);
}

.bills-page :focus-visible {
  outline: 2px solid var(--focus);
  outline-offset: 2px;
}

.table-scroll {
  margin-top: 1.5rem;
  overflow-x: auto;
  border: 1px solid var(--line);
  border-radius: 0.5rem;
}

.bills-table {
  width: 100%;
  color: var(--text);
  font-size: 0.875rem;
}

.bills-table th,
.bills-table td {
  padding: 0.625rem 0.875rem;
  text-align: start;
}

.bills-table th {
  background: var(--header);
  color: var(--muted);
  font-size: 0.8125rem;
  font-weight: 600;
}

.bills-table td {
  border-top: 1px solid var(--line);
}

.bills-table tbody tr:hover {
  background: var(--row-hover);
}

.shop-name {
  min-width: 8rem;
  overflow-wrap: anywhere;
}

.bills-table .amount {
  text-align: end;
}

.number {
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.actions-column {
  width: 1%;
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

.bills-table .empty-state {
  padding: 1.5rem;
  text-align: center;
  color: var(--muted);
}

@media (min-width: 40rem) {
  .bill-form-fields {
    grid-template-columns: minmax(0, 24rem) minmax(0, 12rem) auto;
    justify-content: start;
  }
}

@media (prefers-color-scheme: dark) {
  .bills-page {
    --header: #222d3c;
    --row-hover: #1d2837;
    --text: #e2e8f0;
    --muted: #b8c7da;
    --field-border: #63768d;
    --focus: #9ac6f2;
    --accent: #305d88;
    --accent-hover: #3b6b99;
    --action-hover: #293b51;
    --delete-hover: #fda4af;
  }
}
</style>

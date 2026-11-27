<script lang="ts">
import {defineComponent} from 'vue'
import LayoutPage from "@/layouts/LayoutPage.vue";
import axios from "axios";

export default defineComponent({
  name: 'Dashboard',
  components: { LayoutPage },
  created() {
    this.getData();
  },
  data() {
    return {
      dateFrom: null,
      aggregation: null,
    };
  },
  methods: {
    getData() {
      axios.post(`/api/dashboard/aggregation`, { dateFrom: this.dateFrom })
          .then(response => { this.aggregation = response.data })
          .catch(error => { console.log('aggr', error) });
    },
  },
})
</script>

<template>
  <layout-page>
    <template #content>
      <h2 class="title">Расходы за месяц</h2>
      <label for="dateFrom">считать от: </label>
      <input
          v-model="dateFrom"
          @change="getData"
          id="dateFrom"
          class="field-date-from"
          type="date" />
      <div class="text-left container-numbers">
        <p>Чеков: {{ aggregation?.bills || 0 }}</p>
        <p title="складывает валюты 1к1">Сумма: {{ aggregation?.total?.toFixed(2) || 0.00 }}</p>
      </div>
    </template>
  </layout-page>
</template>

<style scoped>
.title {
  font-size: 20px;
}
.container-numbers {
  font-family: "Andale Mono";
  margin-top: 5px;
}
.field-date-from {
  margin-left: 5px;
}
</style>
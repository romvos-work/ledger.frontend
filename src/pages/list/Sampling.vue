<template>
  <div @click="getData">
    list sampling updated

    something
  </div>

  <data-table

  />

  <div>


  </div>
</template>

<script lang="ts">

import { defineComponent } from 'vue'
import axios from 'axios';
import DataTable from "@components/DataTable/Datatable.vue";

export default defineComponent({

  name: 'Sampling',
  components: {
    DataTable
  },
  data() {
    return {
      columns: [
        {
          attr: 'id',
          sortable: true,
        },
        {
          attr: 'name',
          sortable: true,
        },
        {
          attr: 'symbol',
          sortable: true,
        }
      ],
    };
  },
  methods: {
      getData() {
        axios.get('/api/item', {})
            .then(response => {
                console.log(response.data);
            });
      }
  }
})
</script>

<style scoped>

</style>
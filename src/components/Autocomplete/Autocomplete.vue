<script lang="ts">
import { defineComponent } from 'vue';

export default defineComponent({
  name: 'Autocomplete',
  emits: ['value-selected', 'search-changed'],
  props: {
    modelValue: {
      type: String,
      default: '',
    },
    urlGetData: {
      type: String,
      default: '',
    },
    itemName: {
      type: String,
      default: 'name',
    },
    itemValue: {
      type: String,
      default: 'id',
    },
    items: null,
    itemsMeta: null,
  },
  computed: {
  },
  data() {
    return {
      itemHighlighted: 0,
      listHidden: '',
      searchTerm: '',
      timerSearchChanged: null,
    };
  },
  methods: {
    onKeyDown(e) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (this.itemHighlighted < (this.items.length - 1)) {
          this.itemHighlighted++;
        }
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (this.itemHighlighted > 0) {
          this.itemHighlighted--;
        }
      }

      if (e.key === 'Escape') {
        e.preventDefault();
        this.listHide();
      }

      if (e.key === 'Enter') {
        // e.preventDefault();
        this.choose(this.items[this.itemHighlighted]);
        this.listHide();
      }

      console.log(this.items?.lenght, this.itemHighlighted);
    },
    checkShow(event) {
      console.log('checkShow');
      if (this.listHidden === 'hidden' && this.items?.length > 0) {

      }
    },
    changedSearchTerm (term) {
      clearTimeout(this.timerSearchChanged);
      this.timerSearchChanged = setTimeout(() => {
        this.itemHighlighted = 0;
        this.$emit('search-changed', term);
      }, 1000);
    },
    choose(item) {
      console.log('choosen', this.itemHighlighted);
      this.searchTerm = item[this.itemName];
      this.listHide();
      this.$emit('value-selected', item[this.itemValue]);
    },
    listHide() {
      this.listHidden = 'hidden';
    },
    listShow() {
      this.listHidden = '';
    },
  }
})
</script>

<template>
  <!--  Button Trigger-->
  <input
      v-model="searchTerm"
      @input="changedSearchTerm(searchTerm)"
      @click="checkShow($event)"
      @focus="listShow"
      @focusout="listHide"
      @keydown="onKeyDown"
      type="text"
      class="block py-2.5 px-0 w-full text-sm text-gray-900 bg-transparent border-0 border-b-2 border-gray-300 appearance-none dark:text-white dark:border-gray-600 dark:focus:border-blue-500 focus:outline-none focus:ring-0 focus:border-blue-600 peer"
      placeholder="товар"
  />

  <!-- Dropdown menu -->
  <div id="dropdown"
       @focusout="listHide"
       :class="listHidden"
       class="z-10 absolute bg-white divide-y divide-gray-100 rounded-lg shadow w-44 dark:bg-gray-700"
  >
    <ul
        class="text-sm text-gray-700 dark:text-gray-200"
        aria-labelledby="dropdownDefaultButton"
    >
      <li v-for="(item, idx) in this.items"
          @click="choose(item)"
          class="autocomplete-item"
          :class="{highlighted: idx == itemHighlighted}"
      >
        <span class="block px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-600 dark:hover:text-white">
          {{ item[this.itemName] }}
        </span>
      </li>
    </ul>
    <div v-if="itemsMeta?.total" class="py-2">
      <span class="block px-3 text-right text-sm text-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 dark:text-gray-200 dark:hover:text-white">
        найдено: {{ itemsMeta.total || 'not set' }}
      </span>
    </div>
  </div>
</template>

<style scoped>
.dropdown li {
  padding: 5px 10px;
  cursor: pointer;
}
li.highlighted {
  background-color: #007bff;
  color: white;
}
</style>
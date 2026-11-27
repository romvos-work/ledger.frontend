<script lang="ts">
import { defineComponent } from 'vue';

export default defineComponent({
  name: 'LayoutPage',
  data() {
    return {
      linksNav: [
        {
          title: 'Дашборд',
          href: '/dashboard',
        },
        {
          title: 'Чеки',
          href: '/bills',
        },
        {
          title: 'Товары',
          href: '/products',
        },
        {
          title: 'Магазины',
          href: '/shops',
        },
        {
          title: 'Тэги',
          href: '/tags',
        },
      ],
    };
  },
});

</script>

<template>
  <div id="header">
    <div class="navigation layback">
      <span v-for="link in linksNav"
            class="nav-item"
      >
        <a :href="link.href">{{ link.title }}</a>
      </span>
    </div>
  </div>
  <div class="container-content">
    <slot name="content" ></slot>
  </div>
  <div id="footer"> </div>
</template>

<style scoped>
.layback {
  background-color: lightgray;
  height: 50px;
  text-align: left;
}
.nav-item {
  margin-left: 12px;
  height: 50px;
  display: inline-block;
  padding-top: 12px;
}
.container-content {
  margin-top: 35px;
}
</style>
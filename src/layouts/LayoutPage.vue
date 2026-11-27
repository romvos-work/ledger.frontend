<script setup lang="ts">
const linksNav = [
  { title: 'Дашборд', href: '/dashboard' },
  { title: 'Чеки', href: '/bills' },
  { title: 'Товары', href: '/products' },
  { title: 'Магазины', href: '/shops' },
  { title: 'Тэги', href: '/tags' },
];
</script>

<template>
  <header class="page-header">
    <div class="page-width header-inner">
      <RouterLink class="brand" to="/">Домашний учёт</RouterLink>
      <nav class="navigation" aria-label="Основная навигация">
        <RouterLink
          v-for="link in linksNav"
          :key="link.href"
          :to="link.href"
          class="nav-link"
          :class="{ 'section-active': $route.meta.section === link.href }"
          exact-active-class="section-active"
        >
          {{ link.title }}
        </RouterLink>
      </nav>
    </div>
  </header>
  <main class="page-width page-content">
    <div class="page-sheet">
      <slot />
    </div>
  </main>
</template>

<style scoped>
.page-width {
  max-width: 76rem;
  margin-inline: auto;
  padding-inline: clamp(1rem, 4vw, 2rem);
}

.page-header {
  background: #fff;
  border-bottom: 1px solid #dce2e8;
}

.header-inner {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem 2rem;
  padding-block: 0.75rem;
}

.brand {
  color: #172336;
  font-size: 1.125rem;
  font-weight: 650;
}

.navigation {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem;
}

.nav-link {
  padding: 0.5rem 0.75rem;
  border-radius: 0.375rem;
  color: #475569;
  font-size: 0.875rem;
}

.nav-link:hover,
.nav-link.section-active {
  background: #eaf1f7;
  color: #183f60;
}

.brand:focus-visible,
.nav-link:focus-visible {
  outline: 2px solid currentColor;
  outline-offset: 2px;
}

.page-content {
  padding-block: clamp(1.5rem, 5vw, 3rem);
}

.page-sheet {
  --sheet: #fff;
  --line: #dce2e8;

  padding: clamp(1rem, 3vw, 2rem);
  background: var(--sheet);
  border: 1px solid var(--line);
  border-radius: 0.625rem;
  box-shadow: 0 2px 6px rgb(15 23 42 / 7%);
}

@media (prefers-color-scheme: dark) {
  .page-sheet {
    --sheet: #18202c;
    --line: #344153;
  }

  .page-header {
    background: #18202c;
    border-color: #344153;
  }

  .brand {
    color: #f1f5f9;
  }

  .nav-link {
    color: #cbd5e1;
  }

  .nav-link:hover,
  .nav-link.section-active {
    background: #293b51;
    color: #f1f5f9;
  }
}
</style>

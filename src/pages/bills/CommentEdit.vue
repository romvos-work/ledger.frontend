<script lang="ts">
import { defineComponent, type PropType } from 'vue';

export default defineComponent({
  name: 'CommentEdit',
  emits: ['comment-change'],
  props: {
    billItem: {
      type: Object as PropType<{ id: number; comment?: string | null }>,
      required: true,
    },
  },
  data() {
    const comment = this.billItem.comment ?? '';
    return { comment, lastSubmitted: comment };
  },
  mounted() {
    window.addEventListener('scroll', this.reposition, true);
    window.addEventListener('resize', this.reposition);
  },
  beforeUnmount() {
    window.removeEventListener('scroll', this.reposition, true);
    window.removeEventListener('resize', this.reposition);
    this.save();
  },
  methods: {
    positionPopup() {
      const trigger = this.$refs.trigger as HTMLButtonElement;
      const popup = this.$refs.popup as HTMLElement;
      const rect = trigger.getBoundingClientRect();
      const below = rect.top < 136 && window.innerHeight - rect.bottom > rect.top;

      popup.style.setProperty('--comment-anchor', `${rect.right}px`);
      popup.style.top = below ? `${rect.bottom + 8}px` : 'auto';
      popup.style.bottom = below ? 'auto' : `${window.innerHeight - rect.top + 8}px`;
    },
    reposition() {
      const popup = this.$refs.popup as HTMLElement;
      if (popup.matches(':popover-open')) this.positionPopup();
    },
    onToggle(event: Event) {
      if ((event as Event & { newState: string }).newState === 'open') {
        this.positionPopup();
      } else {
        this.save();
      }
    },
    save() {
      if (this.comment === this.lastSubmitted) return;
      this.lastSubmitted = this.comment;
      this.$emit('comment-change', { billItemId: this.billItem.id, commentNew: this.comment });
    },
  },
});
</script>

<template>
  <button
    ref="trigger"
    class="row-action"
    type="button"
    :popovertarget="`bill-comment-${billItem.id}`"
  >
    Комментарий
  </button>
  <div
    :id="`bill-comment-${billItem.id}`"
    ref="popup"
    class="comment-popup"
    popover
    @beforetoggle="onToggle"
  >
    <label class="grid gap-1.5 font-semibold">
      Комментарий
      <textarea
        v-model="comment"
        rows="3"
        placeholder="Заметка к позиции чека"
        autofocus
        @change="save"
      />
    </label>
  </div>
</template>

<style scoped>
.comment-popup {
  --comment-width: min(18rem, calc(100vw - 1rem));

  position: fixed;
  inset: auto;
  left: clamp(0.5rem, calc(var(--comment-anchor) - var(--comment-width)), calc(100vw - var(--comment-width) - 0.5rem));
  width: var(--comment-width);
  margin: 0;
  padding: 0.75rem;
  border: 1px solid var(--line);
  border-radius: 0.5rem;
  background: var(--sheet);
  color: var(--text);
  box-shadow: 0 4px 16px rgb(15 23 42 / 16%);
  font-size: 0.875rem;
}

.comment-popup textarea {
  resize: vertical;
}
</style>

<script setup lang="ts">
interface Props {
  label: string;
  required?: boolean;
  error?: string;
}

defineProps<Props>();
</script>

<template>
  <a-form-item
    :label="label"
    :required="required"
    :help="error"
    :validate-status="error ? 'error' : ''"
  >
    <slot />
  </a-form-item>
</template>

<script setup lang="ts">
import {
  createGameRequestSchema,
  type GameRequest,
} from '~~/shared/schemas/game-request'
import type { MetadataPlatform } from '~~/shared/schemas/game'
import { getApiErrorMessage } from '~~/app/utils/api-error'

const platform = ref<MetadataPlatform>('steam')
const reference = ref('')
const robloxIdType = ref<'place' | 'universe'>('place')
const note = ref('')
const pending = ref(false)
const formError = ref('')
const submitted = ref<GameRequest>()

useSeoMeta({
  title: 'Request a game',
  description: 'Suggest a Steam or Roblox game for the library.',
})

watch(platform, () => {
  formError.value = ''
})

async function submitRequest() {
  formError.value = ''
  pending.value = true

  try {
    const input = createGameRequestSchema.parse({
      platform: platform.value,
      reference: reference.value,
      robloxIdType: robloxIdType.value,
      note: note.value || null,
    })
    submitted.value = await $fetch<GameRequest>('/api/game-requests', {
      method: 'POST',
      body: input,
    })
  } catch (error) {
    formError.value = getApiErrorMessage(
      error,
      'The game request could not be submitted.',
    )
  } finally {
    pending.value = false
  }
}

function requestAnother() {
  submitted.value = undefined
  reference.value = ''
  note.value = ''
}
</script>

<template>
  <section class="request-page">
    <header class="request-heading">
      <p class="eyebrow">Community picks</p>
      <h1>Request a game.</h1>
      <p>
        Send a Steam or Roblox game to the admin. Approved requests are added
        with their official metadata and appear in the regular library.
      </p>
    </header>

    <section v-if="submitted" class="request-card request-success">
      <span class="request-success-icon" aria-hidden="true">
        <UIcon name="i-lucide-check" />
      </span>
      <p class="eyebrow">Request received</p>
      <h2>Thanks for the suggestion.</h2>
      <p>
        The {{ submitted.platform === 'steam' ? 'Steam' : 'Roblox' }} game is
        now waiting for admin review.
      </p>
      <code>{{ submitted.reference }}</code>
      <div class="request-success-actions">
        <UButton color="primary" icon="i-lucide-plus" @click="requestAnother">
          Request another game
        </UButton>
        <UButton to="/" color="neutral" variant="outline">
          Back to library
        </UButton>
      </div>
    </section>

    <form v-else class="request-card" @submit.prevent="submitRequest">
      <div class="request-card-heading">
        <div>
          <p class="eyebrow">New suggestion</p>
          <h2>Which game should be added?</h2>
        </div>
        <span>Public request</span>
      </div>

      <div class="request-platforms" role="group" aria-label="Game platform">
        <button
          type="button"
          :class="{ active: platform === 'steam' }"
          @click="platform = 'steam'"
        >
          <UIcon name="i-simple-icons-steam" />
          Steam
        </button>
        <button
          type="button"
          :class="{ active: platform === 'roblox' }"
          @click="platform = 'roblox'"
        >
          <span class="roblox-mark roblox-mark-small" />
          Roblox
        </button>
      </div>

      <label class="form-field">
        <span>
          {{ platform === 'steam' ? 'Steam Store URL or App ID' : 'Roblox game URL or ID' }}
        </span>
        <input
          v-model="reference"
          type="text"
          required
          maxlength="2048"
          :placeholder="
            platform === 'steam'
              ? 'https://store.steampowered.com/app/730'
              : 'https://www.roblox.com/games/286090429'
          "
          autocomplete="off"
        >
      </label>

      <label v-if="platform === 'roblox'" class="form-field">
        <span>ID type for a numeric Roblox input</span>
        <select v-model="robloxIdType">
          <option value="place">Place ID</option>
          <option value="universe">Universe ID</option>
        </select>
      </label>

      <label class="form-field">
        <span>Optional note</span>
        <textarea
          v-model="note"
          rows="4"
          maxlength="500"
          placeholder="Why is this a good fit for the library?"
        />
        <small>{{ note.length }}/500</small>
      </label>

      <p v-if="formError" class="form-error" role="alert">
        {{ formError }}
      </p>

      <div class="request-form-footer">
        <p>
          No account needed. Up to five suggestions can be sent per hour.
        </p>
        <UButton
          type="submit"
          color="primary"
          icon="i-lucide-send"
          :loading="pending"
          :disabled="reference.trim().length === 0"
        >
          Send request
        </UButton>
      </div>
    </form>
  </section>
</template>

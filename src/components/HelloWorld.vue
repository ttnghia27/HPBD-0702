<script setup lang="ts">
import { ref } from "vue";
import heroImg from "../assets/hero.png";
import viteLogo from "../assets/vite.svg";
import vueLogo from "../assets/vue.svg";

const count = ref(0);
</script>

<template>
  <section id="center">
    <div v-once class="hero">
      <img
        :src="heroImg"
        class="base"
        width="170"
        height="179"
        decoding="async"
        alt=""
      />
      <img :src="vueLogo" class="framework" decoding="async" alt="Vue logo" />
      <img :src="viteLogo" class="vite" decoding="async" alt="Vite logo" />
    </div>
    <div v-once>
      <h1>Get started</h1>
      <p>Edit <code>src/App.vue</code> and save to test <code>HMR</code></p>
    </div>
    <button type="button" class="counter" @click="count++">
      Count is {{ count }}
    </button>
  </section>

  <div v-once class="ticks"></div>

  <section id="next-steps" v-once>
    <div id="docs">
      <svg class="icon" role="presentation" aria-hidden="true">
        <use href="/icons.svg#documentation-icon"></use>
      </svg>
      <h2>Documentation</h2>
      <p>Your questions, answered</p>
      <ul>
        <li>
          <a href="https://vite.dev/" target="_blank" rel="noopener noreferrer">
            <img
              class="logo"
              :src="viteLogo"
              loading="lazy"
              decoding="async"
              alt=""
            />
            Explore Vite
          </a>
        </li>
        <li>
          <a
            href="https://vuejs.org/"
            target="_blank"
            rel="noopener noreferrer"
          >
            <img
              class="button-icon"
              :src="vueLogo"
              loading="lazy"
              decoding="async"
              alt=""
            />
            Learn more
          </a>
        </li>
      </ul>
    </div>
    <div id="social">
      <svg class="icon" role="presentation" aria-hidden="true">
        <use href="/icons.svg#social-icon"></use>
      </svg>
      <h2>Connect with us</h2>
      <p>Join the Vite community</p>
      <ul>
        <li>
          <a
            href="https://github.com/vitejs/vite"
            target="_blank"
            rel="noopener noreferrer"
          >
            <svg class="button-icon" role="presentation" aria-hidden="true">
              <use href="/icons.svg#github-icon"></use>
            </svg>
            GitHub
          </a>
        </li>
        <li>
          <a
            href="https://chat.vite.dev/"
            target="_blank"
            rel="noopener noreferrer"
          >
            <svg class="button-icon" role="presentation" aria-hidden="true">
              <use href="/icons.svg#discord-icon"></use>
            </svg>
            Discord
          </a>
        </li>
        <li>
          <a
            href="https://x.com/vite_js"
            target="_blank"
            rel="noopener noreferrer"
          >
            <svg class="button-icon" role="presentation" aria-hidden="true">
              <use href="/icons.svg#x-icon"></use>
            </svg>
            X.com
          </a>
        </li>
        <li>
          <a
            href="https://bsky.app/profile/vite.dev"
            target="_blank"
            rel="noopener noreferrer"
          >
            <svg class="button-icon" role="presentation" aria-hidden="true">
              <use href="/icons.svg#bluesky-icon"></use>
            </svg>
            Bluesky
          </a>
        </li>
      </ul>
    </div>
  </section>

  <div v-once class="ticks"></div>
  <section id="spacer" v-once></section>
</template>

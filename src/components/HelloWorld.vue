<script setup lang="ts">
import { ref } from "vue";
import heroImg from "../assets/hero.png";
import viteLogo from "../assets/vite.svg";
import vueLogo from "../assets/vue.svg";

const count = ref(0);

const DOCS_LINKS = [
  {
    href: "https://vite.dev/",
    src: viteLogo,
    iconClass: "logo",
    label: "Explore Vite",
  },
  {
    href: "https://vuejs.org/",
    src: vueLogo,
    iconClass: "button-icon",
    label: "Learn more",
  },
] as const;

const SOCIAL_LINKS = [
  {
    href: "https://github.com/vitejs/vite",
    icon: "#github-icon",
    label: "GitHub",
  },
  { href: "https://chat.vite.dev/", icon: "#discord-icon", label: "Discord" },
  { href: "https://x.com/vite_js", icon: "#x-icon", label: "X.com" },
  {
    href: "https://bsky.app/profile/vite.dev",
    icon: "#bluesky-icon",
    label: "Bluesky",
  },
] as const;
</script>

<template>
  <section id="center">
    <div class="hero">
      <img :src="heroImg" class="base" width="170" height="179" alt="" />
      <img :src="vueLogo" class="framework" alt="Vue logo" />
      <img :src="viteLogo" class="vite" alt="Vite logo" />
    </div>
    <div>
      <h1>Get started</h1>
      <p>Edit <code>src/App.vue</code> and save to test <code>HMR</code></p>
    </div>
    <button type="button" class="counter" @click="count++">
      Count is {{ count }}
    </button>
  </section>

  <div class="ticks" />

  <section id="next-steps">
    <div id="docs">
      <svg class="icon" aria-hidden="true">
        <use href="/icons.svg#documentation-icon" />
      </svg>
      <h2>Documentation</h2>
      <p>Your questions, answered</p>
      <ul>
        <li v-for="link in DOCS_LINKS" :key="link.href">
          <a :href="link.href" target="_blank" rel="noopener noreferrer">
            <img :class="link.iconClass" :src="link.src" alt="" />
            {{ link.label }}
          </a>
        </li>
      </ul>
    </div>

    <div id="social">
      <svg class="icon" aria-hidden="true">
        <use href="/icons.svg#social-icon" />
      </svg>
      <h2>Connect with us</h2>
      <p>Join the Vite community</p>
      <ul>
        <li v-for="link in SOCIAL_LINKS" :key="link.href">
          <a :href="link.href" target="_blank" rel="noopener noreferrer">
            <svg class="button-icon" aria-hidden="true">
              <use :href="`/icons.svg${link.icon}`" />
            </svg>
            {{ link.label }}
          </a>
        </li>
      </ul>
    </div>
  </section>

  <div class="ticks" />
  <section id="spacer" />
</template>

<script setup lang="ts">
import { piIcon } from "src/ui/icons";
</script>

<template>
    <div class="footer">
        <div class="footer-container">
            <div class="footer-copyright">202X</div>
            <div class="footer-links">
                <a href="https://twitter.com/primevue" target="_blank" rel="noopener noreferrer" class="footer-link">
                    <UIcon :name="piIcon('twitter')" class="footer-icon" />
                </a>
                <a href="https://primevue.org" target="_blank" rel="noopener noreferrer" class="footer-link">
                    <UIcon :name="piIcon('globe')" class="footer-icon" />
                </a>
                <a
                    href="https://github.com/primefaces/primevue"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="footer-link"
                >
                    <UIcon :name="piIcon('github')" class="footer-icon" />
                </a>
            </div>
        </div>
    </div>
</template>

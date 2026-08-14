import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: 'https://safanauval.github.io/dgxa100-dashboard/login', // Sesuai nama repository
})
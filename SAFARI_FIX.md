# Safari Compatibility Fix

## Masalah
Safari tidak fully support Tailwind CSS v4 syntax seperti `@custom-variant` dan `@theme inline`.

## Solusi

### Option 1: Update Tailwind CSS (Recommended)

```bash
# Update ke versi terbaru yang lebih compatible
pnpm update @tailwindcss/vite tailwindcss
```

### Option 2: Add Safari Fallback

Tambahkan di `src/styles/theme.css` setelah baris `@custom-variant`:

```css
/* Safari fallback */
@supports not (color: var(--test)) {
  :root {
    background-color: #E8F5BD;
  }
}
```

### Option 3: Disable Experimental Features

Edit `vite.config.ts` dan tambahkan:

```typescript
export default {
  css: {
    postcss: {
      plugins: [
        // Safari compatibility
      ]
    }
  }
}
```

## Browser Testing Checklist

- [ ] Chrome - Benar
- [ ] Safari - Benar
- [ ] Firefox - Benar
- [ ] Mobile Safari - Benar

## Temporary Workaround

Gunakan **Chrome** untuk development, Safari hanya untuk final testing.

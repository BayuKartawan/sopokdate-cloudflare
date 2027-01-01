// https://nuxt.com/docs/api/configuration/nuxt-config
import tailwindcss from "@tailwindcss/vite";

export default defineNuxtConfig({
  compatibilityDate: "2024-11-01",
  devtools: { enabled: true },

  experimental: {
    appManifest: false,
  },

  srcDir: "app/",
  serverDir: "server/",
  dir: {
    public: "../public",
  },

  ssr: false,

  vite: {
    plugins: [tailwindcss()],
  },

  css: ["~/assets/css/main.css", "~/assets/css/print.css"],

  runtimeConfig: {
    // URL Cloudflare Worker
    apiWorkerUrl: process.env.NUXT_API_WORKER_URL,
    apiWorkerToken: process.env.NUXT_API_WORKER_TOKEN,
    // Secret untuk menandatangani session JWT HS256 (fallback ke apiWorkerToken jika belum diset)
    sessionSecret: process.env.NUXT_SESSION_SECRET,
    // Cloudflare Turnstile Secret Key (opsional / aktif otomatis jika diset)
    turnstileSecretKey: process.env.NUXT_TURNSTILE_SECRET_KEY,
    // Mengaktifkan/menonaktifkan cache server (in-memory cache)
    enableServerCache: process.env.NUXT_ENABLE_SERVER_CACHE !== "false",
    public: {
      appName: process.env.NUXT_PUBLIC_APP_NAME || "SopokDate",
      appLink: process.env.NUXT_PUBLIC_APP_LINK || "",
      appMadrasah: process.env.NUXT_PUBLIC_APP_MADRASAH || "",
      // Cloudflare Turnstile Site Key (publik)
      turnstileSiteKey: process.env.NUXT_PUBLIC_TURNSTILE_SITE_KEY || "",
    },
  },

  routeRules: {
    "/**": {
      headers: {
        "X-Frame-Options": "DENY",
        "X-Content-Type-Options": "nosniff",
        "Referrer-Policy": "strict-origin-when-cross-origin",
        "Permissions-Policy": "camera=(self), microphone=(), geolocation=()",
        "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
        "Content-Security-Policy": [
          "default-src 'self'",
          "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://challenges.cloudflare.com",
          "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
          "font-src 'self' data: https://fonts.gstatic.com",
          "img-src 'self' data: blob: https:",
          "connect-src 'self' https://challenges.cloudflare.com https:",
          "frame-src 'self' https://challenges.cloudflare.com",
          "media-src 'self' blob:",
          "frame-ancestors 'none'",
        ].join("; "),
      },
    },
  },

  app: {
    head: {
      htmlAttrs: { lang: "id" },
      charset: "utf-8",
      viewport: "width=device-width, initial-scale=1, viewport-fit=cover",
      title: "SopokDate by Bayu",
      meta: [
        { name: "apple-mobile-web-app-capable", content: "yes" },
        {
          name: "apple-mobile-web-app-status-bar-style",
          content: "black-translucent",
        },
        // theme-color: notifbar ikut warna bg app, support light & dark
        { name: "theme-color", content: "#ffffff", media: "(prefers-color-scheme: light)" },
        { name: "theme-color", content: "#18181b", media: "(prefers-color-scheme: dark)" },
        { name: "mobile-web-app-capable", content: "yes" },
      ],
      link: [
        { rel: "icon", type: "image/webp", href: "/sopokdate.webp" },
        { rel: "manifest", href: "/manifest.json" },
        { rel: "preconnect", href: "https://fonts.googleapis.com" },
        {
          rel: "preconnect",
          href: "https://fonts.gstatic.com",
          crossorigin: "",
        },
        {
          href: "https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:ital,wght@0,300..800;1,300..800&family=Inter:wght@400;500;600;700&family=Meddon&display=swap",
          rel: "stylesheet",
        },
      ],
    },
  },

  hooks: {
    "components:extend"(components) {
      const extra: any[] = [];
      for (const comp of components) {
        const filePath = comp.filePath || "";
        const isUi =
          filePath.includes("/components/ui/") ||
          filePath.includes("\\components\\ui\\");
        if (isUi) {
          if (comp.pascalName.startsWith("Ui")) {
            const strippedName = comp.pascalName.slice(2);
            extra.push({
              ...comp,
              pascalName: strippedName,
              kebabName: comp.kebabName.replace(/^ui-/, ""),
            });
          } else {
            extra.push({
              ...comp,
              pascalName: `Ui${comp.pascalName}`,
              kebabName: `ui-${comp.kebabName}`,
            });
          }
        }
      }
      components.push(...extra);
    },
    "pages:extend"(pages) {
      function renameRoutes(routes: any) {
        routes.forEach((route: any) => {
          let newPath = route.path;
          if (newPath.startsWith("/doc")) {
            newPath = newPath.replace(/^\/doc(\/|$)/, "/dokumen$1");
          }
          if (newPath.includes("/account")) {
            newPath = newPath.replace("/account", "/akun");
          }
          if (newPath.includes("/bulk")) {
            newPath = newPath.replace("/bulk", "/massal");
          }

          // Remap routes for Akun category
          if (newPath.startsWith("/gtk/akun")) {
            newPath = newPath.replace("/gtk/akun", "/akun/gtk");
          }
          if (newPath.startsWith("/madrasah/akun")) {
            newPath = newPath.replace("/madrasah/akun", "/akun/madrasah");
          }

          // Remap routes for Akademik category
          if (newPath.startsWith("/siswa/buku-induk")) {
            newPath = newPath.replace(
              "/siswa/buku-induk",
              "/akademik/buku-induk",
            );
          }
          if (newPath.startsWith("/siswa/data")) {
            newPath = newPath.replace("/siswa/data", "/akademik/siswa");
          }
          if (newPath.startsWith("/siswa/alumni-detail")) {
            newPath = newPath.replace(
              "/siswa/alumni-detail",
              "/akademik/alumni/detail",
            );
          } else if (newPath.startsWith("/siswa/alumni")) {
            newPath = newPath.replace("/siswa/alumni", "/akademik/alumni");
          }
          if (newPath.startsWith("/siswa/mutasi-detail")) {
            newPath = newPath.replace(
              "/siswa/mutasi-detail",
              "/akademik/mutasi/detail",
            );
          } else if (newPath.startsWith("/siswa/mutasi")) {
            newPath = newPath.replace("/siswa/mutasi", "/akademik/mutasi");
          }
          if (newPath.startsWith("/siswa/detail")) {
            newPath = newPath.replace(
              "/siswa/detail",
              "/akademik/siswa/detail",
            );
          }
          if (newPath.startsWith("/gtk/data")) {
            const orig = newPath;
            newPath = newPath.replace("/gtk/data", "/akademik/gtk");
            route.alias = Array.isArray(route.alias)
              ? [...route.alias, orig]
              : [orig];
          }
          if (newPath.startsWith("/madrasah/rombel")) {
            const orig = newPath;
            newPath = newPath.replace("/madrasah/rombel", "/akademik/rombel");
            route.alias = Array.isArray(route.alias)
              ? [...route.alias, orig]
              : [orig];
          }
          if (newPath === "/persuratan/agenda") {
            route.alias = [
              "/persuratan/surat-masuk",
              "/persuratan/surat-keluar",
            ];
          }
          if (newPath === "/persuratan/surat") {
            route.alias = ["/dokumen/surat"];
          }
          if (newPath === "/persuratan/surat/massal") {
            route.alias = ["/dokumen/surat/massal"];
          }
          if (newPath === "/madrasah/soal-kisi") {
            route.alias = [
              "/pustaka/soal-kisi",
              "/pustaka/kirim-soal",
              "/madrasah/kirim-soal",
              "/jadwal/ujian/soal-kisi",
              "/jadwal/soal-kisi",
              "/soal-kisi",
              "/kirim-soal",
            ];
          }

          route.path = newPath;
          if (route.children && route.children.length > 0) {
            renameRoutes(route.children);
          }
        });
      }
      renameRoutes(pages);
    },
  },
});

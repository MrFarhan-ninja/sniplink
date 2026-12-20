import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import {tanstackRouter} from '@tanstack/router-plugin/vite'

export default defineConfig({
    plugins: [ tanstackRouter({
            target:"react",
            autoCodeSplitting:true,
            generatedRouteTree:"./src/routeTree.gen.js",
            disableTypes: true,
    }),
        react(), tailwindcss(),
        
    ],
    resolve: { dedupe: ["react", "react-dom"] },
    server: { port: 5173 }, 
});
import {defineConfig} from 'vite';
export default defineConfig(({command})=>({define:{__LMW_PWA_ENABLED__:JSON.stringify(command==='build')},build:{rollupOptions:{output:{manualChunks(id){if(id.includes('/node_modules/three/'))return 'three';if(id.includes('/node_modules/@react-three/'))return 'react-three';}}}}}));

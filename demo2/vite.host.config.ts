import {defineConfig, mergeConfig} from 'vite';
import base from './vite.config';
// The host UI joins the same battle service as the HTTPS clients.
export default defineConfig(env => {
  const config = base(env);
  config.plugins = config.plugins.filter(p => p.name !== 'lan-battle');
  return mergeConfig(config, {server:{host:'127.0.0.1',port:3444,strictPort:true,
    proxy:{'/socket.io':{target:'https://127.0.0.1:3443',ws:true,secure:false}}}});
});

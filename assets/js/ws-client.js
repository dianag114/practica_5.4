// Contrato observado en app/routers/control_ws.py. No contiene secretos.
// Solo consultas; las escrituras físicas requieren integración y pruebas supervisadas.
import {config} from './config.js';
export class ControlSocket {
  constructor(onEvent = () => {}, onState = () => {}) {
    this.onEvent = onEvent; this.onState = onState;
    this.pending = new Map(); this.socket = null;
  }
  connect() {
    if(this.socket && this.socket.readyState < 2) return;
    const socket = new WebSocket(config.wsUrl);
    this.socket = socket; this.onState('connecting');
    socket.onopen = () => { if(this.socket === socket) this.onState('open'); };
    socket.onmessage = ({data}) => {
      if(this.socket !== socket) return;
      let message;
      try { message = JSON.parse(data); } catch { return; }
      if(!message || typeof message !== 'object') return;
      const pending = this.pending.get(message.request_id);
      if(pending) {
        clearTimeout(pending.timer); this.pending.delete(message.request_id);
        if(message.tipo === 'error') pending.reject(new Error(String(message.detalle)));
        else pending.resolve(message);
      } else this.onEvent(message);
    };
    socket.onerror = () => { if(this.socket === socket) this.onState('error'); };
    socket.onclose = () => {
      if(this.socket !== socket) return;
      this.socket = null;
      for(const p of this.pending.values()) { clearTimeout(p.timer); p.reject(new Error('WSS desconectado')); }
      this.pending.clear(); this.onState('closed');
    };
  }
  request(message) {
    if(!this.socket || this.socket.readyState !== WebSocket.OPEN) return Promise.reject(new Error('WSS no conectado'));
    if(!['catalogo','estado'].includes(message.tipo)) return Promise.reject(new Error('Escritura física bloqueada'));
    const id = crypto.randomUUID();
    return new Promise((resolve,reject) => {
      const timer = setTimeout(() => {this.pending.delete(id); reject(new Error('Tiempo agotado'));},5000);
      this.pending.set(id,{resolve,reject,timer});
      try { this.socket.send(JSON.stringify({...message,request_id:id})); }
      catch(error) {clearTimeout(timer);this.pending.delete(id);reject(error);}
    });
  }
  catalog() {return this.request({tipo:'catalogo'});}
  status(id) {return this.request({tipo:'estado',id});}
  close() {this.socket?.close();}
}

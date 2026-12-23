let installPrompt;
const installButton=document.querySelector('#install-app');
const offlineStatus=document.querySelector('#offline-status');
let offlineReady=false;
function connectionStatus(){offlineStatus.textContent=offlineReady?(navigator.onLine?'Ready to use offline':'Offline mode — changes stay on this device'):(navigator.onLine?'Offline setup unavailable. Reopen online to try again.':'Connect once to prepare offline access.')}
window.addEventListener('online',connectionStatus);
window.addEventListener('offline',connectionStatus);
window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();installPrompt=event;installButton.hidden=false});
window.addEventListener('appinstalled',()=>{installButton.hidden=true;installPrompt=null;notice('WAZ Invoice installed.')});
if(matchMedia('(display-mode: standalone)').matches||navigator.standalone)installButton.hidden=true;
installButton.onclick=async()=>{
  if(installPrompt){const prompt=installPrompt;installPrompt=null;await prompt.prompt();await prompt.userChoice;return}
  notice('Android: browser menu > Install app or Add to Home screen. iPhone: Safari Share > Add to Home Screen.');
};
if('serviceWorker' in navigator){
  navigator.serviceWorker.addEventListener('controllerchange',async()=>{offlineReady=await caches.has('waz-invoice-offline-v2');connectionStatus()});
  navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(async()=>{offlineReady=await caches.has('waz-invoice-offline-v2');connectionStatus()}).catch(connectionStatus);
}else connectionStatus();

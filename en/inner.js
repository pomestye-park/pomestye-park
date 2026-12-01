const dialog=document.querySelector('dialog');
const titles={booking:'Table reservations',deposit:'Vehicle access',menu:'Menu',events:'Private events'};
document.querySelectorAll('[data-service]').forEach(button=>button.onclick=()=>{document.querySelector('#dialog-title').textContent=titles[button.dataset.service];dialog.showModal();});
dialog.querySelector('.close').onclick=dialog.querySelector('.ok').onclick=()=>dialog.close();

(() => {
  const where=()=>/^\/account\/orders\/?$/.test(location.pathname);
  let unmount;
  function reconcile(){
    if (where() && !unmount) unmount=BasketUI.mount({scan:ReplayScan.run,where,auto:location.hash==='#basket-replay'});
    if (!where() && unmount) {unmount();unmount=null;}
  }
  reconcile();
  // Stop on client-side navigation away, allow Back to restore the button.
  if (window.navigation) navigation.addEventListener('currententrychange',reconcile);
  else window.setInterval(reconcile,1200);
})();

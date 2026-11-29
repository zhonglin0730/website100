const audio=document.querySelector('[data-player-audio]');
if(audio){
  const buttons=document.querySelectorAll('[data-playback-rate]');
  const setRate=rate=>{
    audio.playbackRate=rate;
    for(const button of buttons){
      const active=Number(button.dataset.playbackRate)===rate;
      button.setAttribute('aria-pressed',String(active));
    }
  };
  for(const button of buttons){
    button.addEventListener('click',()=>setRate(Number(button.dataset.playbackRate)));
  }
  setRate(1);
}

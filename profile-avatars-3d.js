// The 24 preset portraits are the original approved account-avatar artwork.
export const profileAvatarChoices=Object.freeze(Array.from({length:24},(_,i)=>`avatar-${i+1}`));
export function presetAvatar(id){
 const i=profileAvatarChoices.indexOf(id); if(i<0)return '';
 const posX=i%6*20,posY=Math.floor(i/6)*100/3;
 return `<span class="bbb-3d-avatar" aria-hidden="true" style="background-position:${posX}% ${posY}%"></span>`;
}
export function automaticAvatar(id){
 let n=0;
 for(const ch of String(id||''))n=(Math.imul(n,31)+ch.codePointAt(0))>>>0;
 return presetAvatar(profileAvatarChoices[n%profileAvatarChoices.length]);
}
